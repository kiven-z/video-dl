package com.dlp.service.service;

import com.dlp.service.demo.settings.model.request.SettingsRequest;
import com.dlp.service.model.dto.settings.SettingsDTO;

/**
 * 设置服务
 *
 * @author Kiven
 */
public interface SettingsService {

	/**
	 * 读取默认设置
	 * @return 默认设置
	 */
	SettingsDTO defaultSettings();

	/**
	 * 用默认设置覆盖已保存的设置
	 */
	void updateDefaultSettings();

	/**
	 * 按请求更新设置
	 * @param request 设置请求
	 */
	SettingsDTO updateSettings(SettingsRequest request);

	/**
	 * 读取已保存的设置
	 * @return 设置
	 */
	SettingsDTO getSettings();

}
