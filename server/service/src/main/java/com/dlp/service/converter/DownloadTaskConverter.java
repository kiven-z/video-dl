package com.dlp.service.converter;

import com.dlp.service.model.download.DownloadOverrides;
import com.dlp.service.model.settings.SettingsEntity;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

@Mapper
public interface DownloadTaskConverter {

    DownloadTaskConverter INSTANCE = Mappers.getMapper(DownloadTaskConverter.class);

    /**
     * 合并下载任务配置到下载任务实体
     *
     * @param overrides 下载任务配置
     * @param entity    下载任务实体
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void apply(DownloadOverrides overrides, @MappingTarget SettingsEntity settings);
}