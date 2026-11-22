package com.dlp.service.config;

import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.service.SettingsService;
import jakarta.annotation.PreDestroy;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * 下载执行器
 *
 * @author Kiven
 */
@Component
public class DownloadExecutor {

    private final ThreadPoolExecutor executor;

    public DownloadExecutor(SettingsService settingsService) {
        int size = settingsService.getSettings().getConcurrentTasks();
        this.executor = new ThreadPoolExecutor(size, size, 0L, TimeUnit.MILLISECONDS, new LinkedBlockingQueue<>());
    }

    public void execute(Runnable task) {
        executor.execute(task);
    }

    @EventListener
    public void onSettingsSaved(SettingsSaved event) {
        resize(event.settings().getConcurrentTasks());
    }

    private void resize(int size) {
        int current = executor.getCorePoolSize();
        if (size == current) {
            return;
        }
        if (size > current) {
            executor.setMaximumPoolSize(size);
            executor.setCorePoolSize(size);
        } else {
            executor.setCorePoolSize(size);
            executor.setMaximumPoolSize(size);
        }
    }

    @PreDestroy
    public void shutdown() {
        executor.shutdown();
    }

    public record SettingsSaved(SettingsEntity settings) {
    }

}