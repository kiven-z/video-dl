from typing import Literal

from pydantic import Field, field_validator

from video_dl_server.domain.api.response import ApiModel


class ProbeRequest(ApiModel):
    url: str = Field(min_length=1)
    extract_flat: Literal["in_playlist", "discard_in_playlist"] | None = None
    username: str | None = None
    password: str | None = None
    cookie_file: str | None = None
    cookies_from_browser: Literal["chrome", "firefox", "edge"] | None = None
    video_password: str | None = None


class DownloadOverrides(ApiModel):
    """单次下载的覆盖项，只传要改的字段。字段与 Settings 里可覆盖的那一段对齐。"""

    save_dir: str | None = None
    format: str | None = None
    merge_output_format: Literal["mp4", "mkv", "webm"] | None = None
    audio_codec: Literal["none", "m4a", "mp3", "opus", "flac"] | None = None
    include_auto_subtitles: bool | None = None
    embed_subtitles: bool | None = None
    embed_thumbnail: bool | None = None
    subtitle_langs: str | None = None
    rate_limit_kbps: int | None = Field(default=None, ge=0)
    cookie_file: str | None = None
    cookies_from_browser: Literal["none", "chrome", "firefox", "edge"] | None = None
    username: str | None = None
    password: str | None = None
    video_password: str | None = None


class DownloadRequest(ApiModel):
    urls: list[str] = Field(min_length=1)
    overrides: DownloadOverrides = DownloadOverrides()

    @field_validator("urls")
    @classmethod
    def _require_urls(cls, value: list[str]) -> list[str]:
        urls = [url.strip() for url in value if url.strip()]
        if not urls:
            raise ValueError("urls 不能为空")
        return urls
