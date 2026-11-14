package com.auth.service.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.io.IOException;
import java.nio.file.Files;

/**
 * 建立数据目录、SQLite 连接，并记下设置文件和下载目录
 *
 * @author Bunny
 */
@Slf4j
@EnableConfigurationProperties(VideoDlProperties.class)
@Configuration
public class VideoDlConfiguration {

    @Bean
    VideoDlLocations videoDlLocations(VideoDlProperties properties) throws IOException {
        VideoDlLocations locations = VideoDlLocations.resolve(properties);
        Files.createDirectories(locations.dataDir());
        Files.createDirectories(locations.downloadDir());
        Files.createDirectories(locations.tempDir());
        Files.createDirectories(locations.database().getParent());
        Files.createDirectories(locations.settings().getParent());

        log.info("数据目录 {}，数据库 {}，设置 {}，下载目录 {}，临时目录 {}，yt-dlp {}", locations.dataDir(), locations.database(),
                locations.settings(), locations.downloadDir(), locations.tempDir(), locations.ytDlp());
        return locations;
    }

    @Bean
    DataSource dataSource(VideoDlLocations locations) {
        HikariConfig config = new HikariConfig();
        config.setPoolName("video-dl");
        config.setDriverClassName("org.sqlite.JDBC");
        config.setJdbcUrl("jdbc:sqlite:" + locations.database() + "?journal_mode=WAL&busy_timeout=5000");
        config.setMaximumPoolSize(1);
        return new HikariDataSource(config);
    }

}
