package com.dlp.service.service.impl;

import com.dlp.common.core.utils.JsonSupport;
import com.dlp.service.model.ProbeRequest;
import com.dlp.service.service.ProbeService;
import com.dlp.service.support.ProbeCommand;
import com.dlp.service.utils.Arguments;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.util.List;

/**
 * Implementation of ProbeService
 *
 * @author Bunny
 */
@RequiredArgsConstructor
@Service
public class ProbeServiceImpl implements ProbeService {

	private final ProbeCommand probeCommand;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public JsonNode probe(ProbeRequest request) {
		List<String> arguments = probeCommand.arguments(request);
		String output = Arguments.execute(arguments);

		return JsonSupport.readTree(output);
	}

}
