package com.dlp.service.controller;

import com.dlp.common.core.model.response.Result;
import com.dlp.service.model.ProbeRequest;
import com.dlp.service.service.ProbeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

/**
 * Probe the URL and return the metadata of the video
 *
 * @author Bunny
 */
@Tag(name = "Probe", description = "Probe the URL and return the metadata of the video")
@RequiredArgsConstructor
@RequestMapping("/api/probe")
@RestController
public class ProbeController {

	private final ProbeService probeService;

	@Operation(summary = "Probe URL",
			description = "Sync return yt-dlp metadata, whether the playlist only lists entries is determined by extractFlat")
	@PostMapping
	public Result<JsonNode> probe(@RequestBody @Valid ProbeRequest request) {
		JsonNode result = probeService.probe(request);

		return Result.success(result);
	}

}
