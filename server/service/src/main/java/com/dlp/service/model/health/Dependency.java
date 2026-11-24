package com.dlp.service.model.health;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;

import java.nio.file.Files;
import java.nio.file.Path;

@Getter
@RequiredArgsConstructor
public enum Dependency {

	FFMPEG("ffmpeg", "-version"),

	YT_DLP("yt-dlp", "--version"),

	DENO("deno", "--version"),

	NODE("node", "-v"),

	BUN("bun", "--version");

	private final String executable;

	private final String flag;

	public String resolve(String configured) {
		if (!StringUtils.hasText(configured)) {
			return executable;
		}
		Path location = Path.of(configured);
		return Files.isDirectory(location) ? location.resolve(executable).toString() : configured;
	}

}