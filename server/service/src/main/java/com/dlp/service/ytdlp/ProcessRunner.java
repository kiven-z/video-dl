package com.dlp.service.ytdlp;

import com.dlp.service.exception.ExecuteCommandException;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Consumer;

/**
 * 外部进程执行
 *
 * @author Kiven
 */
@Component
public final class ProcessRunner {

	private final ExecutorService io = Executors.newVirtualThreadPerTaskExecutor();

	private static Process start(List<String> command) {
		Process process = null;
		try {
			process = new ProcessBuilder(command).start();
			process.getOutputStream().close();
			return process;
		}
		catch (IOException exception) {
			if (process != null) {
				process.destroyForcibly();
			}
			throw new ExecuteCommandException("command failed to start", exception);
		}
	}

	private static String readStdout(Process process, Consumer<String> onLine, AtomicLong deadline, Duration timeout)
			throws IOException, InterruptedException {
		boolean stream = onLine != null;
		StringBuilder stdout = stream ? null : new StringBuilder();
		try (BufferedReader reader = process.inputReader(StandardCharsets.UTF_8)) {
			String raw;
			while ((raw = reader.readLine()) != null) {
				if (Thread.currentThread().isInterrupted()) {
					throw new InterruptedException();
				}
				if (stream) {
					deadline.set(System.nanoTime() + timeout.toNanos());
					String text = raw.strip();
					if (!text.isEmpty()) {
						onLine.accept(text);
						deadline.set(System.nanoTime() + timeout.toNanos());
					}
					continue;
				}
				stdout.append(raw).append('\n');
			}
		}
		return stdout == null ? "" : stdout.toString();
	}

	private static void watch(Process process, AtomicLong deadline, AtomicBoolean timedOut) {
		try {
			while (process.isAlive()) {
				long remaining = deadline.get() - System.nanoTime();
				if (remaining <= 0) {
					if (process.isAlive()) {
						timedOut.set(true);
						process.destroyForcibly();
					}
					return;
				}
				if (process.waitFor(remaining, TimeUnit.NANOSECONDS)) {
					return;
				}
			}
		}
		catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
		}
	}

	private static String read(InputStream stream) throws IOException {
		return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
	}

	private static String withDetail(String message, String stderr) {
		if (stderr == null || stderr.isBlank()) {
			return message;
		}
		return message + ": " + stderr.strip();
	}

	/**
	 * 执行命令并等到进程结束。没有行回调时，timeout 是整次执行的上限，为空则没有上限，标准输出原样返回。有行回调时，timeout
	 * 是空闲上限：连续这么久没有新的标准输出就结束进程，并且不缓冲标准输出。
	 * @param command 命令及参数
	 * @param timeout 墙钟超时或空闲超时；没有行回调时可以为空
	 * @param onLine 去掉首尾空白后的每一行；为空则只收集标准输出
	 * @return 退出码、标准输出和标准错误
	 */
	public Result run(List<String> command, Duration timeout, Consumer<String> onLine) {
		if (onLine != null && timeout == null) {
			throw new IllegalArgumentException("timeout is required when reading line by line");
		}
		Process process = start(command);
		AtomicBoolean timedOut = new AtomicBoolean();
		AtomicLong deadline = new AtomicLong(timeout == null ? Long.MAX_VALUE : System.nanoTime() + timeout.toNanos());
		Future<String> stderr = io.submit(() -> read(process.getErrorStream()));
		Future<?> watchdog = timeout == null ? null : io.submit(() -> watch(process, deadline, timedOut));
		try {
			String stdout = readStdout(process, onLine, deadline, timeout);
			int exitCode = process.waitFor();
			String error = stderr.get();
			if (timedOut.get() && exitCode != 0) {
				throw new ExecuteCommandException(withDetail("command timed out", error));
			}
			return new Result(exitCode, stdout, error);
		}
		catch (RuntimeException exception) {
			process.destroyForcibly();
			throw exception;
		}
		catch (InterruptedException exception) {
			process.destroyForcibly();
			Thread.currentThread().interrupt();
			throw new ExecuteCommandException("command interrupted", exception);
		}
		catch (Exception exception) {
			process.destroyForcibly();
			throw new ExecuteCommandException("command failed to read output", exception);
		}
		finally {
			if (watchdog != null) {
				watchdog.cancel(true);
			}
			if (!stderr.isDone()) {
				stderr.cancel(true);
			}
		}
	}

	/**
	 * 执行命令，退出码非 0 时抛出，消息包含退出码和标准错误
	 */
	public Result runOrThrow(List<String> command, Duration timeout, Consumer<String> onLine) {
		Result result = run(command, timeout, onLine);
		if (result.exitCode() != 0) {
			throw new ExecuteCommandException(
					withDetail("command exited with code " + result.exitCode(), result.stderr()));
		}
		return result;
	}

	@PreDestroy
	public void shutdown() {
		io.shutdown();
	}

	/**
	 * 一次进程执行的结果。有行回调时标准输出为空字符串。
	 *
	 * @param exitCode 进程退出码
	 * @param stdout 标准输出
	 * @param stderr 标准错误
	 */
	public record Result(int exitCode, String stdout, String stderr) {
	}

}
