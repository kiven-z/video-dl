package com.dlp.service.service.impl;

import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.exception.ExecuteCommandException;
import com.dlp.service.model.health.Dependency;
import com.dlp.service.model.health.DependencyCheck;
import com.dlp.service.model.settings.SettingsEntity;
import com.dlp.service.service.HealthService;
import com.dlp.service.service.SettingsService;
import com.dlp.service.ytdlp.ProcessRunner;
import com.dlp.service.ytdlp.command.CommandBuilder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.time.Duration;
import java.util.List;
import java.util.Locale;

/**
 * 健康检查服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class HealthServiceImpl implements HealthService {

	private static final Duration VERSION_TIMEOUT = Duration.ofSeconds(10);

	private final VideoDlProperties properties;

	private final SettingsService settingsService;

	private final ProcessRunner processRunner;

	/**
	 * {@inheritDoc}
	 */
	@Override
	public List<DependencyCheck> check(List<String> names) {
		SettingsEntity settings = settingsService.getSettings();

		List<Dependency> selected;
		if (CollectionUtils.isEmpty(names)) {
			selected = List.of(Dependency.values());
		}
		else {
			selected = names.stream()
				.map(name -> Dependency.valueOf(name.toUpperCase(Locale.ROOT)))
				.distinct()
				.toList();
		}

		return selected.stream().map(dependency -> {
			String configured = switch (dependency) {
				case YT_DLP -> properties.getYtDlp();
				case FFMPEG -> settings.getFfmpegPath();
				case DENO -> settings.getDenoPath();
				case NODE -> settings.getNodePath();
				case BUN -> settings.getBunPath();
			};
			String path = dependency.resolve(configured);

			DependencyCheck dependencyCheck = new DependencyCheck();
			dependencyCheck.setName(dependency.name());
			dependencyCheck.setPath(path);
			try {
				String output = processRunner
					.runOrThrow(CommandBuilder.of(path).flag(dependency.getFlag()).build(), VERSION_TIMEOUT, null)
					.stdout();
				dependencyCheck.setVersion(output.lines().findFirst().orElse(null));
				dependencyCheck.setOk(true);
				return dependencyCheck;
			}
			catch (ExecuteCommandException exception) {
				dependencyCheck.setOk(false);
				return dependencyCheck;
			}
		}).toList();
	}

}
