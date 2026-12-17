package com.dlp.service.service.impl;

import com.dlp.service.common.exception.ExecuteCommandException;
import com.dlp.service.common.support.process.CommandBuilder;
import com.dlp.service.common.support.process.ProcessRunner;
import com.dlp.service.config.VideoDlProperties;
import com.dlp.service.model.dto.SettingsDTO;
import com.dlp.service.model.enums.health.HealthDependency;
import com.dlp.service.model.response.HealthCheckResponse;
import com.dlp.service.service.HealthService;
import com.dlp.service.service.SettingsService;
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
	public List<HealthCheckResponse> check(List<String> names) {
		SettingsDTO settings = settingsService.getSettings();

		// 为空查询全部
		List<HealthDependency> selected = List.of(HealthDependency.values());
		if (!CollectionUtils.isEmpty(names)) {
			selected = names.stream()
				.map(name -> HealthDependency.valueOf(name.toUpperCase(Locale.ROOT)))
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

			HealthCheckResponse dependencyCheck = new HealthCheckResponse();
			dependencyCheck.setName(dependency.name());
			dependencyCheck.setPath(path);

			try {
				List<String> commandBuild = CommandBuilder.of(path).flag(dependency.getFlag()).build();
				String output = processRunner.run(commandBuild, VERSION_TIMEOUT, null, null);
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
