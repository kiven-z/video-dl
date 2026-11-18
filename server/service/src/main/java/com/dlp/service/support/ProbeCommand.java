package com.dlp.service.support;

import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.probe.ProbeRequest;
import com.dlp.service.utils.Arguments;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

import static org.springframework.util.StringUtils.hasText;

@RequiredArgsConstructor
@Component
public class ProbeCommand {

	private final VideoDlProperties properties;

	public List<String> arguments(ProbeRequest request) {
		Arguments command = new Arguments(properties.getYtDlp()).flag("-J")
			.flag("--no-warnings")
			.option("--cookies", request.getCookieFile())
			.option("--cookies-from-browser", request.getCookiesFromBrowser())
			.option("--video-password", request.getVideoPassword());

		if ("in_playlist".equals(request.getExtractFlat())) {
			command.flag("--flat-playlist");
		}
		if (hasText(request.getUsername()) && hasText(request.getPassword())) {
			command.option("-u", request.getUsername()).option("-p", request.getPassword());
		}

		return command.flag("--").argument(request.getUrl()).toList();
	}

}