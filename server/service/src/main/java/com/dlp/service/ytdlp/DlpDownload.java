package com.dlp.service.ytdlp;

import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.settings.SettingsEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

import static org.springframework.util.StringUtils.hasText;

@RequiredArgsConstructor
@Component
public class DlpDownload {

    private final VideoDlProperties properties;

    private static String prefix(String name, String path) {
        return hasText(path) ? name + path : "";
    }

    private static String runtime(String name, String path) {
        return hasText(path) ? name + ":" + path : name;
    }

    public List<String> arguments(String url, SettingsEntity settings) {
        Arguments command = new Arguments(properties.getYtDlp())
                .flag("--no-playlist")
                .flag("--newline")
                .flag("--progress")
                .option("--progress-template", "download:%(progress)j")
                .option("--print", "after_move:filepath")
                .option("-f", settings.getFormat())
                .option("--merge-output-format", settings.getMergeOutputFormat())
                .option("-o", settings.getOutputTemplate())
                .option("-P", "home:" + settings.getSaveDir())
                .option("-P", prefix("temp:", settings.getTempDir()))
                .option("--download-archive", settings.getArchiveFile())
                .option("--proxy", settings.getProxy())
                .option("--ffmpeg-location", settings.getFfmpegPath())
                .option("--cookies", settings.getCookieFile())
                .option("--cookies-from-browser", settings.getCookiesFromBrowser())
                .option("--video-password", settings.getVideoPassword())
                .option("-N", String.valueOf(settings.getConcurrentFragments()));

        if (settings.getRateLimitKbps() != null && settings.getRateLimitKbps() > 0) {
            command.option("--limit-rate", settings.getRateLimitKbps() + "K");
        }
        if (hasText(settings.getAudioCodec())) {
            command.flag("-x").option("--audio-format", settings.getAudioCodec());
        }
        if (hasText(settings.getSubtitleLangs())) {
            command.flag("--write-subs").option("--sub-langs", settings.getSubtitleLangs());
            if (Boolean.TRUE.equals(settings.getIncludeAutoSubtitles())) {
                command.flag("--write-auto-subs");
            }
            if (Boolean.TRUE.equals(settings.getEmbedSubtitles())) {
                command.flag("--embed-subs");
            }
        }
        if (Boolean.TRUE.equals(settings.getEmbedThumbnail())) {
            command.flag("--embed-thumbnail");
        }
        if (hasText(settings.getUsername()) && hasText(settings.getPassword())) {
            command.option("-u", settings.getUsername()).option("-p", settings.getPassword());
        }

        command.flag("--no-js-runtimes")
                .option("--js-runtimes", runtime("deno", settings.getDenoPath()))
                .option("--js-runtimes", runtime("node", settings.getNodePath()))
                .option("--js-runtimes", runtime("quickjs", settings.getQuickjsPath()))
                .option("--js-runtimes", runtime("bun", settings.getBunPath()));

        return command.flag("--").argument(url).toList();
    }

}