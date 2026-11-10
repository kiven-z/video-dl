import json
from pathlib import Path
from typing import Any

from video_dl_server.settings.models import DEFAULT_SETTINGS, Settings


def _flatten_legacy(raw: dict[str, Any]) -> dict[str, Any]:
    options = raw.pop("options", None)
    if isinstance(options, dict):
        for key, value in options.items():
            raw.setdefault(key, value)
    return raw


def load_settings(path: Path) -> Settings:
    if not path.exists():
        return DEFAULT_SETTINGS.model_copy(deep=True)

    raw = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(raw, dict):
        raw = _flatten_legacy(raw)
    return Settings.model_validate(raw)


def save_settings(path: Path, settings: Settings) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(
        settings.model_dump_json(by_alias=True, indent=2) + "\n", encoding="utf-8"
    )
    temporary.replace(path)
