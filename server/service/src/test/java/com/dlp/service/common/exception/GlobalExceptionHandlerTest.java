package com.dlp.service.common.exception;

import com.dlp.service.common.model.enums.CommonWebErrorCodes;
import com.dlp.service.common.model.response.ApiResponse;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.core.MethodParameter;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.jdbc.UncategorizedSQLException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.sqlite.SQLiteErrorCode;
import org.sqlite.SQLiteException;
import tools.jackson.core.exc.StreamReadException;

import java.lang.reflect.Method;
import java.sql.SQLException;
import java.util.Objects;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

/**
 * {@link GlobalExceptionHandler} 单元测试
 *
 * @author Kiven
 */
@DisplayName("GlobalExceptionHandler 全局异常映射")
class GlobalExceptionHandlerTest {

	private GlobalExceptionHandler handler;

	@BeforeEach
	void setUp() {
		handler = new GlobalExceptionHandler();
	}

	@Test
	@DisplayName("BindException：类型转换失败应返回 invalid value format")
	void handleBindException_typeMismatchLong_returnsInvalidValueFormatMessage() {
		BindException exception = bindExceptionWithTypeMismatch();

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleBindException(exception);

		assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
		assertNotNull(response.getBody());
		assertEquals(400, response.getBody().getCode());
		assertEquals(CommonWebErrorCodes.VALIDATION_FAILED.getCode(), response.getBody().getError());
		assertEquals("Validation failed: jobId: invalid value format", response.getBody().getMessage());
	}

	@Test
	@DisplayName("MethodArgumentNotValidException：由 BindException 统一处理")
	void handleBindException_methodArgumentNotValid_returnsInvalidValueFormatMessage() throws NoSuchMethodException {
		DummyQuery target = new DummyQuery();
		BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(target, "logJobQuery");
		bindingResult.addError(new FieldError("logJobQuery", "jobId", "xyz", false,
				new String[] { "typeMismatch.jobId", "typeMismatch.java.lang.Long", "typeMismatch" },
				new Object[] { "jobId", Long.class }, "Failed to convert"));
		Method endpoint = GlobalExceptionHandlerTest.class.getDeclaredMethod("dummyEndpoint", DummyQuery.class);
		MethodParameter parameter = new MethodParameter(endpoint, 0);
		MethodArgumentNotValidException exception = new MethodArgumentNotValidException(parameter, bindingResult);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleBindException(exception);

		assertEquals(CommonWebErrorCodes.VALIDATION_FAILED.getCode(),
				Objects.requireNonNull(response.getBody()).getError());
		assertEquals("Validation failed: jobId: invalid value format", response.getBody().getMessage());
	}

	@Test
	@DisplayName("MethodArgumentTypeMismatchException：单个参数类型错误应返回 invalid value format")
	void handleMethodArgumentTypeMismatch_longParam_returnsInvalidValueFormatMessage() {
		MethodArgumentTypeMismatchException exception = new MethodArgumentTypeMismatchException("abc", Long.class,
				"jobId", null, null);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleMethodArgumentTypeMismatch(exception);

		assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
		assertNotNull(response.getBody());
		assertEquals(CommonWebErrorCodes.VALIDATION_FAILED.getCode(), response.getBody().getError());
		assertEquals("Validation failed: jobId: invalid value format", response.getBody().getMessage());
	}

	@Test
	@DisplayName("MissingServletRequestParameterException：必填参数缺失应返回 required")
	void handleServletRequestBinding_missingRequestParam_returnsRequiredMessage() {
		MissingServletRequestParameterException exception = new MissingServletRequestParameterException("taskType",
				"String");

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleServletRequestBinding(exception);

		assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
		assertNotNull(response.getBody());
		assertEquals(400, response.getBody().getCode());
		assertEquals(CommonWebErrorCodes.VALIDATION_FAILED.getCode(), response.getBody().getError());
		assertEquals("Validation failed: taskType: required", response.getBody().getMessage());
	}

	@Test
	@DisplayName("BindException：普通校验消息应原样输出英文字段提示")
	void handleBindException_constraintMessage_preservesDefaultMessage() {
		DummyQuery target = new DummyQuery();
		BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(target, "form");
		bindingResult.addError(new FieldError("form", "name", null, false, new String[] { "NotBlank.form.name" }, null,
				"must not be blank"));
		BindException exception = new BindException(bindingResult);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleBindException(exception);

		assertEquals(CommonWebErrorCodes.VALIDATION_FAILED.getCode(),
				Objects.requireNonNull(response.getBody()).getError());
		assertEquals("Validation failed: name: must not be blank", response.getBody().getMessage());
	}

	@SuppressWarnings("unused")
	private void dummyEndpoint(DummyQuery query) {
		// 仅用于构造 MethodArgumentNotValidException 测试
	}

	private BindException bindExceptionWithTypeMismatch() {
		DummyQuery target = new DummyQuery();
		BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(target, "logJobQuery");
		bindingResult.addError(new FieldError(
				"logJobQuery", "jobId", "abc", false, new String[] { "typeMismatch.logJobQuery.jobId",
						"typeMismatch.jobId", "typeMismatch.java.lang.Long", "typeMismatch" },
				new Object[] { "jobId", Long.class }, "Failed to convert"));
		return new BindException(bindingResult);
	}

	@Test
	@DisplayName("HttpMessageNotReadable：无根因时返回通用不可读提示")
	void handleHttpMessageNotReadable_noJacksonCause_returnsGeneric() {
		HttpMessageNotReadableException exception = new HttpMessageNotReadableException(
				"Required request body is missing", null);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleHttpMessageNotReadable(exception);

		assertEquals(CommonWebErrorCodes.UNREADABLE_BODY.getCode(),
				Objects.requireNonNull(response.getBody()).getError());
		assertEquals("Request body is not readable JSON.", response.getBody().getMessage());
	}

	@Test
	@DisplayName("HttpMessageNotReadable：含 Jackson 根因时仍返回通用提示，不泄露解析细节")
	void handleHttpMessageNotReadable_jacksonCause_returnsGenericWithoutDetails() {
		HttpMessageNotReadableException exception = new HttpMessageNotReadableException("bad",
				new StreamReadException("Unexpected character"), null);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleHttpMessageNotReadable(exception);

		assertEquals("Request body is not readable JSON.", Objects.requireNonNull(response.getBody()).getMessage());
	}

	@Test
	@DisplayName("通用数据访问异常返回 DATABASE_UNAVAILABLE，不泄露异常原文")
	void handleDataAccess_generic_returnsDatabaseUnavailable() {
		DataAccessException exception = new DataAccessException("connection refused") {
		};

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleDataAccess(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(500);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.DATABASE_UNAVAILABLE.getCode());
		assertThat(response.getBody().getMessage()).isEqualTo("Database operation failed.");
		assertThat(response.getBody().getMessage()).doesNotContain("connection refused");
	}

	@Test
	@DisplayName("DuplicateKeyException 包装 SQLite 唯一约束错误码返回 DUPLICATE_ENTRY")
	void handleDataAccess_duplicateKey_returnsDuplicateEntry() {
		SQLiteException sqlException = new SQLiteException("UNIQUE constraint failed: user.username",
				SQLiteErrorCode.SQLITE_CONSTRAINT_UNIQUE);
		DuplicateKeyException exception = new DuplicateKeyException("duplicate key value", sqlException);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleDataAccess(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(409);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.DUPLICATE_ENTRY.getCode());
		assertThat(response.getBody().getMessage()).doesNotContain("duplicate key value");
	}

	@Test
	@DisplayName("无 SQLite 唯一约束错误码的约束异常返回 DATABASE_UNAVAILABLE")
	void handleDataAccess_dataIntegrityViolation_returnsDatabaseUnavailable() {
		DataIntegrityViolationException exception = new DataIntegrityViolationException("constraint failed");

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleDataAccess(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.DATABASE_UNAVAILABLE.getCode());
	}

	@Test
	@DisplayName("SQLite 唯一约束冲突（无 SQLState）按驱动错误码识别为 DUPLICATE_ENTRY")
	void handleDataAccess_sqliteUniqueConstraint_returnsDuplicateEntry() {
		// xerial 驱动不提供 SQLState，Spring 只能翻译为 UncategorizedSQLException
		SQLiteException sqlException = new SQLiteException(
				"[SQLITE_CONSTRAINT_UNIQUE] UNIQUE constraint failed: user.username",
				SQLiteErrorCode.SQLITE_CONSTRAINT_UNIQUE);
		UncategorizedSQLException exception = new UncategorizedSQLException("insert", "insert into user ...",
				sqlException);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleDataAccess(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.DUPLICATE_ENTRY.getCode());
	}

	@Test
	@DisplayName("其它 SQL 异常返回 DATABASE_UNAVAILABLE，不泄露 SQL 原文")
	void handleDataAccess_otherSql_returnsDatabaseUnavailableWithoutSqlText() {
		SQLException sqlException = new SQLException(
				"Deadlock found when trying to get lock; try restarting transaction");
		UncategorizedSQLException exception = new UncategorizedSQLException("update", "update task ...", sqlException);

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleDataAccess(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.DATABASE_UNAVAILABLE.getCode());
		assertThat(response.getBody().getMessage()).isEqualTo("Database operation failed.");
		assertThat(response.getBody().getMessage()).doesNotContain("Deadlock");
	}

	@Test
	@DisplayName("命令执行失败返回 UPSTREAM_UNAVAILABLE")
	void handleExecuteCommand_failed_returnsUpstreamUnavailable() {
		ExecuteCommandException exception = new ExecuteCommandException("yt-dlp exited with code 1");

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleExecuteCommand(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(502);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.UPSTREAM_UNAVAILABLE.getCode());
		assertThat(response.getBody().getMessage()).isEqualTo("yt-dlp exited with code 1");
	}

	@Test
	@DisplayName("未捕获异常返回 INTERNAL_ERROR，不泄露异常原文")
	void handleAny_unhandled_returnsInternalError() {
		ResponseEntity<@NotNull ApiResponse<Object>> response = handler
			.handleAny(new RuntimeException("secret stack detail"));

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(500);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.INTERNAL_ERROR.getCode());
		assertThat(response.getBody().getMessage()).isEqualTo("Internal server error.");
		assertThat(response.getBody().getMessage()).doesNotContain("secret");
	}

	@Test
	@DisplayName("静态资源不存在返回 NOT_FOUND")
	void handleAny_noResourceFound_returnsNotFound() {
		NoResourceFoundException exception = new NoResourceFoundException(HttpMethod.GET,
				"/.well-known/appspecific/com.chrome.devtools.json",
				".well-known/appspecific/com.chrome.devtools.json");

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleAny(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(404);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.NOT_FOUND.getCode());
		assertThat(response.getBody().getMessage())
			.isEqualTo("Static resource not found: .well-known/appspecific/com.chrome.devtools.json");
	}

	@Test
	@DisplayName("HTTP 方法不支持返回 METHOD_NOT_ALLOWED")
	void handleAny_methodNotSupported_returnsMethodNotAllowed() {
		HttpRequestMethodNotSupportedException exception = new HttpRequestMethodNotSupportedException("DELETE");

		ResponseEntity<@NotNull ApiResponse<Object>> response = handler.handleAny(exception);

		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.METHOD_NOT_ALLOWED);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().getCode()).isEqualTo(405);
		assertThat(response.getBody().getError()).isEqualTo(CommonWebErrorCodes.METHOD_NOT_ALLOWED.getCode());
		assertThat(response.getBody().getMessage()).contains("DELETE");
	}

	/**
	 * 测试用查询对象
	 */
	private static class DummyQuery {

	}

}
