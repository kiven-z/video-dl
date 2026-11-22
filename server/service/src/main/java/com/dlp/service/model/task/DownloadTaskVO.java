package com.dlp.service.model.task;

import com.dlp.common.core.model.response.BaseResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * 下载任务视图
 *
 * @author Kiven
 */
@Getter
@Setter
public class DownloadTaskVO extends BaseResponse {

    @Schema(title = "批次标识", description = "同一轮提交的各批次共用")
    private String batchId;

    @Schema(title = "网页链接")
    private String url;

    @Schema(title = "标题")
    private String title;

    @Schema(title = "封面")
    private String thumbnail;

    @Schema(title = "文件名")
    private String filename;

    @Schema(title = "状态")
    private DownloadTaskStatus status;

    @Schema(title = "错误信息")
    private String error;

    @Schema(title = "已下载字节数")
    private Long downloadedBytes;

    @Schema(title = "总字节数")
    private Long totalBytes;
}
