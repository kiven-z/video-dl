package com.dlp.service.support;

import com.dlp.service.converter.DownloadTaskConverter;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.response.download.DownloadTaskResponse;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 任务进度推送
 *
 * @author Kiven
 */
@Slf4j
@Component
public class TaskProgressHub {

	/**
	 * 进度冲刷间隔，合并高频进度，避免前端频繁更新
	 */
	private static final long FLUSH_INTERVAL_MILLIS = 300;

	private final Map<Long, DownloadTaskPO> latest = new ConcurrentHashMap<>();

	/**
	 * 距上次冲刷后有进度变化的任务 id
	 */
	private final Set<Long> dirty = ConcurrentHashMap.newKeySet();

	private final Map<SseEmitter, Object> emitters = new ConcurrentHashMap<>();

	private ScheduledExecutorService flusher;

	@PostConstruct
	public void start() {
		flusher = Executors.newSingleThreadScheduledExecutor(runnable -> {
			Thread thread = new Thread(runnable, "task-progress-flusher");
			thread.setDaemon(true);
			return thread;
		});
		flusher.scheduleWithFixedDelay(() -> {
			try {
				if (CollectionUtils.isEmpty(emitters)) {
					dirty.clear();
					return;
				}
				for (Long taskId : dirty) {
					dirty.remove(taskId);
					DownloadTaskPO task = latest.get(taskId);
					if (task == null) {
						continue;
					}
					DownloadTaskResponse response = DownloadTaskConverter.INSTANCE.toResponse(task);
					for (SseEmitter emitter : emitters.keySet()) {
						send(emitter, "progress", response);
					}
				}
			}
			catch (Exception exception) {
				// 周期任务抛异常会静默取消后续调度，必须兜底保证冲刷持续运行
				log.warn("进度冲刷失败", exception);
			}
		}, FLUSH_INTERVAL_MILLIS, FLUSH_INTERVAL_MILLIS, TimeUnit.MILLISECONDS);
	}

	@PreDestroy
	public void stop() {
		flusher.shutdownNow();
	}

	public void subscribe(SseEmitter emitter) {
		emitter.onCompletion(() -> emitters.remove(emitter));
		emitter.onTimeout(() -> emitters.remove(emitter));
		emitter.onError(error -> emitters.remove(emitter));
		emitters.put(emitter, new Object());
		for (DownloadTaskPO task : latest.values()) {
			send(emitter, "progress", DownloadTaskConverter.INSTANCE.toResponse(task));
		}
	}

	public void publish(DownloadTaskPO task) {
		// 只更新快照并打脏标记，不做网络发送，下载线程不会被 SSE 阻塞
		latest.put(task.getId(), task);
		dirty.add(task.getId());
	}

	public void finish(Long taskId) {
		// 终态事件立即推送，不参与节流
		latest.remove(taskId);
		dirty.remove(taskId);
		for (SseEmitter emitter : emitters.keySet()) {
			send(emitter, "done", taskId.toString());
		}
	}

	private void send(SseEmitter emitter, String name, Object data) {
		Object lock = emitters.get(emitter);
		if (lock == null) {
			return;
		}
		try {
			// SseEmitter 并发发送不安全，按连接私有锁串行化发送
			synchronized (lock) {
				emitter.send(SseEmitter.event().name(name).data(data));
			}
		}
		catch (IOException | IllegalStateException exception) {
			// 客户端已断开或异步上下文已进入错误状态，直接移除，不再调用 complete() 触发二次 dispatch
			emitters.remove(emitter);
		}
	}

}
