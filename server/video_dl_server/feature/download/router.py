from typing import Any, cast

from fastapi import APIRouter, HTTPException
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.domain.api.response import ApiResponse
from video_dl_server.feature.download.models import DownloadRequest, ProbeRequest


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


def create_download_router() -> APIRouter:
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
        urls = [url.strip() for url in body.urls if url and url.strip()]
        if not urls:
            raise HTTPException(status_code=422, detail="urls 不能为空")

        frontend_opts = body.ydl_opts or {}
        browser = frontend_opts.get("cookiesFromBrowser")
        rate_limit_kbps = frontend_opts.get("rateLimitKbps") or 0
        audio_codec = frontend_opts.get("audioCodec")
        subtitle_langs = [
            lang.strip()
            for lang in (frontend_opts.get("subtitleLangs") or "").split(",")
            if lang.strip()
        ]
        ydl_opts: dict[str, Any] = _drop_empty(
            {
                "quiet": True,
                "format": frontend_opts.get("format"),
                "outtmpl": frontend_opts.get("outputTemplate", "%(title)s.%(ext)s"),
                "merge_output_format": frontend_opts.get("mergeOutputFormat"),
                "paths": {
                    "home": frontend_opts.get("saveDir", "."),
                    "temp": frontend_opts.get("tempDir"),
                },
                "username": frontend_opts.get("username"),
                "password": frontend_opts.get("password"),
                "videopassword": frontend_opts.get("videoPassword"),
                "cookiefile": frontend_opts.get("cookieFile"),
                "cookiesfrombrowser": (browser,) if browser and browser != "none" else None,
                "playlist_items": frontend_opts.get("playlistItems"),
                "ratelimit": rate_limit_kbps * 1024 if rate_limit_kbps else None,
                "concurrent_fragment_downloads": frontend_opts.get("concurrentFragments"),
                "ffmpeg_location": frontend_opts.get("ffmpegPath"),
                "proxy": frontend_opts.get("proxy"),
                "download_archive": frontend_opts.get("archiveFile"),
                "writeautomaticsub": frontend_opts.get("includeAutoSubtitles") or None,
                "writesubtitles": frontend_opts.get("embedSubtitles") or None,
                "subtitleslangs": subtitle_langs or None,
                "writethumbnail": frontend_opts.get("embedThumbnail") or None,
                "postprocessors": [
                    *(
                        [{"key": "FFmpegEmbedSubtitle", "already_have_subtitle": False}]
                        if frontend_opts.get("embedSubtitles")
                        else []
                    ),
                    *([{"key": "EmbedThumbnail"}] if frontend_opts.get("embedThumbnail") else []),
                    *(
                        [{"key": "FFmpegExtractAudio", "preferredcodec": audio_codec}]
                        if audio_codec and audio_codec != "none"
                        else []
                    ),
                ],
            }
        )

        results: list[dict[str, Any]] = []

        for url in urls:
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
