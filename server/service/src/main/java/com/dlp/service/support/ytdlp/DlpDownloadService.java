package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.common.support.process.ProcessRunner;
import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.event.DlpFileEvent;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.service.SettingsService;
import com.dlp.service.support.TaskProgressHub;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FileUtils;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;
import tools.jackson.databind.JsonNode;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Stream;

import static com.dlp.service.model.enums.download.TaskStatus.*;

/**
 * 下载调度
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class DlpDownloadService {

	private static final Duration METADATA_TIMEOUT = Duration.ofMinutes(2);

	private static final String TASK_TEMP_PREFIX = "task-";

	private final TaskMapper taskMapper;

	private final DlpDownload download;

	private final ProcessRunner processRunner;

	private final SettingsService settingsService;

	private final VideoDlProperties properties;

	private final DownloadExecutor downloadExecutor;

	private final TaskProgressHub taskProgressHub;

	private final Map<Long, TaskExecution> executions = new ConcurrentHashMap<>();

	private volatile boolean deletingAll = false;

	/**
	 * 启动后把中断的下载放回队列，并按空闲槽继续领取
	 */
	@EventListener(ApplicationReadyEvent.class)
	public void recover() {
		taskMapper.requeueInterrupted();
		fill();
	}

	/**
	 * 按空闲槽领取最早的排队任务并启动
	 */
	@Transactional(rollbackFor = Exception.class)
	public void fill() {
		if (deletingAll) {
			return;
		}
		int concurrentTasks = settingsService.getSettings().getConcurrentTasks();
		int slots = concurrentTasks - taskMapper.selectIdsByStatus(RUNNING, concurrentTasks).size();
		if (slots <= 0) {
			return;
		}

		List<Long> ids = taskMapper.selectIdsByStatus(QUEUED, slots);
		if (CollectionUtils.isEmpty(ids)) {
			return;
		}

		taskMapper.markRunning(ids, Instant.now());
		start(ids);
	}

	private void start(List<Long> taskIds) {
		if (CollectionUtils.isEmpty(taskIds)) {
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

	/**
	 * 终止指定正在运行的任务并等待其退出
	 * @param taskIds 任务 ID 集合
	 */
	public void stop(Collection<Long> taskIds) {
		if (CollectionUtils.isEmpty(taskIds)) {
			return;
		}
		for (Long taskId : taskIds) {
			TaskExecution execution = executions.get(taskId);
			if (execution != null) {
				execution.stop();
			}
		}
		for (Long taskId : taskIds) {
			TaskExecution execution = executions.get(taskId);
			if (execution != null) {
				execution.await(taskId);
			}
		}
	}

	/**
	 * 终止全部正在运行的任务后执行回调（用于删除全部任务时防止并发调度）
	 * @param afterStopped 进程全部退出后的操作
	 */
	public void stopAllAndRun(Runnable afterStopped) {
		deletingAll = true;
		try {
			List<Long> ids = List.copyOf(executions.keySet());
			stop(ids);
			afterStopped.run();
		}
		finally {
			deletingAll = false;
		}
	}

	/**
	 * 清理指定任务的临时分片目录
	 * @param tasks 任务列表
	 * @param cleanRootOrphans 是否同时清理默认临时目录下残留的 task-* 目录
	 */
	public void cleanupTempDirs(Collection<DownloadTaskPO> tasks, boolean cleanRootOrphans) {
		if (!CollectionUtils.isEmpty(tasks)) {
			for (DownloadTaskPO task : tasks) {
				if (task == null || task.getId() == null) {
					continue;
				}
				SettingsDTO settings = StringUtils.hasText(task.getOptionsJson())
						? JsonSupport.fromJson(task.getOptionsJson(), SettingsDTO.class) : null;
				Path configuredTemp = taskTempDir(task.getId(), settings);
				FileUtils.deleteQuietly(configuredTemp.toFile());
				Path defaultTemp = Path.of(properties.getTempDir(), TASK_TEMP_PREFIX + task.getId());
				if (!defaultTemp.equals(configuredTemp)) {
					FileUtils.deleteQuietly(defaultTemp.toFile());
				}
			}
		}
		if (!cleanRootOrphans) {
			return;
		}
		Path rootTemp = Path.of(properties.getTempDir());
		if (!Files.isDirectory(rootTemp)) {
			return;
		}
		try (Stream<Path> entries = Files.list(rootTemp)) {
			entries
				.filter(path -> Files.isDirectory(path) && path.getFileName().toString().startsWith(TASK_TEMP_PREFIX))
				.forEach(path -> FileUtils.deleteQuietly(path.toFile()));
		}
		catch (IOException exception) {
			log.warn("清理临时根目录失败: {}", rootTemp, exception);
		}
	}

	private void downloadOne(Long taskId) {
		if (deletingAll) {
			return;
		}
		TaskExecution execution = new TaskExecution();
		executions.put(taskId, execution);

		DownloadTaskPO task = taskMapper.selectOneByStatusAndId(taskId, RUNNING);
		if (task == null) {
			executions.remove(taskId);
			execution.done.complete(null);
			return;
		}

		SettingsDTO settings = JsonSupport.fromJson(task.getOptionsJson(), SettingsDTO.class);
		Path taskTempDir = taskTempDir(taskId, settings);
		Map<String, Long> downloadedByFile = new HashMap<>();
		AtomicReference<String> filepath = new AtomicReference<>();
		try {
			Files.createDirectories(taskTempDir);
			List<String> command = download.metadataArguments(task.getUrl(), settings);
			String commandRunResultJson = processRunner.run(command, METADATA_TIMEOUT, null, execution::bind);
			if (execution.interrupted || deletingAll) {
				return;
			}
			JsonNode info = JsonSupport.readTree(commandRunResultJson);

			task.setTitle(info.path("title").asString(null));
			task.setThumbnail(info.path("thumbnail").asString(null));
			task.setTotalBytes(info.path("filesize").asLong(info.path("filesize_approx").asLong()));
			taskMapper.updateById(task);

			processRunner.run(download.arguments(task.getUrl(), settings, taskTempDir.toString()), null, line -> {
				if (execution.interrupted || deletingAll) {
					return;
				}
				if (line.startsWith("DLP_TOTAL:")) {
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
				task.setDownloadedBytes(downloaded);
				taskProgressHub.publish(task);
			}, execution::bind);

			if (execution.interrupted || deletingAll) {
				return;
			}
			task.setStatus(SUCCEEDED);
			task.setFilename(filepath.get());
			task.setDownloadedBytes(task.getTotalBytes());
			taskMapper.updateById(task);
			FileUtils.deleteQuietly(taskTempDir.toFile());
		}
		catch (Exception exception) {
			if (execution.interrupted || deletingAll) {
				log.debug("任务 {} 已主动暂停或取消，忽略进程异常", taskId);
			}
			else {
				task.setStatus(FAILED);
				task.setError(exception.getMessage());
				taskMapper.updateById(task);
			}
		}
		finally {
			taskProgressHub.finish(taskId);
			executions.remove(taskId);
			execution.done.complete(null);
			if (!execution.interrupted && !deletingAll) {
				fill();
			}
		}
	}

	private Path taskTempDir(Long taskId, SettingsDTO settings) {
		String baseTemp = settings != null && StringUtils.hasText(settings.getTempDir()) ? settings.getTempDir()
				: properties.getTempDir();
		return Path.of(baseTemp, TASK_TEMP_PREFIX + taskId);
	}

	private static final class TaskExecution {

		private final CompletableFuture<Void> done = new CompletableFuture<>();

		private volatile Process process;

		private volatile boolean interrupted;

		private void bind(Process process) {
			this.process = process;
			if (interrupted) {
				ProcessRunner.destroyTree(process);
			}
		}

		private void stop() {
			interrupted = true;
			ProcessRunner.destroyTree(process);
		}

		private void await(Long taskId) {
			try {
				done.get(5, TimeUnit.SECONDS);
			}
			catch (Exception exception) {
				log.debug("等待任务 {} 退出时发生中断或超时", taskId, exception);
			}
		}

	}

}
