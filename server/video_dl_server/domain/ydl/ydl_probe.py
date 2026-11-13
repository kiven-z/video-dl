from typing import Any, Literal

from pydantic import Field

from video_dl_server.domain.api.response import ApiModel
from video_dl_server.domain.settings import Settings
from video_dl_server.domain.ydl.ydl_common import apply_js_runtimes
from video_dl_server.lib.dict_utils import drop_empty


class YdlProbe(ApiModel):
    """探测视频信息的请求模型 + yt-dlp 选项构造器"""

    url: str = Field(min_length=1)
    extract_flat: Literal["in_playlist", "discard_in_playlist"] | None = None
    username: str | None = None
    password: str | None = None
    cookie_file: str | None = None
    cookies_from_browser: Literal["", "chrome", "firefox", "edge"] | None = None
    video_password: str | None = None

    def to_ydl_opts(self, settings: Settings) -> dict[str, Any]:
        """转换为 yt-dlp 选项"""
        data = self.model_dump(exclude_none=True)
        browser = data.get("cookies_from_browser")

        # 构建认证选项
        auth_opts = {
            "username": data.get("username"),
            "password": data.get("password"),
            "cookiefile": data.get("cookie_file"),
            "videopassword": data.get("video_password"),
            "cookiesfrombrowser": (browser,) if browser else None,
        }

        tool_opts = {
            "ffmpeg_location": settings.ffmpeg_path or None,
            "proxy": settings.proxy or None,
        }

        opts = drop_empty(
            {
                "quiet": True,
                "extract_flat": data.get("extract_flat"),
                **auth_opts,
                **tool_opts,
            }
        )

        return apply_js_runtimes(
            opts,
            settings,
        )
