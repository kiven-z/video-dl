package com.dlp.service.service.impl;

import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.common.support.process.CommandBuilder;
import com.dlp.service.common.support.process.ProcessRunner;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.request.ProbeRequest;
import com.dlp.service.service.ProbeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.util.List;

import static org.springframework.util.StringUtils.hasText;

/**
 * 探测服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class ProbeServiceImpl implements ProbeService {

	private static final Duration PROBE_TIMEOUT = Duration.ofMinutes(2);

	private final VideoDlProperties properties;

	private final ProcessRunner processRunner;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public JsonNode probe(ProbeRequest request) {
		List<String> arguments = arguments(request);
		String output = processRunner.run(arguments, PROBE_TIMEOUT, null, null);

		return JsonSupport.readTree(output);
	}

	private List<String> arguments(ProbeRequest request) {
		CommandBuilder command = CommandBuilder.of(properties.getYtDlp())
			.flag("-J")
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

		return command.flag("--").flag(request.getUrl()).build();
	}

}
