package com.dlp.service.converter;

import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.SettingsPO;
import com.dlp.service.model.request.SettingsRequest;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

/**
 * 设置转换器
 *
 * @author Kiven
 */
@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SettingsConverter {

	SettingsConverter INSTANCE = Mappers.getMapper(SettingsConverter.class);

	/**
	 * 请求转持久化对象
	 * @param request 请求
	 * @return 持久化对象
	 */
	SettingsPO toPO(SettingsRequest request);

	/**
	 * 持久化对象转传输对象
	 * @param po 持久化对象
	 * @return 传输对象
	 */
	SettingsDTO toDTO(SettingsPO po);

}