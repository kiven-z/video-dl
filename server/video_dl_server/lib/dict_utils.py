"""字典处理工具函数"""

from typing import Any


def drop_empty(value: Any) -> Any:
    """
    递归移除字典中的空值。

    空值定义：None, "", [], {}, False

    Examples:
        >>> drop_empty({"a": 1, "b": None, "c": ""})
        {"a": 1}

        >>> drop_empty({"x": {"y": None, "z": 1}})
        {"x": {"z": 1}}
    """
    if isinstance(value, dict):
        cleaned: dict[str, Any] = {}
        for key, item in value.items():
            item = drop_empty(item)  # 递归处理
            if item in (None, "", [], {}, False):
                continue
            cleaned[key] = item
        return cleaned
    return value
