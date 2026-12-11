package com.dlp.service.ytdlp.command;

import com.dlp.service.model.download.dlp.DlpFileEvent;
import com.dlp.service.support.JsonSupport;
import com.dlp.service.ytdlp.ProcessRunner;

import java.util.HashMap;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Pattern;

/**
 * 启动 yt-dlp 并解析下载进度
 *
 * @author Kiven
 */
public class DlpProgress {

	private static final Pattern NUM = Pattern.compile("\\d+");

	private static final String DLP_TOTAL = "DLP_TOTAL:";

	private static final String DLP_FILE = "DLP_FILE:";

	public static void main(String[] args) {
		List<String> command = List.of("yt-dlp", "--newline", "--progress", "--progress-template",
				"download:%(progress)j", "--print",
				"before_dl:DLP_TOTAL:%(requested_formats.0.filesize,requested_formats.0.filesize_approx|0)s %(requested_formats.1.filesize,requested_formats.1.filesize_approx|0)s",
				"--print", "after_move:DLP_FILE:%(filepath)s", "--no-playlist", "--",
				"https://www.bilibili.com/video/BV1cLCYzWEpS/?spm_id_from=333.1391.0.0");

		HashMap<String, Long> downloadedByFile = new HashMap<>();
		AtomicLong totalBytes = new AtomicLong();
		new ProcessRunner().run(command, null, line -> {
			if (line.startsWith(DLP_TOTAL)) {
				totalBytes.set(NUM.matcher(line).results().mapToLong(match -> Long.parseLong(match.group())).sum());
				return;
			}

			if (line.startsWith(DLP_FILE)) {
				return;
			}

			DlpFileEvent event = JsonSupport.fromJson(line, DlpFileEvent.class);
			event.setTotalBytes(totalBytes.get());

			downloadedByFile.put(event.getFilename(), event.getDownloadedBytes());
			long downloaded = downloadedByFile.values().stream().mapToLong(Long::longValue).sum();

			System.out.printf("(%s):%d%%%n", event.getStatus(), downloaded * 100 / event.getTotalBytes());
		});
	}

}
