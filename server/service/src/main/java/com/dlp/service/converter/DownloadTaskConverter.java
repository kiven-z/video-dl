package com.dlp.service.converter;

import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.request.DownloadRequest;
import com.dlp.service.model.response.download.DownloadTaskDetailResponse;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

/**
 * 下载任务转换器
 *
 * @author Kiven
 */
@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DownloadTaskConverter {

	DownloadTaskConverter INSTANCE = Mappers.getMapper(DownloadTaskConverter.class);

	/**
	 * 合并单次下载覆盖项到下载任务实体
	 * @param request 下载请求
	 * @param settings 下载任务实体
	 */
	@BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
	void apply(DownloadRequest request, @MappingTarget SettingsDTO settings);

	/**
	 * 将下载任务实体转换为下载任务详情响应对象
	 * @param entity 下载任务实体
	 * @return 下载任务详情响应对象
	 */
	DownloadTaskDetailResponse toDetailResponse(DownloadTaskPO entity);

}