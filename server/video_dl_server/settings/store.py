from pathlib import Path

from video_dl_server.settings.models import DEFAULT_SETTINGS, Settings


def load_settings(path: Path) -> Settings:
    if not path.exists():
        return DEFAULT_SETTINGS.model_copy(deep=True)

    return Settings.model_validate_json(path.read_text(encoding="utf-8"))


def save_settings(path: Path, settings: Settings) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(
        settings.model_dump_json(by_alias=True, indent=2) + "\n", encoding="utf-8"
    )
    temporary.replace(path)
