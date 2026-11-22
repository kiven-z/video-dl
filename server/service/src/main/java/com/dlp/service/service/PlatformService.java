package com.dlp.service.service;

import java.util.List;

/**
 * 平台服务。查询当前 yt-dlp 支持的提取器
 *
 * @author Kiven
 */
public interface PlatformService {

	/**
	 * 获取平台列表
	 * @param keyword 平台名称关键字
	 * @return 平台列表
	 */
	List<String> getPlatforms(String keyword);

}
