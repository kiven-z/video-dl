package com.dlp.service.model.download.dlp;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

/**
 * yt-dlp 下载进度数据
 *
 * @author Kiven
 */
@Getter
@Setter
public class DlpFileEvent {

	private String status;

	@JsonProperty("downloaded_bytes")
	private Long downloadedBytes;

	@JsonProperty("total_bytes")
	private Long totalBytes;

	private Double speed;

	private Integer eta;

	@JsonProperty("fragment_index")
	private Integer fragmentIndex;

	@JsonProperty("fragment_count")
	private Integer fragmentCount;

	private String filename;

}