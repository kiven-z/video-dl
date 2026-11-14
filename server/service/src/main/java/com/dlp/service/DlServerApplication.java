package com.dlp.service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class DlServerApplication {

	public static void main(String[] args) {
		SpringApplication.run(DlServerApplication.class, args);
	}

}
