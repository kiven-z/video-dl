from typing import Literal

from video_dl_server.response import ApiModel


class Format(ApiModel):
    id: str
    label: str
    ext: str | None = None
    height: int | None = None
    fps: float | None = None
    vcodec: str | None = None
    acodec: str | None = None
    filesize: int | None = None
    protocol: str | None = None
    needs_merge: bool = False
    has_drm: bool = False


class Subtitle(ApiModel):
    lang: str
    name: str | None = None
    automatic: bool = False


class Entry(ApiModel):
    id: str
    title: str | None = None
    duration: float | None = None
    url: str | None = None


class Probe(ApiModel):
    source: str
    origin: str
    domain: str | None = None
    kind: Literal["video", "playlist", "live"]
    title: str
    thumbnail: str | None = None
    uploader: str | None = None
    duration: float | None = None
    webpage_url: str
    formats: list[Format] = []
    subtitles: list[Subtitle] = []
    entries: list[Entry] = []


class Selection(ApiModel):
    preset: Literal["best", "1080p", "m4a", "mp3"] | None = None
    format_ids: list[str] = []
    subtitle_langs: list[str] = []
    entry_ids: list[str] = []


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


class ProbeRequest(ApiModel):
    url: str
