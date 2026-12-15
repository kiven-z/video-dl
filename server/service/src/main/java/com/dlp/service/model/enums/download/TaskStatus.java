package com.dlp.service.model.enums.download;

/**
 * 下载任务状态
 *
 * @author Kiven
 */
public enum TaskStatus {

	/**
	 * 排队等待
	 */
	QUEUED,

	/**
	 * 正在下载
	 */
	RUNNING,

	/**
	 * 已暂停
	 */
	PAUSED,

	/**
	 * 失败，原因记在任务的 error
	 */
	FAILED,

	/**
	 * 成功，进度校正为 100%
	 */
	SUCCEEDED,

}