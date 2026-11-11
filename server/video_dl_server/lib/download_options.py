from typing import Literal

from video_dl_server.domain.api.response import ApiModel


class DownloadOverride(ApiModel):
    """单次下载的覆盖项，只传想改的字段。"""

    save_dir: str | None = None
    format: str | None = None
    merge_output_format: Literal["mp4", "mkv", "webm"] | None = None
    audio_codec: Literal["none", "m4a", "mp3", "opus", "flac"] | None = None
    include_auto_subtitles: bool | None = None
    embed_subtitles: bool | None = None
    embed_thumbnail: bool | None = None
    playlist_items: str | None = None
    subtitle_langs: str | None = None
    rate_limit_kbps: int | None = None
    cookie_file: str | None = None
    cookies_from_browser: Literal["none", "chrome", "firefox", "edge"] | None = None
    username: str | None = None
    password: str | None = None
    video_password: str | None = None
