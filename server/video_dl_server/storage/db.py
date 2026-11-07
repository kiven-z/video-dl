import sqlite3
from pathlib import Path

from video_dl_server.job.schema import JOB_SCHEMA
from video_dl_server.library.schema import LIBRARY_SCHEMA


def init_db(database_path: Path) -> None:
    with sqlite3.connect(database_path) as connection:
        connection.executescript(JOB_SCHEMA + LIBRARY_SCHEMA)
