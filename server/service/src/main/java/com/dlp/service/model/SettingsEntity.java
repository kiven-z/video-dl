package com.dlp.service.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Schema(title = "Settings", description = "Download settings")
@Getter
@Setter
public class SettingsEntity {

	@Schema(title = "Save directory", description = "Directory for finished files")
	@NotBlank
	private String saveDir;

	@Schema(title = "Format", description = "yt-dlp format selector")
	@NotBlank
	private String format;

	@Schema(title = "Merge output format", description = "Container after merging audio and video")
	@Pattern(regexp = "mp4|mkv|webm")
	@NotBlank
	private String mergeOutputFormat;

	@Schema(title = "Audio codec", description = "Transcode target. Empty means no transcode")
	@NotNull
	@Pattern(regexp = "^$|m4a|mp3|opus|flac")
	private String audioCodec;

	@Schema(title = "Include auto subtitles", description = "Ignored when subtitleLangs is empty")
	@NotNull
	private Boolean includeAutoSubtitles;

	@Schema(title = "Embed subtitles")
	@NotNull
	private Boolean embedSubtitles;

	@Schema(title = "Embed thumbnail")
	@NotNull
	private Boolean embedThumbnail;

	@Schema(title = "Subtitle languages", description = "Comma-separated. Empty means no subtitles")
	@NotNull
	private String subtitleLangs;

	@Schema(title = "Rate limit", description = "KiB/s. 0 means unlimited")
	@Min(0)
	@NotNull
	private Integer rateLimitKbps;

	@Schema(title = "Cookie file", description = "Netscape cookies.txt. Empty means unused")
	@NotNull
	private String cookieFile;

	@Schema(title = "Cookies from browser", description = "Empty means unused")
	@NotNull
	@Pattern(regexp = "^$|chrome|firefox|edge")
	private String cookiesFromBrowser;

	@Schema(title = "Username", description = "Empty means no login")
	@NotNull
	private String username;

	@Schema(title = "Password", description = "Empty means no login")
	@NotNull
	private String password;

	@Schema(title = "Video password", description = "Empty means no video password")
	@NotNull
	private String videoPassword;

	@Schema(title = "Temp directory", description = "Empty means the yt-dlp default location")
	@NotNull
	private String tempDir;

	@Schema(title = "Output template", description = "Must contain %(ext)s")
	@Pattern(regexp = ".*%\\(ext\\)s.*")
	@NotBlank
	private String outputTemplate;

	@Schema(title = "Archive file", description = "Empty means do not record downloaded items")
	@NotNull
	private String archiveFile;

	@Schema(title = "Concurrent tasks")
	@Min(1)
	@NotNull
	private Integer concurrentTasks;

	@Schema(title = "Concurrent fragments")
	@Min(1)
	@NotNull
	private Integer concurrentFragments;

	@Schema(title = "FFmpeg path", description = "Empty means look up on PATH")
	@NotNull
	private String ffmpegPath;

	@Schema(title = "Deno path", description = "Empty means look up on PATH")
	@NotNull
	private String denoPath;

	@Schema(title = "Node path", description = "Empty means look up on PATH")
	@NotNull
	private String nodePath;

	@Schema(title = "Bun path", description = "Empty means look up on PATH")
	@NotNull
	private String bunPath;

	@Schema(title = "QuickJS path", description = "Empty means look up on PATH")
	@NotNull
	private String quickjsPath;

	@Schema(title = "Proxy", description = "Empty means no proxy")
	@NotNull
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
