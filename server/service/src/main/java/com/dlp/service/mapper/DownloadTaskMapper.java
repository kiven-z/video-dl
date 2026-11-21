package com.dlp.service.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dlp.service.model.task.DownloadTaskEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 下载任务映射器
 *
 * @author Kiven
 */
@Mapper
public interface DownloadTaskMapper extends BaseMapper<DownloadTaskEntity> {

    /**
     * 获取当前活跃的下载任务数量
     *
     * @return 当前活跃的下载任务数量
     */
    long countActive();

    /**
     * 获取当前可用的下载任务ID列表
     *
     * @param limit 限制数量
     * @return 当前可用的下载任务ID列表
     */
    List<DownloadTaskEntity> selectQueuedIds(@Param("limit") int limit);
}
