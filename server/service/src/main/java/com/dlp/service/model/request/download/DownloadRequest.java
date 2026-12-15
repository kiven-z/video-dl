package com.dlp.service.model.request.download;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * 下载请求
 *
 * @author Kiven
 */
@Schema(title = "下载请求", description = "提交下载的请求，除 URL 列表外的字段为单次下载覆盖项，未传的字段使用已保存的设置")
@Getter
@Setter
public class DownloadRequest {

	@Schema(title = "URL 列表", description = "要下载的视频 URL")
	@NotEmpty
	private List<String> urls;

	@Schema(title = "保存目录")
	private String saveDir;

	@Schema(title = "格式")
	private String format;

	@Schema(title = "合并输出格式")
	private String mergeOutputFormat;

	@Schema(title = "音频编码")
	private String audioCodec;

	@Schema(title = "嵌入封面")
	private Boolean embedThumbnail;

	@Schema(title = "限速", description = "单位 KiB/s，0 表示不限速")
	@Min(0)
	private Integer rateLimitKbps;

	@Schema(title = "Cookie 文件")
	private String cookieFile;

	@Schema(title = "从浏览器读取 Cookie")
	private String cookiesFromBrowser;

	@Schema(title = "用户名")
	private String username;

	@Schema(title = "密码")
	private String password;

	@Schema(title = "视频密码")
	private String videoPassword;

}
