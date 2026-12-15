package com.dlp.service.supports;

import com.dlp.service.model.po.DownloadTaskPO;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * 任务进度推送
 *
 * @author Kiven
 */
@Component
public class TaskProgressHub {

	private final Map<Long, DownloadTaskPO> latest = new ConcurrentHashMap<>();

	private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

	public void subscribe(SseEmitter emitter) {
		emitter.onCompletion(() -> emitters.remove(emitter));
		emitter.onTimeout(() -> emitters.remove(emitter));
		emitter.onError(error -> emitters.remove(emitter));
		emitters.add(emitter);
		for (DownloadTaskPO task : latest.values()) {
			send(emitter, "progress", task);
		}
	}

	public void publish(DownloadTaskPO task) {
		latest.put(task.getId(), task);
		for (SseEmitter emitter : emitters) {
			send(emitter, "progress", task);
		}
	}

	public void finish(Long taskId) {
		latest.remove(taskId);
		for (SseEmitter emitter : emitters) {
			send(emitter, "done", taskId);
		}
	}

	private void send(SseEmitter emitter, String name, Object data) {
		try {
			emitter.send(SseEmitter.event().name(name).data(data));
		}
		catch (IOException exception) {
			emitter.complete();
			emitters.remove(emitter);
		}
	}

}
