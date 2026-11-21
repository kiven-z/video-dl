package com.dlp.service.model.task;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * 下载任务
 *
 * @author Kiven
 */
@TableName("download_task")
@Schema(title = "下载任务", description = "一条 URL 对应一条任务")
@Getter
@Setter
public class DownloadTaskEntity {

    @TableId(type = IdType.ASSIGN_UUID)
    @Schema(title = "任务 ID")
    private String id;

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

    @Schema(title = "配置快照", description = "提交时合并后的下载配置")
    private String optionsJson;

    @TableField(fill = FieldFill.INSERT)
    @Schema(title = "创建时间")
    private Instant createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    @Schema(title = "更新时间")
    private Instant updatedAt;

}
