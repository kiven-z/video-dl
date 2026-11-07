import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from video_dl_server.response import ApiResponse
from video_dl_server.settings.models import (
    DEFAULT_SETTINGS,
    Settings,
    invalid_settings_message,
)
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

    return router
