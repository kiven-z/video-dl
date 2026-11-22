package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.common.core.utils.JsonSupport;
import com.dlp.common.database.model.PageResponse;
import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.exception.ExecuteCommandException;
import com.dlp.service.mapper.DownloadTaskMapper;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.probe.ProbeRequest;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;
import com.dlp.service.service.DownloadService;
import com.dlp.service.service.ProbeService;
import com.dlp.service.service.SettingsService;
import com.dlp.service.ytdlp.Arguments;
import com.dlp.service.ytdlp.DlpDownload;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;

import java.util.List;

import static com.dlp.common.core.constants.BatchSizes.SIZE_500;
import static com.dlp.service.model.task.DownloadTaskStatus.*;

/**
 * 下载服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class DownloadImpl extends ServiceImpl<DownloadTaskMapper, DownloadTaskEntity> implements DownloadService {

    private final ProbeService probeService;

    private final DlpDownload download;

    private final SettingsService settingsService;

    private final DownloadExecutor downloadExecutor;

    /**
     * {@inheritDoc}
     */
    @Override
    public void submit(DownloadRequest request) {
        SettingsEntity snapshot = settingsService.getSettings();
        DownloadTaskConverter.INSTANCE.apply(request.getOverrides(), snapshot);
        String optionsJson = JsonSupport.toJson(snapshot);

        // 合并配置
        String batchId = IdWorker.get32UUID();

        // 先存入下载任务
        List<DownloadTaskEntity> list = request.getUrls().stream().filter(StringUtils::hasText).distinct().map(url -> {

            DownloadTaskEntity entity = new DownloadTaskEntity();
            entity.setBatchId(batchId);
            entity.setUrl(url);
            entity.setStatus(QUEUED);
            entity.setOptionsJson(optionsJson);

            return entity;
        }).toList();
        super.saveBatch(list, SIZE_500);

        // 领取任务并执行下载
        downloadByRunning(snapshot);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public PageResponse<DownloadTaskVO> queryPage(DownloadTaskQuery query) {
        Page<DownloadTaskEntity> pageParams = new Page<>(query.getPageIndex(), query.getPageSize());
        IPage<DownloadTaskVO> page = baseMapper.selectTaskPage(pageParams, query);
        return PageResponse.of(page);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public DownloadTaskDetailVO queryById(Long id) {
        DownloadTaskEntity entity = super.getById(id);
        return DownloadTaskConverter.INSTANCE.toDetailVO(entity);
    }


    private void downloadByRunning(SettingsEntity snapshot) {
        // 领取任务
        long activeCount = baseMapper.countActive();
        int free = settingsService.getSettings().getConcurrentTasks() - Math.toIntExact(activeCount);
        if (free <= 0) {
            return;
        }

        List<DownloadTaskEntity> list = baseMapper.selectQueuedIds(free).stream().peek(entity -> {
            ProbeRequest probeRequest = new ProbeRequest();
            probeRequest.setUrl(entity.getUrl());
            probeRequest.setUsername(snapshot.getUsername());
            probeRequest.setPassword(snapshot.getPassword());
            probeRequest.setCookieFile(snapshot.getCookieFile());
            probeRequest.setCookiesFromBrowser(snapshot.getCookiesFromBrowser());
            probeRequest.setVideoPassword(snapshot.getVideoPassword());

            try {
                JsonNode metadata = probeService.probe(probeRequest);
                JsonNode title = metadata.path("title");
                JsonNode thumbnail = metadata.path("thumbnail");
                entity.setTitle(title.isString() ? title.asString() : null);
                entity.setThumbnail(thumbnail.isString() ? thumbnail.asString() : null);
            } catch (ExecuteCommandException exception) {
                entity.setStatus(FAILED);
                entity.setError(exception.getMessage());
            }

            entity.setStatus(RUNNING);
        }).toList();
        super.updateBatchById(list);

        // 开始下载
        for (DownloadTaskEntity task : list) {
            Long taskId = task.getId();
            downloadExecutor.execute(() -> downloadOne(taskId));
        }
    }

    private void downloadOne(Long taskId) {
        DownloadTaskEntity task = baseMapper.selectOne(Wrappers.<DownloadTaskEntity>lambdaQuery()
                .eq(DownloadTaskEntity::getId, taskId)
                .eq(DownloadTaskEntity::getStatus, RUNNING));
        if (task == null) {
            return;
        }

        SettingsEntity options = JsonSupport.fromJson(task.getOptionsJson(), SettingsEntity.class);
        List<String> command = download.arguments(task.getUrl(), options);

        LambdaUpdateWrapper<DownloadTaskEntity> wrapper = new LambdaUpdateWrapper<>();
        try {
            Arguments.execute(command);
            wrapper.set(DownloadTaskEntity::getStatus, SUCCEEDED)
                    .eq(DownloadTaskEntity::getId, taskId)
                    .eq(DownloadTaskEntity::getStatus, RUNNING);
            super.update(wrapper);
        } catch (ExecuteCommandException exception) {
            wrapper.set(DownloadTaskEntity::getStatus, FAILED)
                    .set(DownloadTaskEntity::getError, exception.getMessage())
                    .eq(DownloadTaskEntity::getId, taskId)
                    .eq(DownloadTaskEntity::getStatus, RUNNING);
            super.update(wrapper);
        }
    }
}
