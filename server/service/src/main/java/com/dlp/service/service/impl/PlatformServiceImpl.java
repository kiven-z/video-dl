package com.dlp.service.service.impl;

import com.dlp.service.common.support.process.CommandBuilder;
import com.dlp.service.common.support.process.ProcessRunner;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.service.PlatformService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.util.List;
import java.util.Locale;

import static org.springframework.util.StringUtils.hasText;

/**
 * 平台服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class PlatformServiceImpl implements PlatformService {

	private static final Duration LIST_TIMEOUT = Duration.ofMinutes(2);

	private final VideoDlProperties properties;

	private final ProcessRunner processRunner;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public List<String> getPlatforms(String keyword) {
		List<String> command = CommandBuilder.of(properties.getYtDlp()).flag("--list-extractors").build();

		String output = processRunner.run(command, LIST_TIMEOUT, null, null);
		List<String> platforms = output.lines().map(String::trim).filter(StringUtils::hasText).toList();
		if (!hasText(keyword)) {
			return platforms;
		}

		String normalized = keyword.trim().toLowerCase(Locale.ROOT);
		return platforms.stream().filter(line -> line.toLowerCase(Locale.ROOT).contains(normalized)).toList();
	}

}
