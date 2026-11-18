package com.dlp.service.controller;

import com.dlp.common.core.model.response.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 服务与接口的健康检查
 *
 * @author Kiven
 */
@Tag(name = "健康检查", description = "服务与接口的健康检查")
@RequestMapping()
@RestController
public class HealthController {

	@Operation(summary = "健康检查", description = "检查服务是否运行")
	@GetMapping("/health")
	public String health() {
		return "ok";
	}

	@Operation(summary = "接口健康检查", description = "检查接口是否运行")
	@GetMapping("/api/health")
	public Result<String> apiHealth() {
		return Result.success("ok");
	}

}