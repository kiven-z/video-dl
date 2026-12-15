package com.dlp.service.common.support.process;

import java.util.ArrayList;
import java.util.List;

import static org.springframework.util.StringUtils.hasText;

/**
 * 进程命令参数
 *
 * @author Kiven
 */
public final class CommandBuilder {

	private final List<String> args = new ArrayList<>();

	private CommandBuilder(String executable) {
		args.add(executable);
	}

	public static CommandBuilder of(String executable) {
		return new CommandBuilder(executable);
	}

	public CommandBuilder flag(String flag) {
		args.add(flag);
		return this;
	}

	public CommandBuilder flag(boolean enabled, String flag) {
		if (enabled) {
			args.add(flag);
		}
		return this;
	}

	public CommandBuilder option(String flag, String value) {
		if (hasText(value)) {
			args.add(flag);
			args.add(value);
		}
		return this;
	}

	public List<String> build() {
		return List.copyOf(args);
	}

}
