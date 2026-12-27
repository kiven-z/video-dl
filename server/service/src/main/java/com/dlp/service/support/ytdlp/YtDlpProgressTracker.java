package com.dlp.service.support.ytdlp;

import com.dlp.service.common.support.JsonSupport;
import com.dlp.service.model.event.DlpFileEvent;
import lombok.Getter;

import java.util.HashMap;
import java.util.Map;
import java.util.function.LongConsumer;

/**
 * yt-dlp 标准输出解析与进度追踪器
 *
 * @author Kiven
 */
public class YtDlpProgressTracker {

	private static final String TOTAL_PREFIX = "DLP_TOTAL:";

	private static final String FILE_PREFIX = "DLP_FILE:";

	private final Map<String, Long> downloadedByFile = new HashMap<>();

	/**
	 * 获取下载完成后 DLP_FILE 捕获到的最终文件路径
	 * @return 输出文件路径，未捕获时返回 null
	 */
	@Getter
	private String outputFilePath;

	/**
	 * 解析 yt-dlp 的单行标准输出（识别 DLP_TOTAL、DLP_FILE 与 JSON 进度事件）
	 * @param line 单行输出文本
	 * @param onDownloadedBytesChanged 累计已下载字节数变化时的回调
	 */
	public void acceptLine(String line, LongConsumer onDownloadedBytesChanged) {
		if (line.startsWith(TOTAL_PREFIX)) {
			return;
		}
		if (line.startsWith(FILE_PREFIX)) {
			outputFilePath = line.substring(FILE_PREFIX.length()).strip();
			return;
		}
		DlpFileEvent event = JsonSupport.fromJson(line, DlpFileEvent.class);
		if (event.getDownloadedBytes() == null) {
			return;
		}
		downloadedByFile.put(event.getFilename(), event.getDownloadedBytes());
		long downloaded = downloadedByFile.values().stream().mapToLong(Long::longValue).sum();
		onDownloadedBytesChanged.accept(downloaded);
	}

}
