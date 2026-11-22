package com.dlp.service.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.dlp.common.database.model.PageResponse;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;

/**
 * 下载服务
 *
 * @author Kiven
 */
public interface DownloadService extends IService<DownloadTaskEntity> {

    /**
     * 查询下载任务列表
     *
     * @param query 查询条件
     * @return 下载任务列表
     */
    PageResponse<DownloadTaskVO> queryPage(DownloadTaskQuery query);

    /**
     * 查询下载任务
     *
     * @param id 任务 ID
     * @return 下载任务
     */
    DownloadTaskDetailVO queryById(Long id);

    /**
     * 提交下载。按 URL 创建任务后立即返回
     *
     * @param request 下载请求
     */
    void submit(DownloadRequest request);
}
