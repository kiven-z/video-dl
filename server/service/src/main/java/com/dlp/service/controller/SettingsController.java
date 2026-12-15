package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.demo.settings.model.entity.SettingsEntity;
import com.dlp.service.demo.settings.model.request.SettingsRequest;
import com.dlp.service.service.SettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 设置接口
 *
 * @author Kiven
 */
@Tag(name = "设置", description = "服务设置")
@RequiredArgsConstructor
@RequestMapping("/api/settings")
@RestController
public class SettingsController {

	private final SettingsService settingsService;

	@Operation(summary = "获取默认设置", description = "获取服务的默认设置")
	@GetMapping("/defaults")
	public ApiResponse<SettingsEntity> getDefaultSettings() {
		SettingsEntity defaultSettings = settingsService.defaultSettings();
		return ApiResponse.success(defaultSettings);
	}

	@Operation(summary = "更新默认设置", description = "更新服务的默认设置")
	@PutMapping("/defaults")
	public ApiResponse<String> updateDefaultSettings() {
		settingsService.updateDefaultSettings();
		return ApiResponse.success();
	}

	@Operation(summary = "更新设置", description = "更新服务的设置")
	@PutMapping()
	public ApiResponse<SettingsEntity> updateSettings(@Validated @RequestBody SettingsRequest settingsRequest) {
		SettingsEntity settingsEntity = settingsService.updateSettings(settingsRequest);
		return ApiResponse.success(settingsEntity);
	}

	@Operation(summary = "获取设置", description = "获取服务的设置")
	@GetMapping
	public ApiResponse<SettingsEntity> getSettings() {
		SettingsEntity settings = settingsService.getSettings();
		return ApiResponse.success(settings);
	}

}
