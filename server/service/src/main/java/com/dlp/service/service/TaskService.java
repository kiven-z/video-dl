package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.service.common.model.response.PageResponse;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.query.DownloadTaskQuery;
import com.dlp.service.model.request.DownloadRequest;
import com.dlp.service.model.request.TaskUpdateRequest;
import com.dlp.service.model.response.download.DownloadTaskResponse;

import java.util.List;

/**
 * 任务服务
 *
 * @author Kiven
 */
public interface TaskService extends IService<DownloadTaskPO> {

	/**
	 * 提交下载并创建任务
	 * @param request 下载请求
	 */
	void submit(DownloadRequest request);

	/**
	 * 查询下载任务列表
	 * @param query 查询条件
	 * @return 下载任务列表
	 */
	PageResponse<DownloadTaskResponse> queryPage(DownloadTaskQuery query);

	/**
	 * 暂停任务
	 * @param id 任务 ID
	 */
	void pause(Long id);

	/**
	 * 恢复任务
	 * @param id 任务 ID
	 */
	void resume(Long id);

	/**
	 * 修改任务属性并重新入队
	 * @param request 任务修改请求
	 */
	void updateById(TaskUpdateRequest request);

	/**
	 * 批量删除任务（终止运行中的任务并清理分片临时文件）
	 * @param ids 任务 ID 列表
	 */
	void deleteByIds(List<Long> ids);

	/**
	 * 删除全部任务
	 */
	void deleteAll();

}
