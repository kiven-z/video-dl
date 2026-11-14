package com.dlp.service.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Schema(title = "Probe Request", description = "Request for probing a video")
@Getter
@Setter
public class ProbeRequest {

	@Schema(title = "URL", description = "URL of the video to probe")
	@NotBlank
	private String url;

	@Schema(title = "Extract flat", description = "Extract flat of the video to probe")
	@Pattern(regexp = "in_playlist|discard_in_playlist")
	private String extractFlat;

	@Schema(title = "Username", description = "Username of the video to probe")
	private String username;

	@Schema(title = "Password", description = "Password of the video to probe")
	private String password;

	@Schema(title = "Cookie file", description = "Cookie file of the video to probe")
	private String cookieFile;

	@Schema(title = "Cookies from browser", description = "Cookies from browser of the video to probe")
	@Pattern(regexp = "chrome|firefox|edge")
	private String cookiesFromBrowser;

	@Schema(title = "Video password", description = "Video password of the video to probe")
	private String videoPassword;

}
