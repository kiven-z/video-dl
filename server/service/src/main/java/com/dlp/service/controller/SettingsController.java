package com.dlp.service.controller;

import com.dlp.common.core.model.response.Result;
import com.dlp.service.model.SettingsEntity;
import com.dlp.service.model.SettingsRequest;
import com.dlp.service.service.SettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for settings API
 *
 * @author Bunny
 */
@Tag(name = "Settings", description = "Settings for the service")
@RequiredArgsConstructor
@RequestMapping("/api/settings")
@RestController
public class SettingsController {

    private final SettingsService settingsService;

    @Operation(summary = "Get settings", description = "Get the settings of the service")
    @GetMapping("/defaults")
    public Result<SettingsEntity> getDefaultSettings() {
        SettingsEntity defaultSettings = settingsService.defaultSettings();
        return Result.success(defaultSettings);
    }

    @Operation(summary = "Update default settings", description = "Update the default settings of the service")
    @PutMapping("/defaults")
    public Result<String> updateDefaultSettings() {
        settingsService.updateDefaultSettings();
        return Result.success();
    }

    @Operation(summary = "Update settings", description = "Update the settings of the service")
    @PutMapping()
    public Result<SettingsEntity> updateSettings(@Validated @RequestBody SettingsRequest settingsRequest) {
        SettingsEntity settingsEntity = settingsService.updateSettings(settingsRequest);
        return Result.success(settingsEntity);
    }

    @Operation(summary = "Get settings", description = "Get the settings of the service")
    @GetMapping
    public Result<SettingsEntity> getSettings() {
        SettingsEntity settings = settingsService.getSettings();
        return Result.success(settings);
    }

}
