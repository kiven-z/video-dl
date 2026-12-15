package com.dlp.service.model.po;

import com.dlp.service.common.model.po.BasePO;

import lombok.Getter;
import lombok.Setter;

/**
 * 下载设置持久化对象
 *
 * @author Kiven
 */
@Getter
@Setter
public class SettingsPO extends BasePO {

	/**
	 * 默认保存目录
	 */
	private String saveDir;

	/**
	 * 默认格式
	 */
	private String format;

	/**
	 * 默认合并输出格式
	 */
	private String mergeOutputFormat;

	/**
	 * 默认音频编码器
	 */
	private String audioCodec;

	/**
	 * 默认是否包含自动字幕
	 */
	private Boolean includeAutoSubtitles;

	/**
	 * 默认是否嵌入字幕
	 */
	private Boolean embedSubtitles;

	/**
	 * 默认是否嵌入缩略图
	 */
	private Boolean embedThumbnail;

	/**
	 * 默认字幕语言
	 */
	private String subtitleLangs;

	/**
	 * 默认下载速度限制
	 */
	private Integer rateLimitKbps;

	/**
	 * 默认Cookie文件
	 */
	private String cookieFile;

	/**
	 * 默认从浏览器获取Cookie
	 */
	private String cookiesFromBrowser;

	/**
	 * 默认用户名
	 */
	private String username;

	/**
	 * 默认密码
	 */
	private String password;

	/**
	 * 默认视频密码
	 */
	private String videoPassword;

	/**
	 * 默认临时目录
	 */
	private String tempDir;

	/**
	 * 默认输出模板
	 */
	private String outputTemplate;

	/**
	 * 默认归档文件
	 */
	private String archiveFile;

	/**
	 * 默认并发任务数
	 */
	private Integer concurrentTasks;

	/**
	 * 默认并发片段数
	 */
	private Integer concurrentFragments;

	/**
	 * 默认FFmpeg路径
	 */
	private String ffmpegPath;

	/**
	 * 默认Deno路径
	 */
	private String denoPath;

	/**
	 * 默认Node路径
	 */
	private String nodePath;

	/**
	 * 默认Bun路径
	 */
	private String bunPath;

	/**
	 * 默认QuickJS路径
	 */
	private String quickjsPath;

	/**
	 * 默认代理
	 */
	private String proxy;

	public static SettingsPO defaults(String saveDir) {
		SettingsPO settings = new SettingsPO();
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
		settings.setOutputTemplate("%(title).150B [%(id)s].%(ext)s");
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
