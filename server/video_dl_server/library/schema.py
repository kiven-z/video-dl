LIBRARY_SCHEMA = """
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
"""
