from typing import Literal

from pydantic import Field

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
    formats: list[Format] = Field(default_factory=list)
    subtitles: list[Subtitle] = Field(default_factory=list)
    entries: list[Entry] = Field(default_factory=list)


class Selection(ApiModel):
    preset: Literal["best", "1080p", "m4a", "mp3"] | None = None
    format_ids: list[str] = Field(default_factory=list)
    subtitle_langs: list[str] = Field(default_factory=list)
    entry_ids: list[str] = Field(default_factory=list)


class ProbeRequest(ApiModel):
    url: str
