package com.dlp.service.model.download;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;
import org.jetbrains.annotations.NotNull;

import java.util.List;

/**
 * 下载请求
 *
 * @author Kiven
 */
@Schema(title = "下载请求", description = "提交下载的请求")
@Getter
@Setter
public class DownloadRequest {

    @Schema(title = "URL 列表", description = "要下载的视频 URL")
    @NotEmpty
    private List<String> urls;

    @Schema(title = "覆盖项", description = "单次下载设置，未传的字段使用已保存的设置")
    @Valid
    @NotNull
    private DownloadOverrides overrides;

}
