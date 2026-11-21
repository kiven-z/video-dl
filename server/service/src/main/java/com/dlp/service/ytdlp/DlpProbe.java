package com.dlp.service.ytdlp;

import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.probe.ProbeRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

import static org.springframework.util.StringUtils.hasText;

/**
 * 探测命令
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Component
public class DlpProbe {

    private final VideoDlProperties properties;

    public List<String> arguments(ProbeRequest request) {
        Arguments command = new Arguments(properties.getYtDlp()).flag("-J")
                .flag("--no-warnings")
                .option("--cookies", request.getCookieFile())
                .option("--cookies-from-browser", request.getCookiesFromBrowser())
                .option("--video-password", request.getVideoPassword());

        if ("in_playlist".equals(request.getExtractFlat())) {
            command.flag("--flat-playlist");
        }
        if (hasText(request.getUsername()) && hasText(request.getPassword())) {
            command.option("-u", request.getUsername()).option("-p", request.getPassword());
        }

        return command.flag("--").argument(request.getUrl()).toList();
    }

}