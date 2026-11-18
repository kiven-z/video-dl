package com.dlp.service.service;

import com.dlp.service.model.download.DownloadRequest;

/**
 * 下载服务
 *
 * @author Kiven
 */
public interface DownloadService {

	/**
	 * 提交下载。按 URL 创建任务后立即返回
	 * @param request 下载请求
	 */
	void submit(DownloadRequest request);

}
