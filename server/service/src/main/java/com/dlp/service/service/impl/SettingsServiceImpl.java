package com.dlp.service.service.impl;

import com.dlp.service.config.DownloadExecutor;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.converter.SettingsConverter;
import com.dlp.service.demo.settings.model.po.SettingsPO;
import com.dlp.service.demo.settings.model.request.SettingsRequest;
import com.dlp.service.model.dto.settings.SettingsDTO;
import com.dlp.service.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.apache.commons.io.FileUtils;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

/**
 * 设置服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class SettingsServiceImpl implements SettingsService {

	private final VideoDlProperties properties;

	private final ApplicationEventPublisher eventPublisher;

	private final JsonMapper jsonMapper;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public SettingsDTO defaultSettings() {
		SettingsPO defaults = SettingsPO.defaults(properties.getDownloadDir());
		return SettingsConverter.INSTANCE.toDTO(defaults);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public void updateDefaultSettings() {
		SettingsPO defaults = SettingsPO.defaults(properties.getDownloadDir());
		write(defaults);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public SettingsDTO updateSettings(SettingsRequest request) {
		SettingsPO settings = SettingsConverter.INSTANCE.toPO(request);
		write(settings);
		return SettingsConverter.INSTANCE.toDTO(settings);
	}

	/**
	 * {@inheritDoc}
	 */
	@Override
	public SettingsDTO getSettings() {
		Path path = settingsPath();
		if (Files.notExists(path)) {
			return defaultSettings();
		}
		try {
			SettingsPO settings = jsonMapper.readValue(path.toFile(), SettingsPO.class);
			return SettingsConverter.INSTANCE.toDTO(settings);
		}
		catch (JacksonException e) {
			throw new IllegalStateException("Failed to read settings", e);
		}
	}

	/**
	 * 把设置写入文件
	 * @param settings 设置
	 */
	private void write(SettingsPO settings) {
		Path path = settingsPath();
		Path temporary = path.resolveSibling("settings.json.tmp");
		try {
			FileUtils.forceMkdirParent(path.toFile());
			jsonMapper.writeValue(temporary.toFile(), settings);
			Files.move(temporary, path, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
			SettingsDTO dto = SettingsConverter.INSTANCE.toDTO(settings);
			eventPublisher.publishEvent(new DownloadExecutor.SettingsSaved(dto));
		}
		catch (IOException | JacksonException e) {
			throw new IllegalStateException("Failed to write settings", e);
		}
	}

	/**
	 * 读取设置文件路径
	 * @return 设置文件路径
	 */
	private Path settingsPath() {
		Path database = Path.of(properties.getDatabase());
		Path parent = database.getParent();
		if (parent == null) {
			parent = Path.of(".");
		}
		return parent.resolve("settings.json");
	}

}
