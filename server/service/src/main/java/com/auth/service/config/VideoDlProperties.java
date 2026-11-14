package com.auth.service.config;

import lombok.Builder;
import lombok.Getter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 进程路径。空字符串表示用数据目录下的默认位置
 *
 * @author Bunny
 */
@Getter
@Builder
@ConfigurationProperties(prefix = "video-dl")
public class VideoDlProperties {

    /**
     * 数据目录。数据库、设置文件、下载目录和临时目录的默认父目录
     */
    @Builder.Default
    private String dataDir = "./data";

    /**
     * SQLite 文件。空字符串表示 {@code dataDir/video-dl.sqlite}
     */
    @Builder.Default
    private String database = "";

    /**
     * 设置文件。空字符串表示 {@code dataDir/settings.json}
     */
    @Builder.Default
    private String settings = "";

    /**
     * 成品默认保存目录。空字符串表示 {@code dataDir/downloads}。只在还没有设置文件时作为 saveDir 的初值
     */
    @Builder.Default
    private String downloadDir = "";

    /**
     * 下载过程中的临时目录。空字符串表示 {@code dataDir/tmp}
     */
    @Builder.Default
    private String tempDir = "";

    /**
     * yt-dlp 可执行文件。默认从 PATH 查找 {@code yt-dlp}
     */
    @Builder.Default
    private String ytDlp = "yt-dlp";

}