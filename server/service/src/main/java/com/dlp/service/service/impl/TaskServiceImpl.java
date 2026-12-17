package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.service.common.model.response.PageResponse;
import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.query.DownloadTaskQuery;
import com.dlp.service.model.request.DownloadRequest;
import com.dlp.service.model.response.download.DownloadTaskResponse;
import com.dlp.service.service.SettingsService;
import com.dlp.service.service.TaskService;
import com.dlp.service.support.ytdlp.DlpDownloadService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.util.List;

import static com.dlp.service.common.support.BatchSizes.SIZE_500;
import static com.dlp.service.model.enums.download.TaskStatus.*;

/**
 * 任务服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class TaskServiceImpl extends ServiceImpl<TaskMapper, DownloadTaskPO> implements TaskService {

	private final SettingsService settingsService;

	private final DlpDownloadService dlpDownloadService;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void submit(DownloadRequest request) {
		SettingsDTO snapshot = settingsService.getSettings();
		DownloadTaskConverter.INSTANCE.apply(request, snapshot);

		String requestId = IdWorker.get32UUID();
		String optionsJson = JsonSupport.toJson(snapshot);
		List<DownloadTaskPO> list = request.getUrls().stream().filter(StringUtils::hasText).distinct().map(url -> {
			DownloadTaskPO entity = new DownloadTaskPO();
			entity.setBatchId(requestId);
			entity.setUrl(url);
			entity.setStatus(QUEUED);
			entity.setOptionsJson(optionsJson);
			return entity;
		}).toList();
		super.saveBatch(list, SIZE_500);

		dlpDownloadService.fill();
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(readOnly = true)
	public PageResponse<DownloadTaskResponse> queryPage(DownloadTaskQuery query) {
		Page<DownloadTaskPO> pageParams = new Page<>(query.getPageIndex(), query.getPageSize());
		IPage<DownloadTaskResponse> page = baseMapper.selectTaskPage(pageParams, query);
		return PageResponse.of(page);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(propagation = Propagation.NOT_SUPPORTED)
	public void pause(Long id) {
		DownloadTaskPO task = super.getById(id);
		if (task == null) {
			return;
		}
		if (task.getStatus() == QUEUED) {
			boolean pausedQueued = lambdaUpdate().eq(DownloadTaskPO::getId, id)
				.eq(DownloadTaskPO::getStatus, QUEUED)
				.set(DownloadTaskPO::getStatus, PAUSED)
				.update();
			if (pausedQueued) {
				return;
			}
			task = getById(id);
		}
		if (task != null && task.getStatus() == RUNNING) {
			dlpDownloadService.stop(List.of(id));
			lambdaUpdate().eq(DownloadTaskPO::getId, id)
				.eq(DownloadTaskPO::getStatus, RUNNING)
				.set(DownloadTaskPO::getStatus, PAUSED)
				.update();
			dlpDownloadService.fill();
		}
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void resume(Long id) {
		DownloadTaskPO task = super.getById(id);
		if (task == null) {
			return;
		}
		if (task.getStatus() == PAUSED || task.getStatus() == FAILED) {
			boolean resumed = lambdaUpdate().eq(DownloadTaskPO::getId, id)
				.in(DownloadTaskPO::getStatus, PAUSED, FAILED)
				.set(DownloadTaskPO::getStatus, QUEUED)
				.set(DownloadTaskPO::getError, null)
				.update();
			if (resumed) {
				dlpDownloadService.fill();
			}
		}
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(propagation = Propagation.NOT_SUPPORTED)
	public void deleteByIds(List<Long> ids) {
		if (CollectionUtils.isEmpty(ids)) {
			return;
		}

		List<DownloadTaskPO> tasks = listByIds(ids);
		dlpDownloadService.stop(ids);
		dlpDownloadService.cleanupTempDirs(tasks, false);
		super.removeByIds(ids);
		dlpDownloadService.fill();
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(propagation = Propagation.NOT_SUPPORTED)
	public void deleteAll() {
		List<DownloadTaskPO> tasks = list();
		dlpDownloadService.stopAllAndRun(() -> {
			dlpDownloadService.cleanupTempDirs(tasks, true);
			baseMapper.truncateTable();
		});
	}

}
