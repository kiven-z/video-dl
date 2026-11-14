package com.dlp.service.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * Configuration for video download locations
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
	 * SQLite database file
	 * <p>
	 * Example: ./data/video-dl.sqlite
	 * </p>
	 */
	@NotBlank
	private String database;

	/**
	 * Default save directory for downloaded videos
	 * <p>
	 * Example: ./data/download
	 * </p>
	 */
	@NotBlank
	private String downloadDir;

	/**
	 * Temporary directory for downloaded videos
	 * <p>
	 * Example: ./data/temp
	 * </p>
	 */
	@NotBlank
	private String tempDir;

	/**
	 * yt-dlp executable file. Default from PATH.
	 */
	@NotBlank
	private String ytDlp;

}