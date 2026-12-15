package com.dlp.service.model.enums.health;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.util.StringUtils;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * 健康检查依赖
 *
 * @author Kiven
 */
@Getter
@AllArgsConstructor
public enum HealthDependency {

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