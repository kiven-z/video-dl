from video_dl_server.lib.download_options import DownloadOptions
from video_dl_server.response import ApiModel


class Settings(DownloadOptions):
    """全部站点共用的下载设置。"""

    # 下载过程中的临时目录。空字符串使用 yt-dlp 默认位置。
    temp_dir: str
    # 文件名模板，必须包含 %(ext)s，例如 %(title)s [%(id)s].%(ext)s。
    output_template: str
    # 已下载记录文件。空字符串表示不记录。
    archive_file: str
    # 同时进行的下载任务数，至少为 1。
    concurrent_tasks: int
    # 单个任务同时拉取的分片数，至少为 1。用于 m3u8 / mpd。
    concurrent_fragments: int
    # ffmpeg 可执行文件路径。空字符串表示从 PATH 查找。
    ffmpeg_path: str
    # 代理地址，例如 http://127.0.0.1:7890。空字符串表示不使用代理。
    proxy: str


class FfmpegDetection(ApiModel):
    # 实际找到的 ffmpeg 可执行文件路径。
    path: str
    # ffmpeg -version 解析出的版本号。
    version: str


DEFAULT_SETTINGS = Settings(
    save_dir="/home/user/Videos/video-dl",
    no_playlist=True,
    format="bv*+ba/b",
    merge_output_format="mp4",
    audio_codec="none",
    include_auto_subtitles=False,
    embed_subtitles=True,
    embed_thumbnail=True,
    playlist_items="",
    subtitle_langs="zh.*,en.*",
    rate_limit_kbps=0,
    cookie_file="",
    cookies_from_browser="none",
    username="",
    password="",
    video_password="",
    temp_dir="",
    output_template="%(title)s [%(id)s].%(ext)s",
    archive_file="",
    concurrent_tasks=2,
    concurrent_fragments=4,
    ffmpeg_path="",
    proxy="",
)


def invalid_settings_message(settings: Settings) -> str | None:
    if settings.concurrent_tasks < 1:
        return "同时任务数不能小于 1"

    if settings.concurrent_fragments < 1:
        return "分片并发不能小于 1"

    if settings.rate_limit_kbps < 0:
        return "限速不能小于 0"

    if "%(ext)s" not in settings.output_template:
        return "文件名模板必须包含 %(ext)s"

    return None
