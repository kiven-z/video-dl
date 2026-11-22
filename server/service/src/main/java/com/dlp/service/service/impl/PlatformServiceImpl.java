package com.dlp.service.service.impl;

import com.dlp.service.service.PlatformService;
import com.dlp.service.ytdlp.Arguments;
import com.dlp.service.ytdlp.DlpPlatforms;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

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

	private final DlpPlatforms dlpPlatforms;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public List<String> getPlatforms(String keyword) {
		String output = Arguments.execute(dlpPlatforms.arguments());
		List<String> platforms = output.lines().map(String::trim).filter(StringUtils::hasText).toList();
		if (!hasText(keyword)) {
			return platforms;
		}

		String normalized = keyword.trim().toLowerCase(Locale.ROOT);
		return platforms.stream().filter(line -> line.toLowerCase(Locale.ROOT).contains(normalized)).toList();
	}

}
