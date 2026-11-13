import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from video_dl_server.domain.api.response import ApiResponse

logger = logging.getLogger(__name__)


def _error(status: int, message: str) -> JSONResponse:
    body = ApiResponse[None](code=status, message=message, data=None, success=False)
    return JSONResponse(
        status_code=status,
        content=body.model_dump(by_alias=True, mode="json"),
    )


def install_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return _error(422, "请求参数不合法")

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException) -> JSONResponse:
        message = exc.detail if isinstance(exc.detail, str) else "请求失败"
        return _error(exc.status_code, message)

    @app.exception_handler(Exception)
    async def unhandled_error(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled error: %s", request.url.path)
        return _error(500, "服务器内部错误")
