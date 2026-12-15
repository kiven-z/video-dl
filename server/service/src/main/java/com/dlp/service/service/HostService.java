package com.dlp.service.service;

/**
 * 本机交互
 *
 * @author Kiven
 */
public interface HostService {

	/**
	 * 打开文件选择器
	 * @param mode 文件选择模式
	 * @return 选中文件的绝对路径，取消时为 null
	 */
	String pick(int mode);

}
