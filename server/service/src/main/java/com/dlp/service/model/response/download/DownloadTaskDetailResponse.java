package com.dlp.service.model.response.download;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * 下载任务详情
 *
 * @author Kiven
 */
@Getter
@Setter
public class DownloadTaskDetailResponse extends DownloadTaskResponse {

	@Schema(title = "配置快照", description = "提交时合并后的下载配置")
	private String optionsJson;

}
