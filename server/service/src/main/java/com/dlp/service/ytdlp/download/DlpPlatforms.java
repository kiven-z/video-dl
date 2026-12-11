package com.dlp.service.ytdlp.download;

import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.ytdlp.CommandBuilder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 平台列表命令
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Component
public class DlpPlatforms {

	private final VideoDlProperties properties;

	public List<String> arguments() {
		return CommandBuilder.of(properties.getYtDlp()).flag("--list-extractors").build();
	}

}
