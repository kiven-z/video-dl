from typing import Any, Literal

from video_dl_server.domain.api.response import ApiModel


class ProbeRequest(ApiModel):
    url: str

    extract_flat: Literal["in_playlist", "discard_in_playlist"] | None = None

    username: str | None = None
    password: str | None = None
    cookie_file: str | None = None
    cookies_from_browser: str | None = None
    video_password: str | None = None


class DownloadRequest(ApiModel):
    urls: list[str]
    ydl_opts: dict[str, Any] | None = None
