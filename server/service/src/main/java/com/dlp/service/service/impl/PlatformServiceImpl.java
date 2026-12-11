package com.dlp.service.service.impl;

import com.dlp.service.service.PlatformService;
import com.dlp.service.ytdlp.ProcessRunner;
import com.dlp.service.ytdlp.download.DlpPlatforms;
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

	private final DlpPlatforms dlpPlatforms;

	private final ProcessRunner processRunner;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public List<String> getPlatforms(String keyword) {
		String output = processRunner.runOrThrow(dlpPlatforms.arguments(), LIST_TIMEOUT, null).stdout();
		List<String> platforms = output.lines().map(String::trim).filter(StringUtils::hasText).toList();
		if (!hasText(keyword)) {
			return platforms;
		}

		String normalized = keyword.trim().toLowerCase(Locale.ROOT);
		return platforms.stream().filter(line -> line.toLowerCase(Locale.ROOT).contains(normalized)).toList();
	}

}
