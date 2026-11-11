import json
from pathlib import Path

from video_dl_server.domain.settings import Settings


def load_settings(path: Path) -> Settings | None:
    # 读取设置文件。文件不存在时返回 None，由调用方决定默认值。
    if not path.exists():
        return None
    raw = json.loads(path.read_text(encoding="utf-8"))
    return Settings.model_validate(raw)


def save_settings(path: Path, settings: Settings) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(
        settings.model_dump_json(by_alias=True, indent=2) + "\n", encoding="utf-8"
    )
    temporary.replace(path)
