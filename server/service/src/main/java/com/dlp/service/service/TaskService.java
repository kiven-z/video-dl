package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.service.model.base.page.PageResponse;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;

/**
 * 任务服务
 *
 * @author Kiven
 */
public interface TaskService extends IService<DownloadTaskEntity> {

	/**
	 * 查询下载任务列表
	 * @param query 查询条件
	 * @return 下载任务列表
	 */
	PageResponse<DownloadTaskVO> queryPage(DownloadTaskQuery query);

	/**
	 * 查询下载任务
	 * @param id 任务 ID
	 * @return 下载任务
	 */
	DownloadTaskDetailVO queryById(Long id);

	/**
	 * 删除全部任务
	 */
	void deleteAll();

}
