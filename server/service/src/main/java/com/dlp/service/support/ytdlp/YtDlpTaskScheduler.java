package com.dlp.service.support.ytdlp;

import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.CollectionUtils;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import static com.dlp.service.model.enums.download.TaskStatus.QUEUED;
import static com.dlp.service.model.enums.download.TaskStatus.RUNNING;

/**
 * yt-dlp 下载任务调度器
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class YtDlpTaskScheduler {

	private final TaskMapper taskMapper;

	private final SettingsService settingsService;

	private final DownloadExecutor downloadExecutor;

	private final TaskExecutionRegistry executionRegistry;

	private final TaskTempDirManager tempDirManager;

	private final YtDlpTaskRunner taskRunner;

	/**
	 * 启动后把中断的下载放回队列，并按空闲槽继续领取
	 */
	@EventListener(ApplicationReadyEvent.class)
	@Transactional(rollbackFor = Exception.class)
	public void recover() {
		taskMapper.requeueInterrupted();
		fill();
	}

	/**
	 * 并发上限变化后按新的空闲槽继续领取排队任务
	 */
	@EventListener
	@Order(1)
	@Transactional(rollbackFor = Exception.class)
	public void onSettingsSaved(DownloadExecutor.SettingsSaved event) {
		fill();
	}

	/**
	 * 按空闲槽领取最早的排队任务并启动
	 */
	@Transactional(rollbackFor = Exception.class)
	public void fill() {
		if (executionRegistry.isDeletingAll()) {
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
		dispatchAfterCommit(ids);
	}

	/**
	 * 在当前事务提交后将任务投递至下载线程池（无事务时直接投递）
	 * @param taskIds 任务 ID 列表
	 */
	private void dispatchAfterCommit(List<Long> taskIds) {
		if (CollectionUtils.isEmpty(taskIds)) {
			return;
		}

		Runnable task = () -> {
			for (Long taskId : taskIds) {
				downloadExecutor.execute(() -> taskRunner.run(taskId, this::fill));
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
		executionRegistry.stop(taskIds);
	}

	/**
	 * 终止全部正在运行的任务后执行回调（用于删除全部任务时防止并发调度）
	 * @param afterStopped 进程全部退出后的操作
	 */
	public void stopAllAndRun(Runnable afterStopped) {
		executionRegistry.stopAllAndRun(afterStopped);
	}

	/**
	 * 清理指定任务的临时分片目录
	 * @param tasks 任务列表
	 * @param cleanRootOrphans 是否同时清理默认临时目录下残留的 task-* 目录
	 */
	public void cleanupTempDirs(Collection<DownloadTaskPO> tasks, boolean cleanRootOrphans) {
		tempDirManager.cleanupTempDirs(tasks, cleanRootOrphans);
	}

}
