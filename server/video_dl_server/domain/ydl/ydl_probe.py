from typing import Any, Literal

from pydantic import Field

from video_dl_server.domain.api.response import ApiModel
from video_dl_server.lib.dict_utils import drop_empty


class YdlProbe(ApiModel):
    """探测视频信息的请求模型 + yt-dlp 选项构造器"""

    url: str = Field(min_length=1)
    extract_flat: Literal["in_playlist", "discard_in_playlist"] | None = None
    username: str | None = None
    password: str | None = None
    cookie_file: str | None = None
    cookies_from_browser: Literal["chrome", "firefox", "edge"] | None = None
    video_password: str | None = None

    def to_ydl_opts(self) -> dict[str, Any]:
        """转换为 yt-dlp 选项"""
        data = self.model_dump(exclude_none=True)
        browser = data.get("cookies_from_browser")

        return drop_empty(
            {
                "quiet": True,
                "extract_flat": data.get("extract_flat"),
                "username": data.get("username"),
                "password": data.get("password"),
                "cookiefile": data.get("cookie_file"),
                "videopassword": data.get("video_password"),
                "cookiesfrombrowser": (browser,) if browser else None,
            }
        )
