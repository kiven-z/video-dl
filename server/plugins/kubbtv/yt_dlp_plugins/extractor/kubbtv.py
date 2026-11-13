"""kubb.tv extractor for yt-dlp"""

from __future__ import annotations

from yt_dlp.extractor.common import InfoExtractor


class KubbTVIE(InfoExtractor):
    _VALID_URL = r"https?://(?:www\.)?kubb\.tv/watch/(?P<id>[^/?#&]+)"
    _ENABLED = False
