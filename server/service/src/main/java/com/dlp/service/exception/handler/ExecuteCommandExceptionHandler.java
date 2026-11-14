package com.dlp.service.exception.handler;

import com.dlp.common.core.model.response.Result;
import com.dlp.common.web.exception.BaseExceptionResponseBuilder;
import com.dlp.common.web.exception.CommonWebErrorCodes;
import com.dlp.service.exception.ExecuteCommandException;
import org.jetbrains.annotations.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Handler for ExecuteCommandException
 *
 * @author Bunny
 */
@RestControllerAdvice
public class ExecuteCommandExceptionHandler extends BaseExceptionResponseBuilder {

	@ExceptionHandler(ExecuteCommandException.class)
	public ResponseEntity<@NotNull Result<Object>> handle(ExecuteCommandException exception) {
		return error(HttpStatus.BAD_GATEWAY, 502, CommonWebErrorCodes.UPSTREAM_UNAVAILABLE, exception.getMessage(),
				exception, "yt-dlp command failed");
	}

}