import sqlite3
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS job (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    source TEXT NOT NULL,
    origin TEXT,
    title TEXT,
    selection TEXT NOT NULL,
    status TEXT NOT NULL,
    error TEXT,
    file_path TEXT,
    created_at TEXT NOT NULL,
    finished_at TEXT
);

CREATE TABLE IF NOT EXISTS library_item (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    source TEXT NOT NULL,
    origin TEXT,
    title TEXT,
    file_path TEXT NOT NULL,
    size_bytes INTEGER,
    finished_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS setting (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
"""


def init_db(database_path: Path) -> None:
    with sqlite3.connect(database_path) as connection:
        connection.executescript(SCHEMA)
