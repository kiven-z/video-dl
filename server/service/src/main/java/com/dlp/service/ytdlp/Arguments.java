package com.dlp.service.ytdlp;

import com.dlp.service.exception.ExecuteCommandException;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.springframework.util.StringUtils.hasText;

/**
 * 命令参数
 *
 * @author Kiven
 */
public final class Arguments {

    private static final ExecutorService STREAMS = Executors.newCachedThreadPool();

    private final List<String> values = new ArrayList<>();

    public Arguments(String executable) {
        values.add(executable);
    }

    public static String execute(List<String> command) {
        Process process;
        try {
            process = new ProcessBuilder(command).start();
        } catch (Exception exception) {
            throw new ExecuteCommandException("yt-dlp failed to start", exception);
        }

        try {
            process.getOutputStream().close();
            Future<String> output = read(process.getInputStream());
            Future<String> error = read(process.getErrorStream());
            int exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new ExecuteCommandException(error.get());
            }
            return output.get();
        } catch (ExecuteCommandException exception) {
            throw exception;
        } catch (Exception exception) {
            process.destroyForcibly();
            throw new ExecuteCommandException("yt-dlp failed to read output", exception);
        }
    }

    private static Future<String> read(InputStream stream) {
        return STREAMS.submit(() -> new String(stream.readAllBytes(), StandardCharsets.UTF_8));
    }

    public Arguments flag(String flag) {
        values.add(flag);
        return this;
    }

    public Arguments flag(boolean enabled, String flag) {
        if (enabled) {
            values.add(flag);
        }
        return this;
    }

    public Arguments option(String flag, String value) {
        if (hasText(value)) {
            values.add(flag);
            values.add(value);
        }
        return this;
    }

    public Arguments argument(String value) {
        values.add(value);
        return this;
    }

    public List<String> toList() {
        return List.copyOf(values);
    }

}