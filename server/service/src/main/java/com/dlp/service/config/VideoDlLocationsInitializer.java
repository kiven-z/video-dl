package com.dlp.service.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.FileUtils;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Configuration;

import java.io.File;
import java.io.IOException;

/**
 * Initialize the video download locations
 *
 * @author Bunny
 */
@RequiredArgsConstructor
@Slf4j
@Configuration
public class VideoDlLocationsInitializer implements ApplicationRunner {

	private final com.dlp.service.config.VideoDlProperties videoDlProperties;

	@Override
	public void run(ApplicationArguments args) {
		File database = new File(videoDlProperties.getDatabase());
		File downloadDir = new File(videoDlProperties.getDownloadDir());
		File tempDir = new File(videoDlProperties.getTempDir());

		try {
			// Create the database file
			FileUtils.touch(database);
			log.info("Created database file: {}", database);

			// Create directories
			FileUtils.forceMkdir(downloadDir);
			log.info("Created download directory: {}", downloadDir);

			FileUtils.forceMkdir(tempDir);
			log.info("Created temp directory: {}", tempDir);
		}
		catch (IOException e) {
			log.error("Failed to initialize paths: {}", e.getMessage());
			throw new RuntimeException(e);
		}
	}

}
