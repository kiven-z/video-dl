package com.auth.service.config;

import java.nio.file.Path;

/**
 * 启动时解析好的绝对路径
 *
 * @author Bunny
 */
public record VideoDlLocations(Path dataDir, Path database, Path settings, Path downloadDir, Path tempDir,
                               String ytDlp) {

    /**
     * 把配置解析成绝对路径。留空的数据库、设置、下载目录和临时目录放在数据目录下
     *
     * @param properties 进程配置
     * @return 绝对路径
     */
    public static VideoDlLocations resolve(VideoDlProperties properties) {
        Path dataDir = Path.of(properties.getDataDir()).toAbsolutePath().normalize();
        return new VideoDlLocations(dataDir, path(properties.getDatabase(), dataDir.resolve("video-dl.sqlite")),
                path(properties.getSettings(), dataDir.resolve("settings.json")),
                path(properties.getDownloadDir(), dataDir.resolve("downloads")),
                path(properties.getTempDir(), dataDir.resolve("tmp")), properties.getYtDlp());
    }

    private static Path path(String configured, Path fallback) {
        String value = configured == null || configured.isBlank() ? fallback.toString() : configured;
        return Path.of(value).toAbsolutePath().normalize();
    }

}
