package com.dlp.service.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * 视频下载路径配置
 *
 * @author Bunny
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "video-dl")
@Configuration
@Validated
public class VideoDlProperties {

	/**
	 * SQLite 数据库文件
	 * <p>
	 * 示例：./data/video-dl.sqlite
	 * </p>
	 */
	@NotBlank
	private String database;

	/**
	 * 下载视频的默认保存目录
	 * <p>
	 * 示例：./data/download
	 * </p>
	 */
	@NotBlank
	private String downloadDir;

	/**
	 * 下载过程中的临时目录
	 * <p>
	 * 示例：./data/temp
	 * </p>
	 */
	@NotBlank
	private String tempDir;

	/**
	 * yt-dlp 可执行文件。默认从 PATH 查找。
	 */
	@NotBlank
	private String ytDlp;

}