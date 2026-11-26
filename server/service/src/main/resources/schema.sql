CREATE TABLE IF NOT EXISTS download_task
(
    id               TEXT PRIMARY KEY,
    batch_id         TEXT    NOT NULL,
    url              TEXT    NOT NULL,
    title            TEXT,
    thumbnail        TEXT,
    filename         TEXT,
    status           TEXT    NOT NULL,
    error            TEXT,
    downloaded_bytes INTEGER NOT NULL DEFAULT 0,
    total_bytes      INTEGER,
    options_json     TEXT    NOT NULL,
    created_at       INTEGER    NOT NULL,
    updated_at       INTEGER    NOT NULL,
    version          INTEGER NOT NULL DEFAULT 0,
    remark           TEXT
);

CREATE INDEX IF NOT EXISTS idx_download_task_claim
    ON download_task (STATUS, created_at, id);

CREATE INDEX IF NOT EXISTS idx_download_task_batch
    ON download_task (batch_id);
