from typing import Literal

from video_dl_server.response import ApiModel


class DownloadOptions(ApiModel):
    format: str
    merge_output_format: Literal["mp4", "mkv", "webm"]
    audio_codec: Literal["none", "m4a", "mp3", "opus", "flac"]
    subtitle_langs: str
    include_auto_subtitles: bool
    embed_subtitles: bool
    embed_thumbnail: bool
    embed_metadata: bool
    embed_chapters: bool


class Settings(ApiModel):
    save_dir: str
    temp_dir: str
    output_template: str
    archive_file: str
    options: DownloadOptions
    concurrent_tasks: int
    concurrent_fragments: int
    rate_limit_kbps: int
    retries: int
    ffmpeg_path: str
    proxy: str
    cookie_file: str
    cookies_from_browser: Literal["none", "chrome", "firefox", "edge"]
    extra_args: str


class PickedPath(ApiModel):
    path: str | None


class FfmpegProbe(ApiModel):
    path: str


class FfmpegDetection(ApiModel):
    path: str
    version: str


DEFAULT_SETTINGS = Settings(
    save_dir="/home/user/Videos/video-dl",
    temp_dir="",
    output_template="%(title)s [%(id)s].%(ext)s",
    archive_file="",
    options=DownloadOptions(
        format="bv*+ba/b",
        merge_output_format="mp4",
        audio_codec="none",
        subtitle_langs="",
        include_auto_subtitles=False,
        embed_subtitles=True,
        embed_thumbnail=True,
        embed_metadata=True,
        embed_chapters=True,
    ),
    concurrent_tasks=2,
    concurrent_fragments=4,
    rate_limit_kbps=0,
    retries=10,
    ffmpeg_path="",
    proxy="",
    cookie_file="",
    cookies_from_browser="none",
    extra_args="",
)


def invalid_settings_message(settings: Settings) -> str | None:
    if settings.concurrent_tasks < 1:
        return "同时任务数不能小于 1"

    if settings.concurrent_fragments < 1:
        return "分片并发不能小于 1"

    if settings.retries < 0:
        return "重试次数不能小于 0"

    if settings.rate_limit_kbps < 0:
        return "限速不能小于 0"

    if "%(ext)s" not in settings.output_template:
        return "文件名模板必须包含 %(ext)s"

    return None
