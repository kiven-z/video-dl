package com.dlp.service.service;

import com.dlp.service.model.ProbeRequest;
import tools.jackson.databind.JsonNode;

/**
 * Service for probe API
 *
 * @author Bunny
 */
public interface ProbeService {

	/**
	 * Probe the API
	 * @return the result
	 */
	JsonNode probe(ProbeRequest request);

}
