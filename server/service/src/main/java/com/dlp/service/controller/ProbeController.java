package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.model.request.ProbeRequest;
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
 * 探测 URL 并返回视频元数据
 *
 * @author Kiven
 */
@Tag(name = "探测", description = "探测 URL 并返回视频元数据")
@RequiredArgsConstructor
@RequestMapping("/api/probe")
@RestController
public class ProbeController {

	private final ProbeService probeService;

	@Operation(summary = "探测 URL", description = "同步返回 yt-dlp 元数据，播放列表是否只列出条目由 extractFlat 决定")
	@PostMapping
	public ApiResponse<JsonNode> probe(@RequestBody @Valid ProbeRequest request) {
		JsonNode result = probeService.probe(request);

		return ApiResponse.success(result);
	}

}
