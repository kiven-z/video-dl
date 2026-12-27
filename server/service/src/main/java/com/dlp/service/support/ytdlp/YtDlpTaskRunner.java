package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.common.support.process.ProcessRunner;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.support.TaskProgressHub;
import com.dlp.service.support.ytdlp.TaskExecutionRegistry.TaskExecution;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

import static com.dlp.service.model.enums.download.TaskStatus.*;

/**
 * 单个 yt-dlp 下载任务执行器
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Slf4j
@Component
public class YtDlpTaskRunner {

	private static final Duration METADATA_TIMEOUT = Duration.ofMinutes(2);

	private final TaskMapper taskMapper;

	private final YtDlpCommandFactory commandFactory;

	private final ProcessRunner processRunner;

	private final TaskExecutionRegistry executionRegistry;

	private final TaskTempDirManager tempDirManager;

	private final TaskProgressHub taskProgressHub;

	/**
	 * 执行单个下载任务的完整流程（登记句柄 -> 元数据 -> 下载 -> 状态落库 -> 收尾回调）
	 * @param taskId 任务 ID
	 * @param onSlotReleased 正常结束释放槽位后的回调
	 */
	public void run(Long taskId, Runnable onSlotReleased) {
		if (executionRegistry.isDeletingAll()) {
			return;
		}
		TaskExecution execution = executionRegistry.register(taskId);
		DownloadTaskPO task = taskMapper.selectOneByStatusAndId(taskId, RUNNING);
		if (task == null) {
			executionRegistry.unregister(taskId, execution);
			return;
		}

		SettingsDTO settings = JsonSupport.fromJson(task.getOptionsJson(), SettingsDTO.class);
		try {
			Path taskTempDir = tempDirManager.createTaskDir(taskId, settings);
			fetchAndSaveMetadata(task, settings, execution);
			if (execution.isInterrupted() || executionRegistry.isDeletingAll()) {
				return;
			}
			String filepath = executeDownload(task, settings, taskTempDir, execution);
			if (execution.isInterrupted() || executionRegistry.isDeletingAll()) {
				return;
			}
			markSucceeded(task, filepath);
			tempDirManager.deleteTaskDirQuietly(taskTempDir);
		}
		catch (Exception exception) {
			if (execution.isInterrupted() || executionRegistry.isDeletingAll()) {
				log.debug("任务 {} 已主动暂停或取消，忽略进程异常", taskId);
			}
			else {
				markFailed(task, exception);
			}
		}
		finally {
			taskProgressHub.finish(taskId);
			executionRegistry.unregister(taskId, execution);
			if (!execution.isInterrupted() && !executionRegistry.isDeletingAll() && onSlotReleased != null) {
				onSlotReleased.run();
			}
		}
	}

	/**
	 * 获取视频元数据并更新任务标题、封面与总大小
	 * @param task 下载任务
	 * @param settings 下载设置快照
	 * @param execution 执行句柄
	 */
	private void fetchAndSaveMetadata(DownloadTaskPO task, SettingsDTO settings, TaskExecution execution) {
		List<String> command = commandFactory.buildMetadataCommand(task.getUrl(), settings);
		String commandRunResultJson = processRunner.run(command, METADATA_TIMEOUT, null, execution::bind);
		if (execution.isInterrupted() || executionRegistry.isDeletingAll()) {
			return;
		}
		JsonNode info = JsonSupport.readTree(commandRunResultJson);
		task.setTitle(info.path("title").asString(null));
		task.setThumbnail(info.path("thumbnail").asString(null));
		task.setTotalBytes(info.path("filesize").asLong(info.path("filesize_approx").asLong()));
		taskMapper.updateById(task);
	}

	/**
	 * 执行视频下载命令并实时解析推送进度
	 * @param task 下载任务
	 * @param settings 下载设置快照
	 * @param taskTempDir 任务临时目录
	 * @param execution 执行句柄
	 * @return 下载完成后捕获到的最终文件路径
	 */
	private String executeDownload(DownloadTaskPO task, SettingsDTO settings, Path taskTempDir,
			TaskExecution execution) {
		YtDlpProgressTracker tracker = new YtDlpProgressTracker();
		List<String> command = commandFactory.buildDownloadCommand(task.getUrl(), settings, taskTempDir.toString());
		processRunner.run(command, null, line -> {
			if (execution.isInterrupted() || executionRegistry.isDeletingAll()) {
				return;
			}
			tracker.acceptLine(line, downloaded -> {
				task.setDownloadedBytes(downloaded);
				taskProgressHub.publish(task);
			});
		}, execution::bind);
		return tracker.getOutputFilePath();
	}

	/**
	 * 标记任务执行成功并更新数据库
	 * @param task 下载任务
	 * @param filepath 最终文件路径
	 */
	private void markSucceeded(DownloadTaskPO task, String filepath) {
		task.setStatus(SUCCEEDED);
		task.setFilename(filepath);
		task.setDownloadedBytes(task.getTotalBytes());
		taskMapper.updateById(task);
	}

	/**
	 * 标记任务执行失败并记录错误信息
	 * @param task 下载任务
	 * @param exception 异常信息
	 */
	private void markFailed(DownloadTaskPO task, Exception exception) {
		task.setStatus(FAILED);
		task.setError(exception.getMessage());
		taskMapper.updateById(task);
	}

}
