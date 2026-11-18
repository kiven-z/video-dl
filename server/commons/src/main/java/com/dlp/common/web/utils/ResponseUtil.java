package com.dlp.common.web.utils;

import com.dlp.common.core.model.response.Result;
import com.dlp.common.web.exception.ResponseWriteException;
import jakarta.servlet.http.HttpServletResponse;
import lombok.experimental.UtilityClass;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.cfg.DateTimeFeature;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.time.ZoneOffset;
import java.util.TimeZone;

/**
 * 响应工具类
 *
 * @author Kiven
 */
@UtilityClass
public class ResponseUtil {

	public static void out(HttpServletResponse response, Result<?> result) {
		try {
			JsonMapper mapper = JsonMapper.builder()
				.configure(DateTimeFeature.WRITE_DATES_AS_TIMESTAMPS, false)
				.defaultTimeZone(TimeZone.getTimeZone(ZoneOffset.UTC))
				.build();

			// 设置成UTF-8 否则多语言会显示不出来，多语言是UTF-8格式
			response.setContentType("application/json;charset=UTF-8");

			int status = response.getStatus();
			response.setStatus(status);

			mapper.writeValue(response.getWriter(), result);
		}
		catch (JacksonException ex) {
			Throwable cause = ex.getCause();
			if (cause instanceof IOException ioException) {
				throw new ResponseWriteException("Failed to write response.", ioException);
			}
			throw new ResponseWriteException("Failed to write response.", ex);
		}
		catch (IOException e) {
			throw new ResponseWriteException("Failed to write response.", e);
		}
	}

}
