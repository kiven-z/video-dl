package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.model.vo.health.HealthCheckResponse;
import com.dlp.service.service.HealthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 服务与接口的健康检查
 *
 * @author Kiven
 */
@Tag(name = "健康检查", description = "服务与接口的健康检查")
@RequiredArgsConstructor
@RequestMapping()
@RestController
public class HealthController {

	private final HealthService healthService;

	@Operation(summary = "健康检查", description = "检查服务是否运行")
	@GetMapping("/health")
	public String health() {
		return "ok";
	}

	@Operation(summary = "接口健康检查", description = "检查接口是否运行")
	@GetMapping("/api/health")
	public ApiResponse<String> apiHealth() {
		return ApiResponse.success("ok");
	}

	@Operation(summary = "依赖检测", description = "不传 names 时检测全部，传入时只检测指定项")
	@GetMapping("/api/health/dependencies")
	public ApiResponse<List<HealthCheckResponse>> dependenciesHealth(
			@RequestParam(required = false) List<String> names) {
		List<HealthCheckResponse> list = healthService.check(names);
		return ApiResponse.success(list);
	}

}