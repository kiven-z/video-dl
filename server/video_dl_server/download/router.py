from typing import Any, cast

from fastapi import APIRouter, HTTPException
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.download.models import ProbeRequest
from video_dl_server.response import ApiResponse


def create_download_router() -> APIRouter:
    router = APIRouter()

    @router.post("/probe")
    def probe_url(body: ProbeRequest) -> ApiResponse[dict[str, Any]]:
        url = body.url.strip()
        if not url:
            raise HTTPException(status_code=422, detail="url 不能为空")
        try:
            ydl_opts = {"quiet": True, "noprogress": True, "noplaylist": True}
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

    return router
