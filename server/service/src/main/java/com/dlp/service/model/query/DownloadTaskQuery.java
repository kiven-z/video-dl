package com.dlp.service.model.query;

import com.dlp.service.common.model.request.PageQueryRequest;
import com.dlp.service.model.enums.download.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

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
	private List<TaskStatus> status;

	@Schema(title = "标题", description = "按标题模糊匹配")
	private String title;

	@Schema(title = "文件名", description = "按文件名模糊匹配")
	private String filename;

}
