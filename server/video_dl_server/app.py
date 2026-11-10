from contextlib import asynccontextmanager

from fastapi import FastAPI
from pydantic import BaseModel
from yt_dlp.version import __version__ as yt_dlp_version

from video_dl_server.config import load_config
from video_dl_server.download.router import create_download_router
from video_dl_server.feature.extractors_router import create_extractors_router
from video_dl_server.settings.router import create_settings_router


class HealthResponse(BaseModel):
    status: str
    yt_dlp_version: str


@asynccontextmanager
async def _lifespan(app: FastAPI):
    config = app.state.config
    config.data_dir.mkdir(parents=True, exist_ok=True)
    config.download_dir.mkdir(parents=True, exist_ok=True)
    yield


def create_app() -> FastAPI:
    config = load_config()
    app = FastAPI(title="视频下载", lifespan=_lifespan)
    app.state.config = config
    app.include_router(create_settings_router(config.settings_path))
    app.include_router(create_download_router())
    app.include_router(create_extractors_router())

    @app.get("/health")
    def health() -> HealthResponse:
        return HealthResponse(status="ok", yt_dlp_version=yt_dlp_version)

    return app
