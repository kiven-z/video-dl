package com.dlp.service.controller;

import com.dlp.service.common.model.response.ApiResponse;
import com.dlp.service.service.HostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.swing.*;

/**
 * 本机文件与目录选择接口
 *
 * @author Kiven
 */
@Tag(name = "选择器", description = "打开本机文件或目录选择对话框")
@RequiredArgsConstructor
@RequestMapping("/api/picker")
@RestController
public class PickerController {

	private final HostService hostService;

	@Operation(summary = "选择目录", description = "打开目录选择对话框")
	@PostMapping("/directory")
	public ApiResponse<String> pickDirectory() {
		String directory = hostService.pick(JFileChooser.DIRECTORIES_ONLY);
		return ApiResponse.success(directory);
	}

	@Operation(summary = "选择文件", description = "打开文件选择对话框")
	@PostMapping("/file")
	public ApiResponse<String> pickFile() {
		String file = hostService.pick(JFileChooser.FILES_ONLY);
		return ApiResponse.success(file);
	}

}
