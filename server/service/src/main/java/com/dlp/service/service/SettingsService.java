package com.dlp.service.service;

import com.dlp.service.model.SettingsEntity;
import com.dlp.service.model.SettingsRequest;

/**
 * Service for settings
 *
 * @author Bunny
 */
public interface SettingsService {

	/**
	 * Get the default settings
	 * @return the default settings
	 */
	SettingsEntity defaultSettings();

	/**
	 * Update the default settings
	 */
	void updateDefaultSettings();

	/**
	 * Update the settings
	 * @param request the settings request
	 */
	SettingsEntity updateSettings(SettingsRequest request);

	/**
	 * Get the settings
	 * @return the settings
	 */
	SettingsEntity getSettings();

}
