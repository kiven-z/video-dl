package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.common.core.utils.JsonSupport;
import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.exception.ExecuteCommandException;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.service.DownloadTaskService;
import com.dlp.service.service.SettingsService;
import com.dlp.service.ytdlp.Arguments;
import com.dlp.service.ytdlp.DlpDownload;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.util.List;

import static com.dlp.common.core.constants.BatchSizes.SIZE_500;
import static com.dlp.service.model.task.DownloadTaskStatus.QUEUED;
import static com.dlp.service.model.task.DownloadTaskStatus.RUNNING;

/**
 * 下载服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class DownloadTaskImpl extends ServiceImpl<TaskMapper, DownloadTaskEntity> implements DownloadTaskService {

	private final SettingsService settingsService;

	private final DlpDownload download;

	private final DownloadExecutor downloadExecutor;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void submit(DownloadRequest request) {
		SettingsEntity snapshot = settingsService.getSettings();
		DownloadTaskConverter.INSTANCE.apply(request.getOverrides(), snapshot);

		// 先存入下载任务
		String requestId = IdWorker.get32UUID();
		String optionsJson = JsonSupport.toJson(snapshot);
		List<DownloadTaskEntity> list = request.getUrls().stream().filter(StringUtils::hasText).distinct().map(url -> {

			DownloadTaskEntity entity = new DownloadTaskEntity();
			entity.setBatchId(requestId);
			entity.setUrl(url);
			entity.setStatus(QUEUED);
			entity.setOptionsJson(optionsJson);

			return entity;
		}).toList();
		super.saveBatch(list, SIZE_500);

		List<Long> ids = claim(requestId);
		run(ids);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public List<Long> claim(String requestId) {
		SettingsEntity settings = settingsService.getSettings();
		int concurrentTasks = settings.getConcurrentTasks();

		long activeTasks = super.count(
				Wrappers.<DownloadTaskEntity>lambdaQuery().eq(DownloadTaskEntity::getStatus, RUNNING));

		int slots = concurrentTasks - Math.toIntExact(activeTasks);
		if (slots <= 0) {
			return List.of();
		}

		LambdaQueryWrapper<DownloadTaskEntity> queryWrapper = new LambdaQueryWrapper<>();
		queryWrapper.eq(DownloadTaskEntity::getBatchId, requestId);
		queryWrapper.eq(DownloadTaskEntity::getStatus, QUEUED);
		queryWrapper.orderByAsc(DownloadTaskEntity::getCreatedAt);
		queryWrapper.last("limit " + slots);
		List<DownloadTaskEntity> list = super.list(queryWrapper);

		List<Long> ids = list.stream().map(DownloadTaskEntity::getId).toList();
		if (ids.isEmpty()) {
			return List.of();
		}

		Instant now = Instant.now();
		List<DownloadTaskEntity> updateList = list.stream().peek(entity -> {
			entity.setStatus(RUNNING);
			entity.setUpdatedAt(now);
		}).toList();
		super.updateBatchById(updateList);

		return ids;
	}

	private void run(List<Long> taskIds) {
		if (taskIds.isEmpty()) {
			return;
		}

		Runnable task = () -> {
			for (Long taskId : taskIds) {
				downloadExecutor.execute(() -> downloadOne(taskId));
			}
		};

		if (!TransactionSynchronizationManager.isSynchronizationActive()) {
			task.run();
			return;
		}

		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
			@Override
			public void afterCommit() {
				task.run();
			}
		});
	}

	private void downloadOne(Long taskId) {
		LambdaQueryWrapper<DownloadTaskEntity> queryWrapper = new LambdaQueryWrapper<>();
		queryWrapper.eq(DownloadTaskEntity::getId, taskId);
		queryWrapper.eq(DownloadTaskEntity::getStatus, RUNNING);
		DownloadTaskEntity task = super.getOne(queryWrapper);
		if (task == null) {
			return;
		}

		SettingsEntity settings = JsonSupport.fromJson(task.getOptionsJson(), SettingsEntity.class);
		try {
			String metadata = Arguments.execute(download.metadataArguments(task.getUrl(), settings));
			JsonNode info = JsonSupport.readTree(metadata);
			task.setTitle(info.path("title").asString(null));
			task.setThumbnail(info.path("thumbnail").asString(null));
			task.setTotalBytes(info.path("filesize").asLong(info.path("filesize_approx").asLong()));
			task.setUpdatedAt(Instant.now());
			baseMapper.updateMetadata(task);

			String output = Arguments.execute(download.arguments(task.getUrl(), settings)).strip();
			String filename = output.substring(output.lastIndexOf('\n') + 1);
			baseMapper.complete(taskId, filename, Instant.now());
		}
		catch (ExecuteCommandException | IllegalArgumentException exception) {
			baseMapper.fail(taskId, exception.getMessage(), Instant.now());
		}
		finally {
			List<Long> ids = claim(task.getBatchId());
			run(ids);
		}
	}

}
