package com.dlp.service.converter;

import com.dlp.service.model.SettingsEntity;
import com.dlp.service.model.SettingsRequest;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

@Mapper
public interface SettingsConverter {

	SettingsConverter INSTANCE = Mappers.getMapper(SettingsConverter.class);

	/**
	 * Request → Entity
	 * @param request the request
	 * @return the entity
	 */
	SettingsEntity toEntity(SettingsRequest request);

}