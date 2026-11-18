package com.dlp.service.exception;

/**
 * 命令执行失败时抛出的异常
 *
 * @author Bunny
 */
public class ExecuteCommandException extends RuntimeException {

	public ExecuteCommandException(String message) {
		super(message);
	}

	public ExecuteCommandException(String message, Throwable cause) {
		super(message, cause);
	}

}