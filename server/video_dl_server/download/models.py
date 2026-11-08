from typing import Literal

from pydantic import Field

from video_dl_server.response import ApiModel


class Selection(ApiModel):
    preset: Literal["best", "1080p", "m4a", "mp3"] | None = None
    format_ids: list[str] = Field(default_factory=list)
    subtitle_langs: list[str] = Field(default_factory=list)
    entry_ids: list[str] = Field(default_factory=list)


class ProbeRequest(ApiModel):
    url: str
