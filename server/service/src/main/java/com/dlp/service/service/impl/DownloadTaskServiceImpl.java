package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.demo.task.converter.DownloadTaskConverter;
import com.dlp.service.demo.task.mapper.TaskMapper;
import com.dlp.service.demo.task.model.po.DownloadTaskPO;
import com.dlp.service.demo.ytdlp.service.DlpDownloadService;
import com.dlp.service.model.dto.settings.SettingsDTO;
import com.dlp.service.model.request.download.DownloadRequest;
import com.dlp.service.service.DownloadTaskService;
import com.dlp.service.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

import static com.dlp.service.common.support.BatchSizes.SIZE_500;
import static com.dlp.service.demo.task.model.enums.DownloadTaskStatus.QUEUED;

/**
 * 下载服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class DownloadTaskServiceImpl extends ServiceImpl<TaskMapper, DownloadTaskPO> implements DownloadTaskService {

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

}
