package com.dlp.service.common.support.process;

import com.dlp.service.common.exception.ExecuteCommandException;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

/**
 * 外部进程执行
 *
 * @author Kiven
 */
@Component
public final class ProcessRunner {

	/**
	 * 终止进程及其所有子进程，并等待短暂时间以确保释放文件句柄。
	 * @param process 目标进程
	 */
	public static void destroyTree(Process process) {
		if (process == null) {
			return;
		}
		process.descendants().forEach(ProcessHandle::destroy);
		process.destroy();
		try {
			if (!process.waitFor(2, TimeUnit.SECONDS)) {
				process.descendants().forEach(ProcessHandle::destroyForcibly);
				process.destroyForcibly();
				process.waitFor(2, TimeUnit.SECONDS);
			}
		}
		catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
			process.descendants().forEach(ProcessHandle::destroyForcibly);
			process.destroyForcibly();
		}
	}

	/**
	 * 执行命令并等到进程结束。有行回调时，每行去掉首尾空白后交给回调，并且不缓冲标准输出。
	 * @param command 命令及参数
	 * @param timeout 墙钟超时，可以为空
	 * @param onLine 去掉首尾空白后的每一行；为空则只收集标准输出
	 * @return 标准输出；有行回调时为空字符串
	 */
	public String run(List<String> command, Duration timeout, Consumer<String> onLine) {
		return run(command, timeout, onLine, null);
	}

	/**
	 * 执行命令并等到进程结束。有行回调时，每行去掉首尾空白后交给回调，并且不缓冲标准输出。
	 * @param command 命令及参数
	 * @param timeout 墙钟超时，可以为空
	 * @param onLine 去掉首尾空白后的每一行；为空则只收集标准输出
	 * @param onStart 进程启动后的回调，可用于登记进程句柄以支持主动取消
	 * @return 标准输出；有行回调时为空字符串
	 */
	public String run(List<String> command, Duration timeout, Consumer<String> onLine, Consumer<Process> onStart) {
		Process process;
		try {
			process = new ProcessBuilder(command).start();
			process.getOutputStream().close();
		}
		catch (IOException exception) {
			throw new ExecuteCommandException("command failed to start", exception);
		}
		if (onStart != null) {
			onStart.accept(process);
		}

		AtomicBoolean timedOut = new AtomicBoolean();
		Thread limit = null;
		if (timeout != null) {
			limit = Thread.ofVirtual().start(() -> {
				try {
					if (!process.waitFor(timeout.toMillis(), TimeUnit.MILLISECONDS)) {
						timedOut.set(true);
						process.destroyForcibly();
					}
				}
				catch (InterruptedException exception) {
					Thread.currentThread().interrupt();
				}
			});
		}

		StringBuilder error = new StringBuilder();
		Thread stderr = Thread.ofVirtual().start(() -> {
			try (var reader = process.errorReader(StandardCharsets.UTF_8)) {
				for (String line; (line = reader.readLine()) != null;) {
					error.append(line).append('\n');
				}
			}
			catch (IOException exception) {
				// 超时杀掉进程时，标准错误流会一起关闭
			}
		});

		try (var reader = process.inputReader(StandardCharsets.UTF_8)) {
			StringBuilder output = new StringBuilder();
			for (String line; (line = reader.readLine()) != null;) {
				if (onLine == null) {
					output.append(line).append('\n');
					continue;
				}
				String text = line.strip();
				if (!StringUtils.hasText(text)) {
					continue;
				}
				onLine.accept(text);
			}
			int code = process.waitFor();
			stderr.join();
			String detail = error.toString().strip();
			if (timedOut.get()) {
				throw new ExecuteCommandException(
						detail.isEmpty() ? "command timed out" : "command timed out: " + detail);
			}
			if (code != 0) {
				throw new ExecuteCommandException(detail.isEmpty() ? "command exited with code " + code
						: "command exited with code " + code + ": " + detail);
			}
			return output.toString();
		}
		catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
			throw new ExecuteCommandException("command interrupted", exception);
		}
		catch (IOException exception) {
			throw new ExecuteCommandException(timedOut.get() ? "command timed out" : "command failed to read output",
					exception);
		}
		finally {
			if (limit != null) {
				limit.interrupt();
			}
			if (process.isAlive()) {
				destroyTree(process);
			}
		}
	}

}
