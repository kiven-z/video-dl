from typing import Annotated, Any, cast

from fastapi import APIRouter, HTTPException, Query
from pydantic import Field
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.config import Config
from video_dl_server.domain.api.response import ApiResponse, Page
from video_dl_server.domain.settings import Settings
from video_dl_server.domain.task import DownloadTask, DownloadTaskQuery
from video_dl_server.domain.ydl import DownloadRequest, YdlDownload, YdlProbe
from video_dl_server.feature.download.runner import DownloadRunner
from video_dl_server.store.settings_store import load_settings
from video_dl_server.store.task_store import DownloadStore


def create_download_router(config: Config) -> APIRouter:
    router = APIRouter()
    store = DownloadStore(config.database_path)
    runner = DownloadRunner(store)
    runner.recover()

    @router.post("/probe")
    def probe_url(body: YdlProbe) -> ApiResponse[dict[str, Any]]:
        settings = load_settings(config.settings_path) or Settings.defaults(
            config.download_dir
        )
        try:
            ydl_opts = body.to_ydl_opts(settings)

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
    def download_url(body: DownloadRequest) -> ApiResponse[list[DownloadTask]]:
        built = YdlDownload.from_request(config, body)
        tasks = runner.submit(
            body.urls,
            built.to_dict(),
            built.settings.concurrent_tasks,
        )
        return ApiResponse(data=tasks)

    @router.get("/downloads")
    def list_downloads() -> ApiResponse[list[DownloadTask]]:
        return ApiResponse(data=store.list_tasks())

    @router.get("/downloads/page")
    def list_downloads_page(
        query: Annotated[DownloadTaskQuery, Query()],
    ) -> ApiResponse[Page[DownloadTask]]:
        return ApiResponse(data=store.list_tasks_page(query))

    @router.post("/downloads/delete")
    def delete_downloads(
        ids: Annotated[list[str], Field(min_length=1)],
    ) -> ApiResponse[int]:
        return ApiResponse(data=runner.delete(ids))

    @router.delete("/downloads")
    def clear_downloads() -> ApiResponse[int]:
        return ApiResponse(data=runner.clear())

    @router.post("/downloads/pause")
    def pause_downloads(
        ids: Annotated[list[str], Field(min_length=1)],
    ) -> ApiResponse[int]:
        return ApiResponse(data=runner.pause(ids))

    @router.post("/downloads/start")
    def start_downloads(
        ids: Annotated[list[str], Field(min_length=1)],
    ) -> ApiResponse[int]:
        return ApiResponse(data=runner.start(ids))

    @router.post("/downloads/retry")
    def retry_downloads(
        ids: Annotated[list[str], Field(min_length=1)],
    ) -> ApiResponse[int]:
        return ApiResponse(data=runner.retry(ids))

    @router.post("/downloads/pause-all")
    def pause_all(query: DownloadTaskQuery) -> ApiResponse[int]:
        return ApiResponse(data=runner.pause_matching(query))

    @router.post("/downloads/start-all")
    def start_all(query: DownloadTaskQuery) -> ApiResponse[int]:
        return ApiResponse(data=runner.start_matching(query))

    return router
