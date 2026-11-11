from fastapi import APIRouter, HTTPException, Query

from video_dl_server.config import Config
from video_dl_server.domain.api.response import ApiResponse
from video_dl_server.domain.settings import FfmpegDetection, Settings
from video_dl_server.lib.ffmpeg import FfmpegNotFound, ffmpeg_version
from video_dl_server.lib.picker import PickerError, choose_path
from video_dl_server.store.settings_store import load_settings, save_settings


def create_settings_router(config: Config) -> APIRouter:
    router = APIRouter()

    @router.get("/settings/defaults")
    def get_default_settings() -> ApiResponse[Settings]:
        return ApiResponse(data=Settings.defaults(config.download_dir))

    @router.get("/settings")
    def get_settings() -> ApiResponse[Settings]:
        try:
            settings = load_settings(config.settings_path)
        except (OSError, ValueError) as error:
            raise HTTPException(
                status_code=500, detail=f"设置文件无法读取：{error}"
            ) from error
        if settings is None:
            return ApiResponse(data=Settings.defaults(config.download_dir))
        return ApiResponse(data=settings)

    @router.put("/settings")
    def put_settings(body: Settings) -> ApiResponse[Settings]:
        save_settings(config.settings_path, body)
        return ApiResponse(data=body)

    @router.post("/settings/pick-directory")
    def pick_directory() -> ApiResponse[str | None]:
        try:
            path = choose_path(directory=True)
        except PickerError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error
        return ApiResponse(data=path)

    @router.post("/settings/pick-file")
    def pick_file() -> ApiResponse[str | None]:
        try:
            path = choose_path(directory=False)
        except PickerError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error
        return ApiResponse(data=path)

    @router.post("/settings/ffmpeg/detect")
    def detect_ffmpeg(path: str = Query("")) -> ApiResponse[FfmpegDetection]:
        try:
            found, version = ffmpeg_version(path)
        except FfmpegNotFound as error:
            raise HTTPException(status_code=404, detail=str(error)) from error
        return ApiResponse(data=FfmpegDetection(path=found, version=version))

    return router
