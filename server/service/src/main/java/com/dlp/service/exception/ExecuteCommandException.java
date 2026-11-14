package com.dlp.service.exception;

/**
 * Exception thrown when a command fails to execute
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