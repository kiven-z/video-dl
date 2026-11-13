from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

T = TypeVar("T")


class ApiModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        str_strip_whitespace=True,
    )


class ApiResponse(ApiModel, Generic[T]):
    code: int = 0
    message: str = ""
    data: T
    success: bool = True


class PageQuery(ApiModel):
    page_index: int = Field(default=1, ge=1)
    page_size: int = Field(default=30, ge=1, le=200)


class Page(ApiModel, Generic[T]):
    list: list[T]
    total: int
    page_no: int
    page_size: int
