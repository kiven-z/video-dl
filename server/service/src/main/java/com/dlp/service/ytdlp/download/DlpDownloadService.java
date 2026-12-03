package com.dlp.service.ytdlp.download;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.dlp.common.core.utils.JsonSupport;
import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.exception.ExecuteCommandException;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.service.SettingsService;
import com.dlp.service.ytdlp.Arguments;
import com.dlp.service.ytdlp.DlpDownload;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.ArrayList;
import java.util.List;

import static com.dlp.service.model.task.DownloadTaskStatus.*;

/**
 * 下载调度
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class DlpDownloadService {

	private final TaskMapper taskMapper;

	private final DlpDownload download;

	private final SettingsService settingsService;

	private final DownloadExecutor downloadExecutor;

	/**
	 * 领取本批排队任务
	 * @param requestId 本批任务的 batchId
	 */
	public void claimTask(String requestId) {
		int free = settingsService.getSettings().getConcurrentTasks() - Math.toIntExact(taskMapper.countActive());
		if (free <= 0) {
			return;
		}

		List<DownloadTaskEntity> tasks = taskMapper.selectClaimable(requestId, free);
		List<Long> claimedIds = new ArrayList<>();
		for (DownloadTaskEntity task : tasks) {
			int updated = taskMapper.update(null,
					Wrappers.<DownloadTaskEntity>lambdaUpdate()
						.set(DownloadTaskEntity::getStatus, RUNNING)
						.eq(DownloadTaskEntity::getId, task.getId())
						.eq(DownloadTaskEntity::getStatus, QUEUED));
			if (updated == 1) {
				claimedIds.add(task.getId());
			}
		}
		if (claimedIds.isEmpty()) {
			return;
		}

		runAfterCommit(() -> {
			for (Long taskId : claimedIds) {
				downloadExecutor.execute(() -> downloadOne(taskId));
			}
		});
	}

	private void runAfterCommit(Runnable action) {
		if (!TransactionSynchronizationManager.isSynchronizationActive()) {
			action.run();
			return;
		}

		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
			@Override
			public void afterCommit() {
				action.run();
			}
		});
	}

	private void downloadOne(Long taskId) {
		DownloadTaskEntity task = taskMapper.selectOne(Wrappers.<DownloadTaskEntity>lambdaQuery()
			.eq(DownloadTaskEntity::getId, taskId)
			.eq(DownloadTaskEntity::getStatus, RUNNING));
		if (task == null) {
			return;
		}

		try {
			SettingsEntity options = JsonSupport.fromJson(task.getOptionsJson(), SettingsEntity.class);
			Arguments.execute(download.arguments(task.getUrl(), options));
			taskMapper.update(null,
					Wrappers.<DownloadTaskEntity>lambdaUpdate()
						.set(DownloadTaskEntity::getStatus, SUCCEEDED)
						.eq(DownloadTaskEntity::getId, taskId)
						.eq(DownloadTaskEntity::getStatus, RUNNING));
		}
		catch (ExecuteCommandException exception) {
			taskMapper.update(null,
					Wrappers.<DownloadTaskEntity>lambdaUpdate()
						.set(DownloadTaskEntity::getStatus, FAILED)
						.set(DownloadTaskEntity::getError, exception.getMessage())
						.eq(DownloadTaskEntity::getId, taskId)
						.eq(DownloadTaskEntity::getStatus, RUNNING));
		}
		finally {
			claimTask(task.getBatchId());
		}
	}

}
