package com.dlp.service.model.task;

import java.util.List;

import com.dlp.common.core.model.query.PageQueryRequest;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * 下载任务查询
 *
 * @author Kiven
 */
@Schema(title = "下载任务查询", description = "分页查询下载任务")
@Getter
@Setter
public class DownloadTaskQuery extends PageQueryRequest {

	@Schema(title = "网页链接", description = "按链接模糊匹配")
	private String url;

	@Schema(title = "状态", description = "按状态筛选，可多选")
	private List<DownloadTaskStatus> status;

	@Schema(title = "标题", description = "按标题模糊匹配")
	private String title;

	@Schema(title = "文件名", description = "按文件名模糊匹配")
	private String filename;

}
