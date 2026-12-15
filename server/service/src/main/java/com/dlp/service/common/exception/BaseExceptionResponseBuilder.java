package com.dlp.service.common.exception;

import com.dlp.service.common.model.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;

import java.util.Objects;

/**
 * 异常响应构建器基类 用于构建异常响应
 *
 * @author Kiven
 */
@Slf4j
public abstract class BaseExceptionResponseBuilder {

	/**
	 * 构建响应
	 * @param status 状态
	 * @param code 代码
	 * @param error 稳定错误标识
	 * @param message 消息
	 * @return 响应实体
	 */
	protected ResponseEntity<ApiResponse<Object>> respond(HttpStatus status, Integer code, String error,
			String message) {
		int finalCode = Objects.requireNonNullElse(code, status.value());
		String finalMessage = StringUtils.hasText(message) ? message : status.getReasonPhrase();
		return ResponseEntity.status(status).body(ApiResponse.error(finalCode, error, finalMessage));
	}

	/**
	 * 构建警告响应
	 * @param status 状态
	 * @param code 代码
	 * @param error 稳定错误标识
	 * @param message 消息
	 * @param exception 异常
	 * @param logMessage 日志消息
	 * @return 响应实体
	 */
	protected ResponseEntity<ApiResponse<Object>> warn(HttpStatus status, Integer code, String error, String message,
			Throwable exception, String logMessage) {
		log.warn("{}: {}", logMessage, exception.getMessage(), exception);
		return respond(status, code, error, message);
	}

	/**
	 * 构建错误响应
	 * @param status 状态
	 * @param code 代码
	 * @param error 稳定错误标识
	 * @param message 消息
	 * @param exception 异常
	 * @param logMessage 日志消息
	 * @return 响应实体
	 */
	protected ResponseEntity<ApiResponse<Object>> error(HttpStatus status, Integer code, String error, String message,
			Throwable exception, String logMessage) {
		log.error("{}: {}", logMessage, exception.getMessage(), exception);
		return respond(status, code, error, message);
	}

}
