package com.dlp.service.common.exception.handler;

import com.dlp.service.common.exception.BaseExceptionResponseBuilder;
import com.dlp.service.common.exception.CommonWebErrorCodes;
import com.dlp.service.common.exception.ExecuteCommandException;
import com.dlp.service.common.model.response.ApiResponse;
import org.jetbrains.annotations.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 处理命令执行失败异常
 *
 * @author Kiven
 */
@RestControllerAdvice
public class ExecuteCommandExceptionHandler extends BaseExceptionResponseBuilder {

	@ExceptionHandler(ExecuteCommandException.class)
	public ResponseEntity<@NotNull ApiResponse<Object>> handle(ExecuteCommandException exception) {
		return error(HttpStatus.BAD_GATEWAY, 502, CommonWebErrorCodes.UPSTREAM_UNAVAILABLE, exception.getMessage(),
				exception, "yt-dlp command failed");
	}

}