import yt_dlp
from fastapi import APIRouter

from video_dl_server.domain.api.response import ApiResponse


def create_extractors_router() -> APIRouter:
    router = APIRouter()

    # 支持平台
    @router.get("/features/extractors")
    def get_extractors(name: str | None = None) -> ApiResponse[list]:
        list_extractors = yt_dlp.list_extractors()
        items = [
            ie.IE_NAME
            for ie in list_extractors
            if name is None or name in ie.IE_NAME.casefold()
        ]
        return ApiResponse(data=items)

    return router
