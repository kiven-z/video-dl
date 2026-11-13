from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel
from yt_dlp.globals import all_plugins_loaded, plugin_dirs
from yt_dlp.plugins import load_all_plugins
from yt_dlp.version import __version__ as yt_dlp_version

from video_dl_server.config import Config
from video_dl_server.domain.api.handler import install_exception_handlers
from video_dl_server.feature.download.router import create_download_router
from video_dl_server.feature.extractors.router import create_extractors_router
from video_dl_server.feature.settings.router import create_settings_router

_PROJECT_PLUGIN_DIRS = Path(__file__).resolve().parent.parent / "plugins"


def _load_project_plugins() -> None:
    plugin_path = str(_PROJECT_PLUGIN_DIRS)
    current = list(plugin_dirs.value)
    if "default" not in current:
        current.insert(0, "default")
    if _PROJECT_PLUGIN_DIRS.is_dir() and plugin_path not in current:
        current.append(plugin_path)
    plugin_dirs.value = current
    if not all_plugins_loaded.value:
        load_all_plugins()


class HealthResponse(BaseModel):
    status: str
    yt_dlp_version: str


@asynccontextmanager
async def _lifespan(app: FastAPI):
    config = app.state.config
    config.data_dir.mkdir(parents=True, exist_ok=True)
    config.download_dir.mkdir(parents=True, exist_ok=True)
    yield


def create_app(config: Config) -> FastAPI:
    _load_project_plugins()
    app = FastAPI(title="视频下载", lifespan=_lifespan)
    install_exception_handlers(app)

    app.state.config = config

    app.include_router(create_settings_router(config))
    app.include_router(create_download_router(config))
    app.include_router(create_extractors_router())

    @app.get("/health")
    def health() -> HealthResponse:
        return HealthResponse(status="ok", yt_dlp_version=yt_dlp_version)

    return app
