package com.dlp.service.model.health.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * 依赖检测结果
 *
 * @author Kiven
 */
@Schema(title = "依赖检测结果")
@Getter
@Setter
public class DependencyCheckVO {

	@Schema(title = "名称")
	private String name;

	@Schema(title = "路径")
	private String path;

	@Schema(title = "版本")
	private String version;

	@Schema(title = "是否可用")
	private boolean ok;

}
