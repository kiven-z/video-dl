from dataclasses import dataclass
from pathlib import Path

SERVER_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = SERVER_ROOT / "data"


@dataclass(frozen=True)
class Config:
    """进程启动配置。值固定在本文件，启动时构造一次，运行期不可变。"""

    host: str = "127.0.0.1"
    port: int = 8787
    data_dir: Path = DATA_DIR
    download_dir: Path = DATA_DIR / "downloads"
    settings_path: Path = DATA_DIR / "settings.json"
    database_path: Path = DATA_DIR / "video-dl.sqlite"
    web_dist: Path = SERVER_ROOT.parent / "web" / "dist"
