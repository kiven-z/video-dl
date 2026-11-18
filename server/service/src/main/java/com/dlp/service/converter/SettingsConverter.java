package com.dlp.service.converter;

import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.model.settings.SettingsRequest;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

@Mapper
public interface SettingsConverter {

	SettingsConverter INSTANCE = Mappers.getMapper(SettingsConverter.class);

	/**
	 * 请求转实体
	 * @param request 请求
	 * @return 实体
	 */
	SettingsEntity toEntity(SettingsRequest request);

}