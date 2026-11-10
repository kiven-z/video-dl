from typing import Any, cast

from fastapi import APIRouter, HTTPException
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.download.models import DownloadRequest, ProbeRequest
from video_dl_server.response import ApiResponse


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

        ydl_opts = dict(body.ydl_opts or {})
        ydl_opts.setdefault("quiet", True)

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
