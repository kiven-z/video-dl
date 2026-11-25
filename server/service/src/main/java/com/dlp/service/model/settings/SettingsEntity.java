package com.dlp.service.model.settings;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * 下载设置
 *
 * @author Kiven
 */
@Schema(title = "设置", description = "下载设置")
@Getter
@Setter
public class SettingsEntity {

	@Schema(title = "保存目录", description = "完成后文件的保存目录")
	private String saveDir;

	@Schema(title = "格式", description = "yt-dlp 格式选择器")
	private String format;

	@Schema(title = "合并输出格式", description = "音视频合并后的容器格式")
	private String mergeOutputFormat;

	@Schema(title = "音频编码", description = "转码目标，空表示不转码")
	private String audioCodec;

	@Schema(title = "包含自动字幕", description = "subtitleLangs 为空时忽略")
	private Boolean includeAutoSubtitles;

	@Schema(title = "嵌入字幕")
	private Boolean embedSubtitles;

	@Schema(title = "嵌入封面")
	private Boolean embedThumbnail;

	@Schema(title = "字幕语言", description = "逗号分隔，空表示不下载字幕")
	private String subtitleLangs;

	@Schema(title = "限速", description = "单位 KiB/s，0 表示不限速")
	private Integer rateLimitKbps;

	@Schema(title = "Cookie 文件", description = "Netscape cookies.txt，空表示不使用")
	private String cookieFile;

	@Schema(title = "从浏览器读取 Cookie", description = "空表示不使用")
	private String cookiesFromBrowser;

	@Schema(title = "用户名", description = "空表示不登录")
	private String username;

	@Schema(title = "密码", description = "空表示不登录")
	private String password;

	@Schema(title = "视频密码", description = "空表示不使用视频密码")
	private String videoPassword;

	@Schema(title = "临时目录", description = "空表示使用 yt-dlp 默认位置")
	private String tempDir;

	@Schema(title = "输出模板", description = "必须包含 %(ext)s")
	private String outputTemplate;

	@Schema(title = "归档文件", description = "空表示不记录已下载项")
	private String archiveFile;

	@Schema(title = "并发任务数")
	private Integer concurrentTasks;

	@Schema(title = "并发分片数")
	private Integer concurrentFragments;

	@Schema(title = "FFmpeg 路径", description = "ffmpeg 可执行文件路径")
	private String ffmpegPath;

	@Schema(title = "Deno 路径", description = "空表示在 PATH 中查找")
	private String denoPath;

	@Schema(title = "Node 路径", description = "空表示在 PATH 中查找")
	private String nodePath;

	@Schema(title = "Bun 路径", description = "空表示在 PATH 中查找")
	private String bunPath;

	@Schema(title = "QuickJS 路径", description = "空表示在 PATH 中查找")
	private String quickjsPath;

	@Schema(title = "代理", description = "空表示不使用代理")
	private String proxy;

	public static SettingsEntity defaults(String saveDir) {
		SettingsEntity settings = new SettingsEntity();
		settings.setSaveDir(saveDir);
		settings.setFormat("bv*+ba/b");
		settings.setMergeOutputFormat("mp4");
		settings.setAudioCodec("");
		settings.setIncludeAutoSubtitles(false);
		settings.setEmbedSubtitles(true);
		settings.setEmbedThumbnail(true);
		settings.setSubtitleLangs("zh.*,en.*");
		settings.setRateLimitKbps(0);
		settings.setCookieFile("");
		settings.setCookiesFromBrowser("");
		settings.setUsername("");
		settings.setPassword("");
		settings.setVideoPassword("");
		settings.setTempDir("");
		settings.setOutputTemplate("%(playlist_index)02d %(title).80B [%(id)s].%(ext)s");
		settings.setArchiveFile("");
		settings.setConcurrentTasks(1);
		settings.setConcurrentFragments(4);
		settings.setFfmpegPath("");
		settings.setDenoPath("");
		settings.setNodePath("");
		settings.setBunPath("");
		settings.setQuickjsPath("");
		settings.setProxy("");
		return settings;
	}

}
