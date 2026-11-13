from typing import Literal

from video_dl_server.domain.api.response import ApiModel, PageQuery

DownloadStatus = Literal["queued", "running", "success", "failed"]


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


class DownloadTaskQuery(PageQuery):
    url: str | None = None
    status: DownloadStatus | None = None
    title: str | None = None
    filename: str | None = None