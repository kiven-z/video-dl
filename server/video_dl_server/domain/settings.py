from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator

from video_dl_server.domain.api.response import ApiModel


class Settings(ApiModel):
    # ---------- 单次下载可覆盖字段 ----------
    # 成品保存目录。
    save_dir: str = Field(min_length=1)
    # 格式选择器，例如 bv*+ba/b。
    format: str = Field(default="bv*+ba/b", min_length=1)
    # 音视频合并后的容器。
    merge_output_format: Literal["mp4", "mkv", "webm"] = "mp4"
    # 音频转码目标。空字符串表示不转码。
    audio_codec: Literal["", "m4a", "mp3", "opus", "flac"] = ""
    # 同时下载自动生成的字幕。subtitle_langs 为空时无效。
    include_auto_subtitles: bool = False
    # 把字幕封进视频，不另存字幕文件。
    embed_subtitles: bool = True
    # 把封面封进视频文件。
    embed_thumbnail: bool = True
    # 字幕语言，逗号分隔，例如 zh.*,en.*。空字符串表示不下载字幕。
    subtitle_langs: str = "zh.*,en.*"
    # 限速，单位 KiB/s。0 表示不限速。
    rate_limit_kbps: int = Field(default=0, ge=0)
    # Netscape cookies.txt 路径。空字符串表示不使用 Cookie 文件。
    cookie_file: str = ""
    # 从指定浏览器读取 Cookie。空字符串表示不读取。
    cookies_from_browser: Literal["", "chrome", "firefox", "edge"] = ""
    # 站点登录用户名。空字符串表示不登录。
    username: str = ""
    # 站点登录密码。空字符串表示不登录。
    password: str = ""
    # 单个视频的访问密码。空字符串表示没有视频密码。
    video_password: str = ""

    # ---------- 全部站点共用字段 ----------
    # 下载过程中的临时目录。空字符串使用 yt-dlp 默认位置。
    temp_dir: str = ""
    # 文件名模板，必须包含 %(ext)s。标题按字节截断，给格式号和 .part 留出空间。
    output_template: str = Field(
        default="%(playlist_index)02d %(title).80B [%(id)s].%(ext)s",
        min_length=1,
    )
    # 已下载记录文件。空字符串表示不记录。
    archive_file: str = ""
    # 同时进行的下载任务数，至少为 1。每个任务都会再请求一次页面元数据。
    concurrent_tasks: int = Field(default=1, ge=1)
    # 单个任务同时拉取的分片数，至少为 1。用于 m3u8 / mpd。
    concurrent_fragments: int = Field(default=4, ge=1)
    # ffmpeg 可执行文件路径。空字符串表示从 PATH 查找。
    ffmpeg_path: str = ""
    # JavaScript 运行时可执行文件。空字符串表示启用该运行时，并从 PATH 查找。
    deno_path: str = ""
    node_path: str = ""
    bun_path: str = ""
    quickjs_path: str = ""
    # 代理地址，例如 http://127.0.0.1:7890。空字符串表示不使用代理。
    proxy: str = ""

    @field_validator("output_template")
    @classmethod
    def _require_ext(cls, value: str) -> str:
        if "%(ext)s" not in value:
            raise ValueError("文件名模板必须包含 %(ext)s")
        return value

    @classmethod
    def defaults(cls, download_dir: Path) -> "Settings":
        """用启动配置的下载目录构造默认设置，其余字段取类默认值。"""
        return cls(save_dir=str(download_dir))


class FfmpegDetection(ApiModel):
    # 实际找到的 ffmpeg 可执行文件路径。
    path: str
    # ffmpeg -version 解析出的版本号。
    version: str
