package com.auth.service.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 进程路径的默认值和覆盖
 *
 * @author Bunny
 */
@DisplayName("进程路径")
class VideoDlLocationsTest {

    @Test
    @DisplayName("留空时，数据库、设置、下载目录和临时目录都放在数据目录下")
    void usesDataDirForEmptyLocations() {
        VideoDlProperties properties = new VideoDlProperties();
        properties.setDataDir("./data");

        VideoDlLocations locations = VideoDlLocations.resolve(properties);

        assertThat(locations.dataDir()).isAbsolute();
        assertThat(locations.dataDir().getFileName()).isEqualTo(Path.of("data"));
        assertThat(locations.database()).isEqualTo(locations.dataDir().resolve("video-dl.sqlite"));
        assertThat(locations.settings()).isEqualTo(locations.dataDir().resolve("settings.json"));
        assertThat(locations.downloadDir()).isEqualTo(locations.dataDir().resolve("downloads"));
        assertThat(locations.tempDir()).isEqualTo(locations.dataDir().resolve("tmp"));
        assertThat(locations.ytDlp()).isEqualTo("yt-dlp");
    }

    @Test
    @DisplayName("环境变量给出的路径按原样解析成绝对路径")
    void usesExplicitLocations() {
        VideoDlProperties properties = new VideoDlProperties();
        properties.setDataDir("/var/lib/video-dl");
        properties.setDatabase("/var/lib/video-dl/app.sqlite");
        properties.setSettings("/etc/video-dl/settings.json");
        properties.setDownloadDir("/downloads");
        properties.setTempDir("/tmp/video-dl");
        properties.setYtDlp("/usr/local/bin/yt-dlp");

        VideoDlLocations locations = VideoDlLocations.resolve(properties);

        assertThat(locations.dataDir()).isEqualTo(Path.of("/var/lib/video-dl"));
        assertThat(locations.database()).isEqualTo(Path.of("/var/lib/video-dl/app.sqlite"));
        assertThat(locations.settings()).isEqualTo(Path.of("/etc/video-dl/settings.json"));
        assertThat(locations.downloadDir()).isEqualTo(Path.of("/downloads"));
        assertThat(locations.tempDir()).isEqualTo(Path.of("/tmp/video-dl"));
        assertThat(locations.ytDlp()).isEqualTo("/usr/local/bin/yt-dlp");
    }

}
