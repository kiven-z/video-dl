package com.dlp.service.model.task;

/**
 * 下载任务状态
 *
 * @author Kiven
 */
public enum DownloadTaskStatus {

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