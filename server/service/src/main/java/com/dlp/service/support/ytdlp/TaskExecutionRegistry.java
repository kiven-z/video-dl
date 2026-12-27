package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.process.ProcessRunner;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

/**
 * 任务执行句柄注册表（管理运行中进程生命周期、中断与全量冻结）
 *
 * @author Kiven
 */
@Slf4j
@Component
public class TaskExecutionRegistry {

	private final Map<Long, TaskExecution> executions = new ConcurrentHashMap<>();

	/**
	 * 判断当前是否处于删除全部任务的冻结状态
	 * @return true 表示冻结中
	 */
	@Getter
	private volatile boolean deletingAll = false;

	/**
	 * 登记一个新任务的执行句柄
	 * @param taskId 任务 ID
	 * @return 任务执行句柄
	 */
	public TaskExecution register(Long taskId) {
		TaskExecution execution = new TaskExecution();
		executions.put(taskId, execution);
		return execution;
	}

	/**
	 * 注销指定任务的执行句柄并标记完成
	 * @param taskId 任务 ID
	 * @param execution 任务执行句柄
	 */
	public void unregister(Long taskId, TaskExecution execution) {
		executions.remove(taskId);
		if (execution != null) {
			execution.done.complete(null);
		}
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
	 * 终止全部正在运行的任务后执行回调（防止并发调度）
	 * @param afterStopped 所有进程退出后要执行的操作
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
	 * 单个任务的进程执行句柄
	 */
	public static final class TaskExecution {

		private final CompletableFuture<Void> done = new CompletableFuture<>();

		private volatile Process process;

		/**
		 * 判断当前任务是否已被主动中断
		 * @return true 表示已中断
		 */
		@Getter
		private volatile boolean interrupted;

		/**
		 * 绑定当前正在执行的外部进程句柄
		 * @param process 目标进程
		 */
		public void bind(Process process) {
			this.process = process;
			if (interrupted) {
				ProcessRunner.destroyTree(process);
			}
		}

		/**
		 * 标记中断并销毁进程树
		 */
		private void stop() {
			interrupted = true;
			ProcessRunner.destroyTree(process);
		}

		/**
		 * 等待任务收尾完成
		 * @param taskId 任务 ID
		 */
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
