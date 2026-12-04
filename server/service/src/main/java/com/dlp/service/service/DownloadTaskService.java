package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.task.DownloadTaskEntity;

import java.util.List;

/**
 * 下载服务
 *
 * @author Kiven
 */
public interface DownloadTaskService extends IService<DownloadTaskEntity> {

	/**
	 * 提交下载。按 URL 创建任务后立即返回
	 * @param request 下载请求
	 */
	void submit(DownloadRequest request);

	/**
	 * 按空闲槽领取本批最早的排队任务
	 * @param requestId 批次标识，对应 batch_id
	 * @return 本次抢到的任务 id
	 */
	List<Long> claim(String requestId);

}
