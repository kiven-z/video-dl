from typing import Any

from uvicorn import Config

from video_dl_server.domain.settings import Settings
from video_dl_server.domain.ydl.ydl_download import DownloadRequest
from video_dl_server.lib.dict_utils import drop_empty
from video_dl_server.store.settings_store import load_settings


def apply_js_runtimes(opts: dict[str, Any], settings: Settings) -> dict[str, Any]:
    """写入 js_runtimes。空路径为 {}，表示启用并从 PATH 查找。

    在 drop_empty 之后调用。空字典会被 drop_empty 删掉。
    """
    opts["js_runtimes"] = {
        name: {"path": path} if path else {}
        for name, path in {
            "deno": settings.deno_path,
            "node": settings.node_path,
            "bun": settings.bun_path,
            "quickjs": settings.quickjs_path,
        }.items()
    }
    return opts


class YdlDownload:
    """yt-dlp 下载选项构造器"""

    def __init__(self, settings: Settings):
        self.settings = settings

    def to_dict(self) -> dict[str, Any]:
        """转换为 yt-dlp 需要的字典格式"""
        s = self.settings
        browser = s.cookies_from_browser
        rate_limit_kbps = s.rate_limit_kbps
        audio_codec = s.audio_codec
        subtitle_langs = [
            lang.strip() for lang in s.subtitle_langs.split(",") if lang.strip()
        ]

        # 构建基础选项
        base_opts = {
            "quiet": True,
            "format": s.format,
            "outtmpl": s.output_template,
            "merge_output_format": s.merge_output_format,
        }

        # 构建路径选项
        path_opts = {
            "paths": {
                "home": s.save_dir,
                "temp": s.temp_dir or None,
            }
        }

        # 构建认证选项
        auth_opts = {
            "username": s.username or None,
            "password": s.password or None,
            "videopassword": s.video_password or None,
            "cookiefile": s.cookie_file or None,
            "cookiesfrombrowser": (browser,) if browser else None,
        }

        # 构建下载选项
        download_opts = {
            "ratelimit": rate_limit_kbps * 1024 if rate_limit_kbps else None,
            "concurrent_fragment_downloads": s.concurrent_fragments,
            "download_archive": s.archive_file or None,
            "sleep_interval_requests": 1,
        }

        # 构建工具选项
        tool_opts = {
            "ffmpeg_location": s.ffmpeg_path or None,
            "proxy": s.proxy or None,
        }

        # 构建字幕选项
        subtitle_opts = {
            "writeautomaticsub": s.include_auto_subtitles or None,
            "writesubtitles": s.embed_subtitles or None,
            "subtitleslangs": subtitle_langs or None,
        }

        # 构建缩略图选项
        thumbnail_opts = {
            "writethumbnail": s.embed_thumbnail or None,
        }

        # 构建后处理器列表
        postprocessors = [
            *(
                [{"key": "FFmpegEmbedSubtitle", "already_have_subtitle": False}]
                if s.embed_subtitles
                else []
            ),
            *([{"key": "EmbedThumbnail"}] if s.embed_thumbnail else []),
            *(
                [{"key": "FFmpegExtractAudio", "preferredcodec": audio_codec}]
                if audio_codec
                else []
            ),
        ]

        # 合并所有选项。js_runtimes 含空字典，放在 drop_empty 之后。
        return apply_js_runtimes(
            drop_empty(
                {
                    **base_opts,
                    **path_opts,
                    **auth_opts,
                    **download_opts,
                    **tool_opts,
                    **subtitle_opts,
                    **thumbnail_opts,
                    "postprocessors": postprocessors,
                }
            ),
            s,
        )

    @classmethod
    def from_request(cls, config: Config, request: DownloadRequest) -> "YdlDownload":
        """从请求创建，自动合并 Settings 和 Overrides"""
        settings = load_settings(config.settings_path) or Settings.defaults(
            config.download_dir
        )
        overrides = request.overrides.model_dump(exclude_none=True)
        merged_settings = (
            settings.model_copy(update=overrides) if overrides else settings
        )
        return cls(merged_settings)
