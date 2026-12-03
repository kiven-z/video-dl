package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.common.core.utils.JsonSupport;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.service.DownloadTaskService;
import com.dlp.service.service.SettingsService;
import com.dlp.service.ytdlp.download.DlpDownloadService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

import static com.dlp.common.core.constants.BatchSizes.SIZE_500;
import static com.dlp.service.model.task.DownloadTaskStatus.QUEUED;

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

	private final DlpDownloadService dlpDownloadService;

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

		dlpDownloadService.claimTask(requestId);
	}

}
