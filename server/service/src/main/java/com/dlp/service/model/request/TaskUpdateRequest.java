package com.dlp.service.model.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

/**
 * 任务修改请求
 *
 * @author Kiven
 */
@Schema(title = "任务修改请求")
@Getter
@Setter
public class TaskUpdateRequest {

	@Schema(title = "任务 ID")
	@NotNull
	private Long id;

	@Schema(title = "配置快照", description = "任务的配置快照 JSON，不传则不修改")
	private String optionsJson;

	@Schema(title = "备注", description = "不传则不修改")
	private String remark;

}
