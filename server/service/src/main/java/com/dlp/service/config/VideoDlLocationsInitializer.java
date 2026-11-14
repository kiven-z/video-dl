package com.dlp.service.config;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FileUtils;
import org.jetbrains.annotations.NotNull;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;

import java.io.File;
import java.io.IOException;

/**
 * Initialize the video download locations
 *
 * @author Bunny
 */
@Slf4j
public class VideoDlLocationsInitializer
		implements ApplicationContextInitializer<@NotNull ConfigurableApplicationContext> {

	private static String require(String value, String name) {
		if (value == null || value.isBlank()) {
			throw new IllegalStateException("Missing property: " + name);
		}
		return value;
	}

	@Override
	public void initialize(ConfigurableApplicationContext context) {
		var env = context.getEnvironment();
		File database = new File(require(env.getProperty("video-dl.database"), "video-dl.database"));
		File downloadDir = new File(require(env.getProperty("video-dl.download-dir"), "video-dl.download-dir"));
		File tempDir = new File(require(env.getProperty("video-dl.temp-dir"), "video-dl.temp-dir"));

		try {
			FileUtils.touch(database);
			log.info("Created database file: {}", database);

			FileUtils.forceMkdir(downloadDir);
			log.info("Created download directory: {}", downloadDir);

			FileUtils.forceMkdir(tempDir);
			log.info("Created temp directory: {}", tempDir);
		}
		catch (IOException e) {
			throw new IllegalStateException("Failed to initialize paths", e);
		}
	}

}
