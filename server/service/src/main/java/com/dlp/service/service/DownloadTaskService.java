package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.service.demo.task.model.po.DownloadTaskPO;
import com.dlp.service.model.request.download.DownloadRequest;

/**
 * 下载服务
 *
 * @author Kiven
 */
public interface DownloadTaskService extends IService<DownloadTaskPO> {

	/**
	 * 提交下载并创建任务
	 * @param request 下载请求
	 */
	void submit(DownloadRequest request);

}
