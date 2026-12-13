package com.dlp.service.controller;

import com.dlp.service.model.base.page.PageResponse;
import com.dlp.service.model.base.response.Result;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;
import com.dlp.service.service.TaskService;
import com.dlp.service.ytdlp.task.TaskProgressHub;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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

	@Operation(summary = "分页查询任务", description = "按条件分页查询下载任务")
	@GetMapping("/page")
	public Result<PageResponse<DownloadTaskVO>> queryPage(@ParameterObject DownloadTaskQuery query) {
		PageResponse<DownloadTaskVO> page = taskService.queryPage(query);
		return Result.success(page);
	}

	@Operation(summary = "查询任务详情", description = "按 ID 查询下载任务")
	@GetMapping("/{id}")
	public Result<DownloadTaskDetailVO> queryById(@PathVariable Long id) {
		DownloadTaskDetailVO task = taskService.queryById(id);
		return Result.success(task);
	}

	@Operation(summary = "删除全部任务", description = "删除全部任务记录")
	@DeleteMapping("/all")
	public Result<Void> deleteAll() {
		taskService.deleteAll();
		return Result.success();
	}

	@Operation(summary = "删除当前任务")
	@DeleteMapping()
	public Result<String> deleteByIds(List<Long> ids) {
		taskService.removeByIds(ids);
		return Result.success("删除成功");
	}

	@GetMapping(value = "progress", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public SseEmitter getProgress() {
		SseEmitter sseEmitter = new SseEmitter(0L);
		taskProgress.subscribe(sseEmitter);
		return sseEmitter;
	}

}
