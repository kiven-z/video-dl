from typing import Any, cast

from fastapi import APIRouter, HTTPException
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.config import Config
from video_dl_server.domain.api.response import ApiResponse
from video_dl_server.domain.download import DownloadRequest, ProbeRequest
from video_dl_server.domain.settings import Settings
from video_dl_server.store.settings_store import load_settings


def _drop_empty(value: Any) -> Any:
    if isinstance(value, dict):
        cleaned: dict[str, Any] = {}
        for key, item in value.items():
            item = _drop_empty(item)
            if item in (None, "", [], {}, False):
                continue
            cleaned[key] = item
        return cleaned
    return value


def _resolve_settings(config: Config, body: DownloadRequest) -> Settings:
    try:
        settings = load_settings(config.settings_path)
    except (OSError, ValueError) as error:
        raise HTTPException(
            status_code=500, detail=f"设置文件无法读取：{error}"
        ) from error
    if settings is None:
        settings = Settings.defaults(config.download_dir)
    overrides = body.overrides.model_dump(exclude_none=True)
    if not overrides:
        return settings
    return settings.model_copy(update=overrides)


def _settings_to_ydl_opts(settings: Settings) -> dict[str, Any]:
    browser = settings.cookies_from_browser
    rate_limit_kbps = settings.rate_limit_kbps
    audio_codec = settings.audio_codec
    subtitle_langs = [
        lang.strip() for lang in settings.subtitle_langs.split(",") if lang.strip()
    ]
    return _drop_empty(
        {
            "quiet": True,
            "format": settings.format,
            "outtmpl": settings.output_template,
            "merge_output_format": settings.merge_output_format,
            "paths": {
                "home": settings.save_dir,
                "temp": settings.temp_dir or None,
            },
            "username": settings.username or None,
            "password": settings.password or None,
            "videopassword": settings.video_password or None,
            "cookiefile": settings.cookie_file or None,
            "cookiesfrombrowser": (browser,) if browser != "none" else None,
            "ratelimit": rate_limit_kbps * 1024 if rate_limit_kbps else None,
            "concurrent_fragment_downloads": settings.concurrent_fragments,
            "ffmpeg_location": settings.ffmpeg_path or None,
            "proxy": settings.proxy or None,
            "download_archive": settings.archive_file or None,
            "writeautomaticsub": settings.include_auto_subtitles or None,
            "writesubtitles": settings.embed_subtitles or None,
            "subtitleslangs": subtitle_langs or None,
            "writethumbnail": settings.embed_thumbnail or None,
            "postprocessors": [
                *(
                    [{"key": "FFmpegEmbedSubtitle", "already_have_subtitle": False}]
                    if settings.embed_subtitles
                    else []
                ),
                *([{"key": "EmbedThumbnail"}] if settings.embed_thumbnail else []),
                *(
                    [{"key": "FFmpegExtractAudio", "preferredcodec": audio_codec}]
                    if audio_codec != "none"
                    else []
                ),
            ],
        }
    )


def create_download_router(config: Config) -> APIRouter:
    router = APIRouter()

    @router.post("/probe")
    def probe_url(body: ProbeRequest) -> ApiResponse[dict[str, Any]]:
        url = body.url.strip()
        if not url:
            raise HTTPException(status_code=422, detail="url 不能为空")
        try:
            ydl_opts: dict[str, Any] = {
                "quiet": True,
                "extract_flat": body.extract_flat,
                "username": body.username,
                "password": body.password,
                "cookiefile": body.cookie_file,
                "videopassword": body.video_password,
            }

            if body.cookies_from_browser:
                ydl_opts["cookiesfrombrowser"] = (body.cookies_from_browser,)

            # 移除 None 值
            ydl_opts = {k: v for k, v in ydl_opts.items() if v is not None}

            with YoutubeDL(cast(Any, ydl_opts)) as ydl:
                info = ydl.extract_info(url, download=False)
                if not info:
                    raise RuntimeError(f"extract_info failed: {url}")
                data = ydl.sanitize_info(info)
                if data is None:
                    raise RuntimeError(f"sanitize_info failed: {url}")
            return ApiResponse(data=cast(dict[str, Any], data))
        except DownloadError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        except RuntimeError as error:
            raise HTTPException(status_code=502, detail=str(error)) from error

    @router.post("/download")
    def download_url(body: DownloadRequest) -> ApiResponse[dict[str, Any]]:
        settings = _resolve_settings(config, body)
        ydl_opts = _settings_to_ydl_opts(settings)
        results: list[dict[str, Any]] = []

        for url in body.urls:
            try:
                with YoutubeDL(cast(Any, ydl_opts)) as ydl:
                    info = ydl.extract_info(url, download=True)
                    if not info:
                        raise RuntimeError(f"extract_info failed: {url}")
                results.append({"url": url, "status": "success"})
            except (DownloadError, RuntimeError) as error:
                results.append({"url": url, "status": "failed", "error": str(error)})

        return ApiResponse(data={"results": results})

    return router
