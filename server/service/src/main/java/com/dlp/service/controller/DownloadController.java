package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.demo.task.service.TaskService;
import com.dlp.service.model.request.DownloadRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 下载接口
 *
 * @author Kiven
 */
@Tag(name = "下载", description = "提交下载任务")
@RequiredArgsConstructor
@RequestMapping("/api/download")
@RestController
public class DownloadController {

	private final TaskService taskService;

	@Operation(summary = "提交下载", description = "按 URL 创建下载任务后立即返回")
	@PostMapping
	public ApiResponse<Void> submit(@RequestBody @Valid DownloadRequest request) {
		taskService.submit(request);
		return ApiResponse.success();
	}

}
