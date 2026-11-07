import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from video_dl_server.response import ApiResponse
from video_dl_server.settings.ffmpeg import FfmpegNotFound, ffmpeg_version
from video_dl_server.settings.models import (
    DEFAULT_SETTINGS,
    FfmpegDetection,
    FfmpegProbe,
    PickedPath,
    Settings,
    invalid_settings_message,
)
from video_dl_server.settings.picker import PickerError, choose_path
from video_dl_server.settings.store import load_settings, save_settings


def create_settings_router(settings_path: Path) -> APIRouter:
    router = APIRouter()

    @router.get("/settings/defaults")
    def get_default_settings() -> ApiResponse[Settings]:
        return ApiResponse(data=DEFAULT_SETTINGS.model_copy(deep=True))

    @router.get("/settings")
    def get_settings() -> ApiResponse[Settings]:
        try:
            settings = load_settings(settings_path)
        except (OSError, json.JSONDecodeError, ValidationError) as error:
            raise HTTPException(
                status_code=500, detail=f"设置文件无法读取：{error}"
            ) from error

        return ApiResponse(data=settings)

    @router.put("/settings")
    def put_settings(body: Settings) -> ApiResponse[Settings]:
        message = invalid_settings_message(body)
        if message is not None:
            raise HTTPException(status_code=422, detail=message)

        save_settings(settings_path, body)
        return ApiResponse(data=body)

    @router.post("/settings/pick-directory")
    def pick_directory() -> ApiResponse[PickedPath]:
        try:
            path = choose_path(directory=True)
        except PickerError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error
        return ApiResponse(data=PickedPath(path=path))

    @router.post("/settings/pick-file")
    def pick_file() -> ApiResponse[PickedPath]:
        try:
            path = choose_path(directory=False)
        except PickerError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error
        return ApiResponse(data=PickedPath(path=path))

    @router.post("/settings/ffmpeg/detect")
    def detect_ffmpeg(body: FfmpegProbe) -> ApiResponse[FfmpegDetection]:
        try:
            path, version = ffmpeg_version(body.path)
        except FfmpegNotFound as error:
            raise HTTPException(status_code=404, detail=str(error)) from error
        return ApiResponse(data=FfmpegDetection(path=path, version=version))

    return router
