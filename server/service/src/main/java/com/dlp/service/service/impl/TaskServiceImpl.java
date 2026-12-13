package com.dlp.service.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.mapper.TaskMapper;
import com.dlp.service.model.base.page.PageResponse;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;
import com.dlp.service.service.TaskService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 任务服务实现
 *
 * @author Kiven
 */
@Service
@Transactional(rollbackFor = Exception.class)
public class TaskServiceImpl extends ServiceImpl<TaskMapper, DownloadTaskEntity> implements TaskService {

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(readOnly = true)
	public PageResponse<DownloadTaskVO> queryPage(DownloadTaskQuery query) {
		Page<DownloadTaskEntity> pageParams = new Page<>(query.getPageIndex(), query.getPageSize());
		IPage<DownloadTaskVO> page = baseMapper.selectTaskPage(pageParams, query);
		return PageResponse.of(page);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	@Transactional(readOnly = true)
	public DownloadTaskDetailVO queryById(Long id) {
		DownloadTaskEntity entity = super.getById(id);
		return DownloadTaskConverter.INSTANCE.toDetailVO(entity);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void deleteAll() {
		baseMapper.truncateTable();
	}

}
