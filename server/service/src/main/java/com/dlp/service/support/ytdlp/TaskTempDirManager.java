package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.DownloadTaskPO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FileUtils;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collection;
import java.util.stream.Stream;

/**
 * 任务临时目录管理器
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Slf4j
@Component
public class TaskTempDirManager {

	private static final String TASK_TEMP_PREFIX = "task-";

	private final VideoDlProperties properties;

	/**
	 * 解析任务临时目录路径（优先使用任务快照中的 tempDir）
	 * @param taskId 任务 ID
	 * @param settings 下载设置快照
	 * @return 任务临时目录路径
	 */
	public Path resolveTaskDir(Long taskId, SettingsDTO settings) {
		String baseTemp = settings != null && StringUtils.hasText(settings.getTempDir()) ? settings.getTempDir()
				: properties.getTempDir();
		return Path.of(baseTemp, TASK_TEMP_PREFIX + taskId);
	}

	/**
	 * 创建并返回任务临时目录
	 * @param taskId 任务 ID
	 * @param settings 下载设置快照
	 * @return 已创建的任务临时目录路径
	 */
	public Path createTaskDir(Long taskId, SettingsDTO settings) throws IOException {
		Path taskTempDir = resolveTaskDir(taskId, settings);
		Files.createDirectories(taskTempDir);
		return taskTempDir;
	}

	/**
	 * 安静删除指定任务的临时目录
	 * @param taskTempDir 任务临时目录路径
	 */
	public void deleteTaskDirQuietly(Path taskTempDir) {
		if (taskTempDir != null) {
			FileUtils.deleteQuietly(taskTempDir.toFile());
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
				Path configuredTemp = resolveTaskDir(task.getId(), settings);
				deleteTaskDirQuietly(configuredTemp);
				Path defaultTemp = Path.of(properties.getTempDir(), TASK_TEMP_PREFIX + task.getId());
				if (!defaultTemp.equals(configuredTemp)) {
					deleteTaskDirQuietly(defaultTemp);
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
				.forEach(this::deleteTaskDirQuietly);
		}
		catch (IOException exception) {
			log.warn("清理临时根目录失败: {}", rootTemp, exception);
		}
	}

}
