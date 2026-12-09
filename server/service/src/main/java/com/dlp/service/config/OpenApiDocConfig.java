package com.dlp.service.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * SpringDoc OpenAPI 文档元信息
 *
 * @author Kiven
 */
@Configuration
public class OpenApiDocConfig {

	private static final String TITLE = "yt-dlp-java";

	private static final String SUMMARY = "本地视频下载";

	private static final String DESCRIPTION = "探测地址、提交下载与管理下载任务";

	private static final String CONTACT_NAME = "yt-dlp-java";

	private static final String LICENSE_NAME = "MIT";

	private static final String LICENSE_URL = "https://www.apache.org/licenses/LICENSE-2.0";

	/**
	 * 文档元信息
	 * @return OpenAPI
	 */
	@ConditionalOnMissingBean(OpenAPI.class)
	@Bean
	public OpenAPI defaultOpenApi() {
		Info info = new Info().title(TITLE)
			.summary(SUMMARY)
			.description(DESCRIPTION)
			.contact(new Contact().name(CONTACT_NAME))
			.license(new License().name(LICENSE_NAME).url(LICENSE_URL));
		return new OpenAPI().info(info);
	}

}
