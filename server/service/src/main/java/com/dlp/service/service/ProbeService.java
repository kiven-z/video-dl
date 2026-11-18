package com.dlp.service.service;

import com.dlp.service.model.probe.ProbeRequest;
import tools.jackson.databind.JsonNode;

/**
 * 探测服务
 *
 * @author Kiven
 */
public interface ProbeService {

	/**
	 * 探测 URL
	 * @return 探测结果
	 */
	JsonNode probe(ProbeRequest request);

}
