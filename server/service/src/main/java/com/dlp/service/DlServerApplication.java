package com.dlp.service;

import com.dlp.service.config.VideoDlLocationsInitializer;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class DlServerApplication {

	public static void main(String[] args) {
		SpringApplication application = new SpringApplication(DlServerApplication.class);
		application.setHeadless(false);
		application.addInitializers(new VideoDlLocationsInitializer());

		application.run(args);
	}

}
