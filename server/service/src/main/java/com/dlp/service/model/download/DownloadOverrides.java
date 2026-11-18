package com.dlp.service.model.download;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

/**
 * 单次下载覆盖项。未传的字段使用已保存的设置
 *
 * @author Kiven
 */
@Schema(title = "单次下载覆盖项", description = "可选的单次下载设置")
@Getter
@Setter
public class DownloadOverrides {

	@Schema(title = "保存目录")
	private String saveDir;

	@Schema(title = "格式")
	private String format;

	@Schema(title = "合并输出格式")
	@Pattern(regexp = "mp4|mkv|webm")
	private String mergeOutputFormat;

	@Schema(title = "音频编码")
	@Pattern(regexp = "^$|m4a|mp3|opus|flac")
	private String audioCodec;

	@Schema(title = "包含自动字幕")
	private Boolean includeAutoSubtitles;

	@Schema(title = "嵌入字幕")
	private Boolean embedSubtitles;

	@Schema(title = "嵌入封面")
	private Boolean embedThumbnail;

	@Schema(title = "字幕语言")
	private String subtitleLangs;

	@Schema(title = "限速", description = "单位 KiB/s，0 表示不限速")
	@Min(0)
	private Integer rateLimitKbps;

	@Schema(title = "Cookie 文件")
	private String cookieFile;

	@Schema(title = "从浏览器读取 Cookie")
	@Pattern(regexp = "^$|chrome|firefox|edge")
	private String cookiesFromBrowser;

	@Schema(title = "用户名")
	private String username;

	@Schema(title = "密码")
	private String password;

	@Schema(title = "视频密码")
	private String videoPassword;

}
