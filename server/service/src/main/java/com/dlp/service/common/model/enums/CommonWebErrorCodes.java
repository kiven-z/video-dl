package com.dlp.service.common.model.enums;

/**
 * Web 层基础设施异常的稳定错误标识（写入 {@code ApiResponse.error}）
 *
 * @author Kiven
 */
public enum CommonWebErrorCodes {

	/**
	 * 请求参数 / 校验失败
	 */
	VALIDATION_FAILED,

	/**
	 * 请求体不可读（畸形 JSON 等）
	 */
	UNREADABLE_BODY,

	/**
	 * HTTP 方法不支持
	 */
	METHOD_NOT_ALLOWED,

	/**
	 * 静态资源不存在
	 */
	NOT_FOUND,

	/**
	 * 未捕获的服务端错误
	 */
	INTERNAL_ERROR,

	/**
	 * 数据库不可用或通用持久化失败
	 */
	DATABASE_UNAVAILABLE,

	/**
	 * 唯一约束冲突
	 */
	DUPLICATE_ENTRY,

	/**
	 * 远端服务不可用或无业务信封
	 */
	UPSTREAM_UNAVAILABLE;

	/**
	 * @return 错误标识字符串，与枚举名保持一致
	 */
	public String getCode() {
		return name();
	}

}
