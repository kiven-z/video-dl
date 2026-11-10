from typing import Literal

from video_dl_server.response import ApiModel


class DownloadOptions(ApiModel):
    """下载时可以覆盖的选项，也是 Settings 的基类。"""

    # 成品保存目录。
    save_dir: str
    # 只下载当前条目，不展开播放列表。
    no_playlist: bool = True
    # 格式选择器，例如 bv*+ba/b。
    format: str
    # 音视频合并后的容器。
    merge_output_format: Literal["mp4", "mkv", "webm"]
    # 音频转码目标。none 表示不转码。
    audio_codec: Literal["none", "m4a", "mp3", "opus", "flac"]
    # 同时下载自动生成的字幕。subtitle_langs 为空时无效。
    include_auto_subtitles: bool
    # 把字幕封进视频，不另存字幕文件。
    embed_subtitles: bool
    # 把封面封进视频文件。
    embed_thumbnail: bool
    # 播放列表条目，例如 1,3,5-10。空字符串表示范围内全部。
    playlist_items: str = ""
    # 字幕语言，逗号分隔，例如 zh.*,en.*。空字符串表示不下载字幕。
    subtitle_langs: str
    # 限速，单位 KiB/s。0 表示不限速。
    rate_limit_kbps: int
    # Netscape cookies.txt 路径。空字符串表示不使用 Cookie 文件。
    cookie_file: str
    # 从指定浏览器读取 Cookie。none 表示不读取。
    cookies_from_browser: Literal["none", "chrome", "firefox", "edge"]
    # 站点登录用户名。空字符串表示不登录。
    username: str = ""
    # 站点登录密码。空字符串表示不登录。
    password: str = ""
    # 单个视频的访问密码。空字符串表示没有视频密码。
    video_password: str = ""


class DownloadOverride(ApiModel):
    """单次下载的覆盖项，只传想改的字段。"""

    save_dir: str | None = None
    no_playlist: bool | None = None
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
