package com.dlp.service.common.exception;

import com.dlp.service.common.model.enums.CommonWebErrorCodes;
import com.dlp.service.common.model.response.ApiResponse;
import jakarta.servlet.ServletException;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.jetbrains.annotations.NotNull;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.util.StringUtils;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.async.AsyncRequestNotUsableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.sqlite.SQLiteErrorCode;
import org.sqlite.SQLiteException;

import java.util.Comparator;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * 全局异常处理 按异常类型精确匹配，统一构建响应，异常细节仅写入日志
 *
 * @author Kiven
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

	/**
	 * 参数类型不匹配时的统一英文提示
	 */
	private static final String INVALID_VALUE_FORMAT = "invalid value format";

	/**
	 * 处理模型绑定与 @Valid 校验异常（含 GET 查询对象、请求体）
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(BindException.class)
	public ResponseEntity<@NotNull ApiResponse<Object>> handleBindException(BindException exception) {
		// Spring 绑定阶段类型转换失败时的错误码
		String typeMismatch = "typeMismatch";

		String collect = exception.getBindingResult()
			.getFieldErrors()
			.stream()
			.sorted(Comparator.comparing(FieldError::getField))
			.map(fieldError -> {
				String message;
				if (typeMismatch.equals(fieldError.getCode())) {
					message = INVALID_VALUE_FORMAT;
				}
				else if (fieldError.getDefaultMessage() != null) {
					message = fieldError.getDefaultMessage();
				}
				else {
					message = "invalid";
				}
				return fieldError.getField() + ": " + message;
			})
			.collect(Collectors.joining(", "));

		log.warn("Validation error: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_REQUEST, 400, CommonWebErrorCodes.VALIDATION_FAILED,
				"Validation failed: " + collect);
	}

	/**
	 * 处理单个请求参数类型不匹配（如 @RequestParam Long id）
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ApiResponse<Object>> handleMethodArgumentTypeMismatch(
			MethodArgumentTypeMismatchException exception) {
		log.warn("Validation error: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_REQUEST, 400, CommonWebErrorCodes.VALIDATION_FAILED,
				"Validation failed: " + exception.getName() + ": " + INVALID_VALUE_FORMAT);
	}

	/**
	 * 处理请求参数绑定异常（如必填 @RequestParam 缺失）
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler({ ServletRequestBindingException.class, })
	public ResponseEntity<ApiResponse<Object>> handleServletRequestBinding(ServletRequestBindingException exception) {
		String details;
		if (exception instanceof MissingServletRequestParameterException missingParam) {
			details = missingParam.getParameterName() + ": required";
		}
		else {
			details = Objects.requireNonNullElse(exception.getMessage(), "request parameter binding failed");
		}
		log.warn("Validation error: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_REQUEST, 400, CommonWebErrorCodes.VALIDATION_FAILED,
				"Validation failed: " + details);
	}

	/**
	 * 处理约束验证异常
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<ApiResponse<Object>> handleConstraintViolation(ConstraintViolationException exception) {
		String details = exception.getConstraintViolations()
			.stream()
			.map(v -> v.getPropertyPath() + ": " + v.getMessage())
			.collect(Collectors.joining(", "));

		log.warn("Validation error: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_REQUEST, 400, CommonWebErrorCodes.VALIDATION_FAILED,
				"Validation failed: " + details);
	}

	/**
	 * 处理HTTP消息不可读异常
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ApiResponse<Object>> handleHttpMessageNotReadable(HttpMessageNotReadableException exception) {
		// 具体解析失败原因仅写日志，对外统一提示
		log.warn("Unreadable HTTP message: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_REQUEST, 400, CommonWebErrorCodes.UNREADABLE_BODY,
				"Request body is not readable JSON.");
	}

	/**
	 * 处理Spring DataAccessException异常（MyBatis-Plus 已将持久化异常统一翻译为该类型）
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(DataAccessException.class)
	public ResponseEntity<ApiResponse<Object>> handleDataAccess(DataAccessException exception) {
		// xerial 驱动不提供 SQLState，Spring 无法翻译约束冲突，统一按底层驱动错误码识别唯一约束冲突
		if (exception.getMostSpecificCause() instanceof SQLiteException sqlite
				&& sqlite.getResultCode() == SQLiteErrorCode.SQLITE_CONSTRAINT_UNIQUE) {
			log.warn("Unique constraint violation: {}", exception.getMessage(), exception);
			return respond(HttpStatus.CONFLICT, 409, CommonWebErrorCodes.DUPLICATE_ENTRY, "Record already exists.");
		}
		// 其余一律通用提示，细节仅写日志
		log.error("Database error: {}", exception.getMessage(), exception);
		return respond(HttpStatus.INTERNAL_SERVER_ERROR, 500, CommonWebErrorCodes.DATABASE_UNAVAILABLE,
				"Database operation failed.");
	}

	/**
	 * 处理命令执行失败异常
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler(ExecuteCommandException.class)
	public ResponseEntity<@NotNull ApiResponse<Object>> handleExecuteCommand(ExecuteCommandException exception) {
		log.error("yt-dlp command failed: {}", exception.getMessage(), exception);
		return respond(HttpStatus.BAD_GATEWAY, 502, CommonWebErrorCodes.UPSTREAM_UNAVAILABLE, exception.getMessage());
	}

	/**
	 * 处理异步请求客户端断开异常（如 SSE 连接关闭）
	 * @param exception 异常
	 */
	@ExceptionHandler(AsyncRequestNotUsableException.class)
	public void handleAsyncRequestNotUsable(AsyncRequestNotUsableException exception) {
		log.debug("Async request client disconnected: {}", exception.getMessage());
	}

	/**
	 * 兜底处理未匹配的 Servlet / 未预期异常（仅在更具体类型无匹配时生效）
	 * @param exception 异常
	 * @return 响应实体
	 */
	@ExceptionHandler({ ServletException.class, Exception.class })
	public ResponseEntity<@NotNull ApiResponse<Object>> handleAny(Exception exception) {
		// 静态资源不存在是客户端路径错误，按 404 返回
		if (exception instanceof NoResourceFoundException noResourceFoundException) {
			log.debug("Static resource not found: {}", noResourceFoundException.getResourcePath());
			return respond(HttpStatus.NOT_FOUND, 404, CommonWebErrorCodes.NOT_FOUND,
					"Static resource not found: " + noResourceFoundException.getResourcePath());
		}

		// 方法不支持异常
		if (exception instanceof HttpRequestMethodNotSupportedException methodNotSupportedException) {
			String method = methodNotSupportedException.getMethod();
			log.warn("Method not supported: {}", exception.getMessage(), exception);
			return respond(HttpStatus.METHOD_NOT_ALLOWED, 405, CommonWebErrorCodes.METHOD_NOT_ALLOWED,
					"HTTP method not allowed: " + method);
		}

		log.error("Unhandled exception: {}", exception.getMessage(), exception);
		return respond(HttpStatus.INTERNAL_SERVER_ERROR, 500, CommonWebErrorCodes.INTERNAL_ERROR,
				"Internal server error.");
	}

	/**
	 * 构建响应
	 * @param status 状态
	 * @param code 代码
	 * @param error 稳定错误标识
	 * @param message 消息
	 * @return 响应实体
	 */
	protected ResponseEntity<ApiResponse<Object>> respond(HttpStatus status, Integer code, CommonWebErrorCodes error,
			String message) {
		int finalCode = Objects.requireNonNullElse(code, status.value());
		String finalMessage = StringUtils.hasText(message) ? message : status.getReasonPhrase();
		return ResponseEntity.status(status).body(ApiResponse.error(finalCode, error.getCode(), finalMessage));
	}

}
