JOB_SCHEMA = """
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
"""
