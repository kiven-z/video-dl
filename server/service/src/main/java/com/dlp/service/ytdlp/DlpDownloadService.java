package com.dlp.service.ytdlp;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.download.dlp.DlpFileEvent;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.service.SettingsService;
import com.dlp.service.support.JsonSupport;
import com.dlp.service.ytdlp.command.DlpDownload;
import com.dlp.service.ytdlp.task.TaskProgressHub;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Pattern;

import static com.dlp.service.model.task.DownloadTaskStatus.RUNNING;

/**
 * 下载调度
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class DlpDownloadService {

	private static final Duration METADATA_TIMEOUT = Duration.ofMinutes(2);

	private static final Pattern NUM = Pattern.compile("\\d+");

	private final TaskMapper taskMapper;

	private final DlpDownload download;

	private final ProcessRunner processRunner;

	private final SettingsService settingsService;

	private final DownloadExecutor downloadExecutor;

	private final TaskProgressHub taskProgressHub;

	/**
	 * 启动后把中断的下载放回队列，并按空闲槽继续领取
	 */
	@EventListener(ApplicationReadyEvent.class)
	public void recover() {
		taskMapper.requeueInterrupted(Instant.now());
		fill();
	}

	/**
	 * 按空闲槽领取最早的排队任务并启动
	 */
	@Transactional(rollbackFor = Exception.class)
	public void fill() {
		int slots = settingsService.getSettings().getConcurrentTasks() - Math.toIntExact(taskMapper.countRunning());
		if (slots <= 0) {
			return;
		}

		List<Long> ids = taskMapper.selectQueuedIds(slots);
		if (ids.isEmpty()) {
			return;
		}

		taskMapper.markRunning(ids, Instant.now());
		start(ids);
	}

	private void start(List<Long> taskIds) {
		if (taskIds.isEmpty()) {
			return;
		}

		Runnable task = () -> {
			for (Long taskId : taskIds) {
				downloadExecutor.execute(() -> downloadOne(taskId));
			}
		};

		if (TransactionSynchronizationManager.isSynchronizationActive()) {
			TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
				@Override
				public void afterCommit() {
					task.run();
				}
			});
			return;
		}

		task.run();
	}

	private void downloadOne(Long taskId) {
		DownloadTaskEntity task = taskMapper.selectOne(Wrappers.<DownloadTaskEntity>lambdaQuery()
			.eq(DownloadTaskEntity::getId, taskId)
			.eq(DownloadTaskEntity::getStatus, RUNNING));
		if (task == null) {
			return;
		}

		SettingsEntity settings = JsonSupport.fromJson(task.getOptionsJson(), SettingsEntity.class);
		AtomicLong totalBytes = new AtomicLong();
		Map<String, Long> downloadedByFile = new HashMap<>();
		AtomicReference<String> filepath = new AtomicReference<>();
		try {
			JsonNode info = JsonSupport
				.readTree(processRunner.run(download.metadataArguments(task.getUrl(), settings), METADATA_TIMEOUT));
			task.setTitle(info.path("title").asString(null));
			task.setThumbnail(info.path("thumbnail").asString(null));
			task.setTotalBytes(info.path("filesize").asLong(info.path("filesize_approx").asLong()));
			task.setUpdatedAt(Instant.now());
			taskMapper.updateMetadata(task);

			processRunner.run(download.arguments(task.getUrl(), settings), null, line -> {
				if (line.startsWith("DLP_TOTAL:")) {
					totalBytes.set(NUM.matcher(line).results().mapToLong(match -> Long.parseLong(match.group())).sum());
					return;
				}
				if (line.startsWith("DLP_FILE:")) {
					filepath.set(line.substring("DLP_FILE:".length()).strip());
					return;
				}
				DlpFileEvent event = JsonSupport.fromJson(line, DlpFileEvent.class);
				if (event.getDownloadedBytes() == null) {
					return;
				}
				downloadedByFile.put(event.getFilename(), event.getDownloadedBytes());
				long downloaded = downloadedByFile.values().stream().mapToLong(Long::longValue).sum();
				taskProgressHub.publish(new TaskProgressHub.TaskProgress(taskId, downloaded, totalBytes.get()));
			});
			taskMapper.complete(taskId, filepath.get(), Instant.now());
		}
		catch (Exception exception) {
			taskMapper.fail(taskId, exception.getMessage(), Instant.now());
		}
		finally {
			taskProgressHub.finish(taskId);
			fill();
		}
	}

}
