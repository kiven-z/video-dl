package com.dlp.service.service;

import com.dlp.service.model.vo.health.HealthCheckResponse;

import java.util.List;

/**
 * 健康检查服务。检查服务与接口是否运行
 *
 * @author Kiven
 */
public interface HealthService {

	/**
	 * 检查依赖
	 * @param names 依赖名称列表
	 * @return 依赖检查结果列表
	 */
	List<HealthCheckResponse> check(List<String> names);

}
