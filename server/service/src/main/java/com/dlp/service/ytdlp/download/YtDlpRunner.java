package com.dlp.service.ytdlp.download;

import com.dlp.service.model.download.YtDlpFileEvent;
import com.dlp.service.support.JsonSupport;
import lombok.extern.slf4j.Slf4j;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.function.Consumer;
import java.util.regex.Pattern;

/**
 * 启动 yt-dlp 进程并持续读取输出,解析出下载进度
 *
 * @author Kiven
 */
@Slf4j
public class YtDlpRunner {

	private static final Pattern NUM = Pattern.compile("\\d+");

	private static final String DLP_TOTAL = "DLP_TOTAL:";

	private static final String DLP_FILE = "DLP_FILE:";

	public static void main(String[] args) throws Exception {
		List<String> command = List.of("yt-dlp", "--newline", "--progress", "--progress-template",
				"download:%(progress)j", "--print",
				"before_dl:DLP_TOTAL:%(requested_formats.0.filesize,requested_formats.0.filesize_approx|0)s %(requested_formats.1.filesize,requested_formats.1.filesize_approx|0)s",
				"--print", "after_move:DLP_FILE:%(filepath)s", "--no-playlist", "--",
				"https://www.bilibili.com/video/BV1cLCYzWEpS/?spm_id_from=333.1391.0.0");

		HashMap<String, Long> mergeDownloadedBytes = new HashMap<>();

		YtDlpRunner runner = new YtDlpRunner();
		int code = runner.run(command, progress -> {
			String filename = progress.getFilename();
			String status = progress.getStatus();
			Long totalBytes = progress.getTotalBytes();
			Long downloadedBytes = progress.getDownloadedBytes();

			// 合并总文件字节大小
			mergeDownloadedBytes.put(filename, downloadedBytes);
			long downloaded = mergeDownloadedBytes.values().stream().mapToLong(Long::longValue).sum();

			System.out.printf("(%s):%d%%%n", status, (downloaded) * 100 / totalBytes);
		});
		System.out.println("exit: " + code);
	}

	public int run(List<String> command, Consumer<YtDlpFileEvent> onProgress) throws IOException, InterruptedException {
		ProcessBuilder builder = new ProcessBuilder(command);
		builder.redirectError(ProcessBuilder.Redirect.DISCARD);
		Process process = builder.start();

		long totalBytes = 0L;
		try (var reader = process.inputReader(StandardCharsets.UTF_8)) {
			process.getOutputStream().close();
			for (String line; (line = reader.readLine()) != null;) {

				String text = line.strip();
				if (!StringUtils.hasText(text)) {
					continue;
				}

				if (text.startsWith(DLP_TOTAL)) {
					totalBytes = NUM.matcher(text).results().mapToLong(m -> Long.parseLong(m.group())).sum();
					continue;
				}

				if (text.startsWith(DLP_FILE)) {
					continue;
				}

				YtDlpFileEvent event = JsonSupport.fromJson(text, YtDlpFileEvent.class);
				event.setTotalBytes(totalBytes);
				onProgress.accept(event);
			}
			return process.waitFor();
		}
		catch (IOException e) {
			log.error("yt-dlp non-json: {}", e.getMessage());
			return process.waitFor();
		}
		finally {
			if (process.isAlive()) {
				process.destroyForcibly();
			}
		}
	}

}
