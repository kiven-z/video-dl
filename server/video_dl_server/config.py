import os
from dataclasses import dataclass
from pathlib import Path

SERVER_ROOT = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Config:
    data_dir: Path
    download_dir: Path
    database_path: Path
    settings_path: Path
    host: str
    port: int


def load_config() -> Config:
    data_dir = (
        Path(os.environ.get("VIDEO_DL_DATA_DIR", SERVER_ROOT / "data"))
        .expanduser()
        .resolve()
    )
    download_dir = (
        Path(os.environ.get("VIDEO_DL_DOWNLOAD_DIR", data_dir / "downloads"))
        .expanduser()
        .resolve()
    )
    port_env = os.environ.get("VIDEO_DL_PORT")
    return Config(
        data_dir=data_dir,
        download_dir=download_dir,
        database_path=data_dir / "video-dl.db",
        settings_path=data_dir / "settings.json",
        host=os.environ.get("VIDEO_DL_HOST", "127.0.0.1"),
        port=int(port_env) if port_env is not None else 8787,
    )
