package com.dlp.service.controller;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dlp.common.core.model.response.Result;
import com.dlp.common.database.model.PageResponse;
import com.dlp.service.model.download.DownloadRequest;
import com.dlp.service.model.task.DownloadTaskDetailVO;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;
import com.dlp.service.service.DownloadTaskService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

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

	private final DownloadTaskService downloadTaskService;

	@GetMapping("/page")
	public Result<PageResponse<DownloadTaskVO>> queryPage(@ParameterObject DownloadTaskQuery query) {
		PageResponse<DownloadTaskVO> page = downloadTaskService.queryPage(query);
		return Result.success(page);
	}

	@GetMapping("/{id}")
	public Result<DownloadTaskDetailVO> queryById(@PathVariable Long id) {
		DownloadTaskDetailVO task = downloadTaskService.queryById(id);
		return Result.success(task);
	}

	@Operation(summary = "提交下载", description = "按 URL 创建下载任务后立即返回")
	@PostMapping
	public Result<Void> submit(@RequestBody @Valid DownloadRequest request) {
		downloadTaskService.submit(request);
		return Result.success();
	}

	@Operation(summary = "删除全部任务", description = "删除全部任务记录")
	@DeleteMapping("all")
	public Result<Void> deleteAll() {
		downloadTaskService.deleteAll();
		return Result.success();
	}

}
