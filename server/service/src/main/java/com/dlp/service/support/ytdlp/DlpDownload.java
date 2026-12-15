package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.process.CommandBuilder;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.dto.SettingsDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

import static org.springframework.util.StringUtils.hasText;

/**
 * 下载命令
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Component
public class DlpDownload {

	private final VideoDlProperties properties;

	private static String runtime(String name, String path) {
		return hasText(path) ? name + ":" + path : name;
	}

	public List<String> arguments(String url, SettingsDTO settings) {
		boolean subtitles = hasText(settings.getSubtitleLangs());
		boolean login = hasText(settings.getUsername()) && hasText(settings.getPassword());
		return CommandBuilder.of(properties.getYtDlp())
			.flag("--no-playlist")
			.flag("--newline")
			.flag("--progress")
			.option("--progress-template", "download:%(progress)j")
			.option("--print",
					"before_dl:DLP_TOTAL:%(requested_formats.0.filesize,requested_formats.0.filesize_approx|0)s %(requested_formats.1.filesize,requested_formats.1.filesize_approx|0)s")
			.option("--print", "after_move:DLP_FILE:%(filepath)s")
			.option("-f", settings.getFormat())
			.option("--merge-output-format", settings.getMergeOutputFormat())
			.option("-o", settings.getOutputTemplate())
			.option("-P", "home:" + settings.getSaveDir())
			.option("-P", hasText(settings.getTempDir()) ? "temp:" + settings.getTempDir() : "")
			.option("-N", String.valueOf(settings.getConcurrentFragments()))
			.option("--download-archive", settings.getArchiveFile())
			.option("--proxy", settings.getProxy())
			.option("--ffmpeg-location", settings.getFfmpegPath())
			.option("--cookies", settings.getCookieFile())
			.option("--cookies-from-browser", settings.getCookiesFromBrowser())
			.option("--video-password", settings.getVideoPassword())
			.option("--limit-rate", settings.getRateLimitKbps() > 0 ? settings.getRateLimitKbps() + "K" : "")
			.flag(hasText(settings.getAudioCodec()), "-x")
			.option("--audio-format", settings.getAudioCodec())
			.flag(subtitles, "--write-subs")
			.option("--sub-langs", settings.getSubtitleLangs())
			.flag(subtitles && settings.getIncludeAutoSubtitles(), "--write-auto-subs")
			.flag(subtitles && settings.getEmbedSubtitles(), "--embed-subs")
			.flag(settings.getEmbedThumbnail(), "--embed-thumbnail")
			.option("-u", login ? settings.getUsername() : "")
			.option("-p", login ? settings.getPassword() : "")
			.option("--js-runtimes", runtime("deno", settings.getDenoPath()))
			.option("--js-runtimes", runtime("node", settings.getNodePath()))
			.option("--js-runtimes", runtime("quickjs", settings.getQuickjsPath()))
			.option("--js-runtimes", runtime("bun", settings.getBunPath()))
			.flag("--")
			.flag(url)
			.build();
	}

	public List<String> metadataArguments(String url, SettingsDTO settings) {
		boolean login = hasText(settings.getUsername()) && hasText(settings.getPassword());
		return CommandBuilder.of(properties.getYtDlp())
			.flag("-J")
			.flag("--no-warnings")
			.flag("--no-playlist")
			.option("-f", settings.getFormat())
			.option("--proxy", settings.getProxy())
			.option("--ffmpeg-location", settings.getFfmpegPath())
			.option("--cookies", settings.getCookieFile())
			.option("--cookies-from-browser", settings.getCookiesFromBrowser())
			.option("--video-password", settings.getVideoPassword())
			.option("-u", login ? settings.getUsername() : "")
			.option("-p", login ? settings.getPassword() : "")
			.option("--js-runtimes", runtime("deno", settings.getDenoPath()))
			.option("--js-runtimes", runtime("node", settings.getNodePath()))
			.option("--js-runtimes", runtime("quickjs", settings.getQuickjsPath()))
			.option("--js-runtimes", runtime("bun", settings.getBunPath()))
			.flag("--")
			.flag(url)
			.build();
	}

}