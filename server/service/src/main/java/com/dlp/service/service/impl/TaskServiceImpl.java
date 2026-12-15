package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.IdWorker;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.service.common.model.page.PageResponse;
import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.demo.ytdlp.service.DlpDownloadService;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.query.DownloadTaskQuery;
import com.dlp.service.model.request.DownloadRequest;
import com.dlp.service.model.response.download.DownloadTaskResponse;
import com.dlp.service.service.SettingsService;
import com.dlp.service.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

import static com.dlp.service.common.support.BatchSizes.SIZE_500;
import static com.dlp.service.model.enums.download.TaskStatus.QUEUED;

/**
 * 任务服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
@Transactional(rollbackFor = Exception.class)
public class TaskServiceImpl extends ServiceImpl<TaskMapper, DownloadTaskPO> implements TaskService {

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

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(readOnly = true)
	public PageResponse<DownloadTaskResponse> queryPage(DownloadTaskQuery query) {
		Page<DownloadTaskPO> pageParams = new Page<>(query.getPageIndex(), query.getPageSize());
		IPage<DownloadTaskResponse> page = baseMapper.selectTaskPage(pageParams, query);
		return PageResponse.of(page);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void pause(Long id) {
		// TODO: 待实现暂停逻辑
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void resume(Long id) {
		// TODO: 待实现恢复逻辑
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void deleteAll() {
		baseMapper.truncateTable();
	}

}
