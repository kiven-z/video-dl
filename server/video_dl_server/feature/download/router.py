from typing import Any, cast

from fastapi import APIRouter, HTTPException
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.config import Config
from video_dl_server.domain.api.response import ApiResponse
from video_dl_server.domain.ydl import DownloadRequest, YdlDownload, YdlProbe


def create_download_router(config: Config) -> APIRouter:
    router = APIRouter()

    @router.post("/probe")
    def probe_url(body: YdlProbe) -> ApiResponse[dict[str, Any]]:
        try:
            ydl_opts = body.to_ydl_opts()

            with YoutubeDL(cast(Any, ydl_opts)) as ydl:
                info = ydl.extract_info(body.url, download=False)
                if not info:
                    raise RuntimeError(f"extract_info failed: {body.url}")
                data = ydl.sanitize_info(info)
                if data is None:
                    raise RuntimeError(f"sanitize_info failed: {body.url}")
            return ApiResponse(data=cast(dict[str, Any], data))
        except DownloadError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        except RuntimeError as error:
            raise HTTPException(status_code=502, detail=str(error)) from error

    @router.post("/download")
    def download_url(body: DownloadRequest) -> ApiResponse[dict[str, Any]]:
        ydl_opts = YdlDownload.from_request(config, body).to_dict()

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
