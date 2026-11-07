from typing import Literal

from video_dl_server.download.models import Selection
from video_dl_server.response import ApiModel


class JobSpec(ApiModel):
    url: str
    source: str
    origin: str
    title: str
    selection: Selection


class Job(JobSpec):
    id: str
    status: Literal["queued", "running", "finished", "failed"]
    error: str | None = None
    file_path: str | None = None
    created_at: str
    finished_at: str | None = None
