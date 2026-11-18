package com.dlp.common.web.exception;

/**
 * 响应写入异常
 *
 * @author Kiven
 */
public class ResponseWriteException extends RuntimeException {

	public ResponseWriteException(String message, Throwable cause) {
		super(message, cause);
	}

}
