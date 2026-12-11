package com.dlp.service.ytdlp.task;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class TaskProgressHub {

	private final Map<Long, TaskProgress> latest = new ConcurrentHashMap<>();

	private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

	public void subscribe(SseEmitter emitter) {
		emitter.onCompletion(() -> emitters.remove(emitter));
		emitter.onTimeout(() -> emitters.remove(emitter));
		emitter.onError(error -> emitters.remove(emitter));
		emitters.add(emitter);
		for (TaskProgress progress : latest.values()) {
			send(emitter, "progress", progress);
		}
	}

	public void publish(TaskProgress progress) {
		latest.put(progress.taskId(), progress);
		for (SseEmitter emitter : emitters) {
			send(emitter, "progress", progress);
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

	public record TaskProgress(Long taskId, long downloadedBytes, long totalBytes) {
	}

}
