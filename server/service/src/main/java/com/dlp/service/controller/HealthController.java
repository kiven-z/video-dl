package com.dlp.service.controller;

import com.dlp.common.core.model.response.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Health check for the service and API
 *
 * @author Bunny
 */
@Tag(name = "Health", description = "Health check for the service and API")
@RequestMapping()
@RestController
public class HealthController {

	@Operation(summary = "Health check", description = "Check if the service is running")
	@GetMapping("/health")
	public String health() {
		return "ok";
	}

	@Operation(summary = "API health check", description = "Check if the API is running")
	@GetMapping("/api/health")
	public Result<String> apiHealth() {
		return Result.success("ok");
	}

}