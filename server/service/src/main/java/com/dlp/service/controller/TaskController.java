package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.common.model.response.PageResponse;
import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.query.DownloadTaskQuery;
import com.dlp.service.model.request.DownloadRequest;
import com.dlp.service.model.request.TaskUpdateRequest;
import com.dlp.service.model.response.download.DownloadTaskDetailResponse;
import com.dlp.service.model.response.download.DownloadTaskResponse;
import com.dlp.service.service.TaskService;
import com.dlp.service.support.TaskProgressHub;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

/**
 * 任务接口
 *
 * @author Kiven
 */
@Tag(name = "任务", description = "下载任务记录")
@RequiredArgsConstructor
@RequestMapping("/api/task")
@RestController
public class TaskController {

	private final TaskService taskService;

	private final TaskProgressHub taskProgress;

	@Operation(summary = "分页查询任务")
	@GetMapping("/page")
	public ApiResponse<PageResponse<DownloadTaskResponse>> queryPage(@ParameterObject DownloadTaskQuery query) {
		PageResponse<DownloadTaskResponse> page = taskService.queryPage(query);
		return ApiResponse.success(page);
	}

	@Operation(summary = "查询任务详情")
	@GetMapping("/{id}")
	public ApiResponse<DownloadTaskDetailResponse> queryById(@PathVariable Long id) {
		DownloadTaskPO entity = taskService.getById(id);
		DownloadTaskDetailResponse response = DownloadTaskConverter.INSTANCE.toDetailResponse(entity);
		return ApiResponse.success(response);
	}

	@Operation(summary = "下载进度")
	@GetMapping(value = "/progress", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public SseEmitter getProgress() {
		SseEmitter sseEmitter = new SseEmitter(0L);
		taskProgress.subscribe(sseEmitter);
		return sseEmitter;
	}

	@Operation(summary = "提交下载")
	@PostMapping
	public ApiResponse<Void> submit(@RequestBody @Valid DownloadRequest request) {
		taskService.submit(request);
		return ApiResponse.success();
	}

	@Operation(summary = "暂停任务")
	@PutMapping("/pause/{id}")
	public ApiResponse<Void> pause(@PathVariable Long id) {
		taskService.pause(id);
		return ApiResponse.success();
	}

	@Operation(summary = "恢复任务")
	@PutMapping("/resume/{id}")
	public ApiResponse<Void> resume(@PathVariable Long id) {
		taskService.resume(id);
		return ApiResponse.success();
	}

	@Operation(summary = "修改任务")
	@PutMapping
	public ApiResponse<Void> updateById(@RequestBody @Valid TaskUpdateRequest request) {
		taskService.updateById(request);
		return ApiResponse.success();
	}

	@Operation(summary = "删除当前任务")
	@DeleteMapping()
	public ApiResponse<String> deleteByIds(@RequestParam List<Long> ids) {
		taskService.deleteByIds(ids);
		return ApiResponse.success("删除成功");
	}

	@Operation(summary = "删除全部任务")
	@DeleteMapping("/all")
	public ApiResponse<Void> deleteAll() {
		taskService.deleteAll();
		return ApiResponse.success();
	}

}
