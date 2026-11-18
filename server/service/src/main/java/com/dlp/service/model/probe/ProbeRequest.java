package com.dlp.service.model.probe;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

/**
 * 探测请求
 *
 * @author Kiven
 */
@Schema(title = "探测请求", description = "探测视频的请求")
@Getter
@Setter
public class ProbeRequest {

	@Schema(title = "URL", description = "要探测的视频 URL")
	@NotBlank
	private String url;

	@Schema(title = "扁平提取", description = "播放列表是否只列出条目")
	@Pattern(regexp = "in_playlist|discard_in_playlist")
	private String extractFlat;

	@Schema(title = "用户名", description = "探测视频使用的用户名")
	private String username;

	@Schema(title = "密码", description = "探测视频使用的密码")
	private String password;

	@Schema(title = "Cookie 文件", description = "探测视频使用的 Cookie 文件")
	private String cookieFile;

	@Schema(title = "从浏览器读取 Cookie", description = "探测视频时从浏览器读取 Cookie")
	@Pattern(regexp = "chrome|firefox|edge")
	private String cookiesFromBrowser;

	@Schema(title = "视频密码", description = "探测视频使用的视频密码")
	private String videoPassword;

}
