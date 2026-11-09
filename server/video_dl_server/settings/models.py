from typing import Literal

from video_dl_server.response import ApiModel


class DownloadOptions(ApiModel):
    """传给 yt-dlp 的默认下载选项。"""

    # 格式选择器，例如 bv*+ba/b。
    format: str
    # 音视频合并后的容器。
    merge_output_format: Literal["mp4", "mkv", "webm"]
    # 音频转码目标。none 表示不转码。
    audio_codec: Literal["none", "m4a", "mp3", "opus", "flac"]
    # 字幕语言，逗号分隔，例如 zh.*,en.*。空字符串表示不下载字幕。
    subtitle_langs: str
    # 同时下载自动生成的字幕。subtitle_langs 为空时无效。
    include_auto_subtitles: bool
    # 把字幕封进视频，不另存字幕文件。
    embed_subtitles: bool
    # 把封面封进视频文件。
    embed_thumbnail: bool
    # 把标题、上传者等元数据写入文件。
    embed_metadata: bool
    # 把章节信息写入文件。
    embed_chapters: bool
    # 只下载当前条目，不展开播放列表。
    no_playlist: bool = True
    # 播放列表起始序号，从 1 开始。None 表示不限制。
    playlist_start: int | None = None
    # 播放列表结束序号，含该序号。None 表示不限制。
    playlist_end: int | None = None
    # 播放列表条目，例如 1,3,5-10。空字符串表示范围内全部。
    playlist_items: str = ""
    # 另存视频描述到 .description。
    write_description: bool = False
    # 下载该视频的全部尺寸封面。
    write_all_thumbnails: bool = False
    # 只保留音轨，优先于 format。
    extract_audio: bool = False
    # 音频质量：0–9（0 最好）或码率如 192K。空字符串保持原质量。
    audio_quality: str = ""
    # 字幕文件格式。
    subtitles_format: Literal["srt", "vtt", "ass"] = "srt"
    # 格式排序键，逗号分隔，例如 res,ext,acodec。空字符串使用默认排序。
    format_sort: str = ""
    # 下载前检查所选格式是否实际可获取。
    check_formats: bool = False


class Settings(ApiModel):
    """全部站点共用的下载设置。"""

    # 成品保存目录。
    save_dir: str
    # 下载过程中的临时目录。空字符串使用 yt-dlp 默认位置。
    temp_dir: str
    # 文件名模板，必须包含 %(ext)s，例如 %(title)s [%(id)s].%(ext)s。
    output_template: str
    # 已下载记录文件。空字符串表示不记录。
    archive_file: str
    # 画质、字幕、播放列表等下载选项。
    options: DownloadOptions
    # 同时进行的下载任务数，至少为 1。
    concurrent_tasks: int
    # 单个任务同时拉取的分片数，至少为 1。用于 m3u8 / mpd。
    concurrent_fragments: int
    # 限速，单位 KiB/s。0 表示不限速。
    rate_limit_kbps: int
    # 下载失败后的重试次数。0 表示不重试。
    retries: int
    # ffmpeg 可执行文件路径。空字符串表示从 PATH 查找。
    ffmpeg_path: str
    # 代理地址，例如 http://127.0.0.1:7890。空字符串表示不使用代理。
    proxy: str
    # Netscape cookies.txt 路径。空字符串表示不使用 Cookie 文件。
    cookie_file: str
    # 从指定浏览器读取 Cookie。none 表示不读取。
    cookies_from_browser: Literal["none", "chrome", "firefox", "edge"]
    # 追加到结构化选项之后的 yt-dlp 参数原文。
    extra_args: str
    # 替换 Windows 不允许出现在文件名中的字符。
    windows_filenames: bool = False
    # Socket 超时秒数。None 使用 yt-dlp 默认值。
    socket_timeout: int | None = None
    # 分片下载失败后的重试次数。None 沿用 retries。
    fragment_retries: int | None = None
    # 跳过无法下载的分片，继续其余部分。
    skip_unavailable_fragments: bool = False
    # 站点登录用户名。空字符串表示不登录。
    username: str = ""
    # 站点登录密码。空字符串表示不登录。
    password: str = ""
    # 单个视频的访问密码。空字符串表示没有视频密码。
    video_password: str = ""
    # 从用户主目录的 .netrc 读取登录信息。
    use_netrc: bool = False


class PickedPath(ApiModel):
    # 用户选中的路径。取消选择时为 None。
    path: str | None


class FfmpegProbe(ApiModel):
    # 要探测的 ffmpeg 路径。空字符串表示在 PATH 中查找。
    path: str


class FfmpegDetection(ApiModel):
    # 实际找到的 ffmpeg 可执行文件路径。
    path: str
    # ffmpeg -version 解析出的版本号。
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
        no_playlist=True,
        playlist_start=None,
        playlist_end=None,
        playlist_items="",
        write_description=False,
        write_all_thumbnails=False,
        extract_audio=False,
        audio_quality="",
        subtitles_format="srt",
        format_sort="",
        check_formats=False,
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
    windows_filenames=False,
    socket_timeout=None,
    fragment_retries=None,
    skip_unavailable_fragments=False,
    username="",
    password="",
    video_password="",
    use_netrc=False,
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

    options = settings.options
    if options.playlist_start is not None and options.playlist_start < 1:
        return "播放列表起始位置不能小于 1"

    if options.playlist_end is not None and options.playlist_end < 1:
        return "播放列表结束位置不能小于 1"

    if (
        options.playlist_start is not None
        and options.playlist_end is not None
        and options.playlist_start > options.playlist_end
    ):
        return "播放列表起始位置不能大于结束位置"

    if settings.socket_timeout is not None and settings.socket_timeout < 1:
        return "Socket 超时不能小于 1 秒"

    if settings.fragment_retries is not None and settings.fragment_retries < 0:
        return "分片重试次数不能小于 0"

    return None
