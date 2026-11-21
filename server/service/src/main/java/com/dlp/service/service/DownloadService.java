package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.task.DownloadTaskEntity;

/**
 * 下载服务
 *
 * @author Kiven
 */
public interface DownloadService extends IService<DownloadTaskEntity> {

    /**
     * 提交下载。按 URL 创建任务后立即返回
     *
     * @param request 下载请求
     */
    void submit(DownloadRequest request);

}
