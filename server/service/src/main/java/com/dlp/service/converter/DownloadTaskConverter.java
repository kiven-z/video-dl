package com.dlp.service.converter;

import com.dlp.service.model.download.DownloadOverrides;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskEntity;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

/**
 * 下载任务转换器
 *
 * @author Kiven
 */
@Mapper
public interface DownloadTaskConverter {

    DownloadTaskConverter INSTANCE = Mappers.getMapper(DownloadTaskConverter.class);

    /**
     * 合并下载任务配置到下载任务实体
     *
     * @param overrides 下载任务配置
     * @param settings  下载任务实体
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void apply(DownloadOverrides overrides, @MappingTarget SettingsEntity settings);

    /**
     * 将下载任务实体转换为下载任务详情VO
     *
     * @param entity 下载任务实体
     * @return 下载任务详情VO
     */
    DownloadTaskDetailVO toDetailVO(DownloadTaskEntity entity);
}