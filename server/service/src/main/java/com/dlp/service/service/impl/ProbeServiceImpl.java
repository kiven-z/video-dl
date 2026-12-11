package com.dlp.service.service.impl;

import com.dlp.service.model.probe.ProbeRequest;
import com.dlp.service.service.ProbeService;
import com.dlp.service.support.JsonSupport;
import com.dlp.service.ytdlp.ProcessRunner;
import com.dlp.service.ytdlp.download.DlpProbe;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.util.List;

/**
 * 探测服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class ProbeServiceImpl implements ProbeService {

	private static final Duration PROBE_TIMEOUT = Duration.ofMinutes(2);

	private final DlpProbe dlpProbe;

	private final ProcessRunner processRunner;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public JsonNode probe(ProbeRequest request) {
		List<String> arguments = dlpProbe.arguments(request);
		String output = processRunner.runOrThrow(arguments, PROBE_TIMEOUT, null).stdout();

		return JsonSupport.readTree(output);
	}

}
