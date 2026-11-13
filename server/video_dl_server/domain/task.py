from typing import Literal

from pydantic import model_validator

from video_dl_server.domain.api.response import ApiModel, PageQuery

DownloadStatus = Literal["queued", "running", "paused", "success", "failed"]


class DownloadTask(ApiModel):
    id: str
    url: str
    status: DownloadStatus
    stage: str = ""
    error: str = ""
    title: str = ""
    filename: str = ""
    downloaded_bytes: int = 0
    total_bytes: int = 0
    speed: float = 0
    eta: int | None = None
    fragment_index: int | None = None
    fragment_count: int | None = None
    created_at: str
    updated_at: str


def _blank_to_none(value: object) -> object:
    if isinstance(value, str) and not value.strip():
        return None
    return value


class DownloadTaskQuery(PageQuery):
    url: str | None = None
    status: DownloadStatus | None = None
    title: str | None = None
    filename: str | None = None

    @model_validator(mode="before")
    @classmethod
    def ignore_blank(cls, data: object) -> object:
        if isinstance(data, dict):
            return {key: _blank_to_none(value) for key, value in data.items()}
        return data
