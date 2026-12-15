package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.service.PlatformService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 平台控制器
 *
 * @author Kiven
 */
@Tag(name = "平台", description = "平台控制器")
@RequiredArgsConstructor
@RequestMapping("/api/platforms")
@RestController
public class PlatformController {

	private final PlatformService platformService;

	@Operation(summary = "获取平台列表", description = "获取平台列表")
	@GetMapping("list")
	public ApiResponse<List<String>> getPlatforms(@RequestParam(required = false) String keyword) {
		List<String> platforms = platformService.getPlatforms(keyword);
		return ApiResponse.success(platforms);

	}

}
