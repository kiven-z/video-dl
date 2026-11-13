import json
import sqlite3
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from uuid import uuid4

from video_dl_server.domain.api.response import Page
from video_dl_server.domain.task import DownloadTask, DownloadTaskQuery

_PROGRESS_COLUMNS = frozenset(
    {
        "stage",
        "filename",
        "downloaded_bytes",
        "total_bytes",
        "speed",
        "eta",
        "fragment_index",
        "fragment_count",
    }
)

_TASK_COLUMNS = """
    id, url, status, stage, error, title, filename,
    downloaded_bytes, total_bytes, speed, eta,
    fragment_index, fragment_count, created_at, updated_at
"""


def _now() -> str:
    return datetime.now(UTC).isoformat()


def _jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {key: _jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_jsonable(item) for item in value]
    return value


def _task(row: sqlite3.Row) -> DownloadTask:
    return DownloadTask.model_validate(dict(row))


class DownloadStore:
    def __init__(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(
            path, check_same_thread=False, isolation_level=None
        )
        self._conn.row_factory = sqlite3.Row
        self._conn.execute("PRAGMA journal_mode=WAL")
        self._conn.execute("PRAGMA busy_timeout=5000")
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS download_task (
                id TEXT PRIMARY KEY,
                url TEXT NOT NULL,
                status TEXT NOT NULL,
                stage TEXT NOT NULL DEFAULT '',
                error TEXT NOT NULL DEFAULT '',
                title TEXT NOT NULL DEFAULT '',
                filename TEXT NOT NULL DEFAULT '',
                downloaded_bytes INTEGER NOT NULL DEFAULT 0,
                total_bytes INTEGER NOT NULL DEFAULT 0,
                speed REAL NOT NULL DEFAULT 0,
                eta INTEGER,
                fragment_index INTEGER,
                fragment_count INTEGER,
                options_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )

    @contextmanager
    def _immediate(self) -> Iterator[None]:
        with self._lock:
            self._conn.execute("BEGIN IMMEDIATE")
            try:
                yield
            except Exception:
                self._conn.rollback()
                raise
            else:
                self._conn.commit()

    def insert_queued(
        self, urls: list[str], ydl_opts: dict[str, Any]
    ) -> list[DownloadTask]:
        now = _now()
        options_json = json.dumps(_jsonable(ydl_opts))
        tasks = [
            DownloadTask(
                id=uuid4().hex,
                url=url,
                status="queued",
                created_at=now,
                updated_at=now,
            )
            for url in urls
        ]

        with self._immediate():
            self._conn.executemany(
                """
                INSERT INTO download_task (
                    id, url, status, options_json, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        task.id,
                        task.url,
                        task.status,
                        options_json,
                        task.created_at,
                        task.updated_at,
                    )
                    for task in tasks
                ],
            )
        return tasks

    def list_tasks(self) -> list[DownloadTask]:
        with self._lock:
            rows = self._conn.execute(
                f"""
                SELECT {_TASK_COLUMNS}
                FROM download_task
                ORDER BY created_at DESC, rowid ASC
                """
            ).fetchall()
        return [_task(row) for row in rows]

    def _filter_sql(self, query: DownloadTaskQuery) -> tuple[str, list[object]]:
        clauses: list[str] = []
        params: list[object] = []
        if query.url:
            clauses.append("url = ?")
            params.append(query.url)
        if query.status:
            clauses.append("status = ?")
            params.append(query.status)
        if query.title:
            clauses.append("title = ?")
            params.append(query.title)
        if query.filename:
            clauses.append("filename = ?")
            params.append(query.filename)
        if not clauses:
            return "", []
        return "AND " + " AND ".join(clauses), params

    def list_tasks_page(self, query: DownloadTaskQuery) -> Page[DownloadTask]:
        where, params = self._filter_sql(query)
        offset = (query.page_index - 1) * query.page_size

        with self._lock:
            total = self._conn.execute(
                f"SELECT COUNT(*) FROM download_task WHERE 1 = 1 {where}",
                params,
            ).fetchone()[0]
            rows = self._conn.execute(
                f"""
                SELECT {_TASK_COLUMNS}
                FROM download_task
                WHERE 1 = 1 {where}
                ORDER BY created_at DESC, rowid ASC
                LIMIT ? OFFSET ?
                """,
                (*params, query.page_size, offset),
            ).fetchall()

        return Page(
            list=[_task(row) for row in rows],
            total=int(total),
            page_no=query.page_index,
            page_size=query.page_size,
        )

    def _update_in(self, ids: list[str], sql: str, params: tuple[Any, ...] = ()) -> int:
        """按 500 条一批执行。sql 用 {ids} 表示 id 占位，params 写在 id 列表前面。"""
        if not ids:
            return 0
        changed = 0
        with self._lock:
            for start in range(0, len(ids), 500):
                chunk = ids[start : start + 500]
                statement = sql.format(ids=",".join("?" * len(chunk)))
                cursor = self._conn.execute(statement, (*params, *chunk))
                changed += cursor.rowcount
        return changed

    def claim(
        self, slots: int, exclude: set[str] | None = None
    ) -> list[tuple[DownloadTask, dict[str, Any]]]:
        """领取最多 slots 条排队任务，并标成 running。exclude 里的线程还在退出，先不领。"""
        if slots <= 0:
            return []
        excluded = tuple(exclude or ())
        exclude_sql = ""
        params: list[object] = list(excluded)
        if excluded:
            exclude_sql = f"AND id NOT IN ({','.join('?' * len(excluded))})"
        params.append(slots)
        claimed: list[tuple[DownloadTask, dict[str, Any]]] = []
        with self._immediate():
            rows = self._conn.execute(
                f"""
                SELECT {_TASK_COLUMNS}, options_json
                FROM download_task
                WHERE status = 'queued'
                {exclude_sql}
                ORDER BY created_at, rowid
                LIMIT ?
                """,
                params,
            ).fetchall()
            now = _now()
            self._conn.executemany(
                """
                UPDATE download_task
                SET status = 'running', stage = 'downloading', updated_at = ?
                WHERE id = ?
                """,
                [(now, row["id"]) for row in rows],
            )
            for row in rows:
                data = dict(row)
                options = json.loads(data.pop("options_json"))
                data["status"] = "running"
                data["stage"] = "downloading"
                data["updated_at"] = now
                claimed.append((DownloadTask.model_validate(data), options))
        return claimed

    def update_progress(self, task_id: str, **fields: Any) -> None:
        if not fields or not set(fields) <= _PROGRESS_COLUMNS:
            raise ValueError("进度字段不合法")
        assignments = ", ".join(f"{name} = ?" for name in fields)
        with self._lock:
            self._conn.execute(
                f"""
                UPDATE download_task
                SET {assignments}, updated_at = ?
                WHERE id = ? AND status = 'running'
                """,
                (*fields.values(), _now(), task_id),
            )

    def mark_success(self, task_id: str, title: str) -> None:
        with self._lock:
            self._conn.execute(
                """
                UPDATE download_task
                SET status = 'success', stage = '', title = ?,
                    speed = 0, eta = NULL, error = '', updated_at = ?
                WHERE id = ? AND status = 'running'
                """,
                (title, _now(), task_id),
            )

    def mark_failed(self, task_id: str, error: str) -> None:
        with self._lock:
            self._conn.execute(
                """
                UPDATE download_task
                SET status = 'failed', stage = '', error = ?,
                    speed = 0, eta = NULL, updated_at = ?
                WHERE id = ? AND status = 'running'
                """,
                (error, _now(), task_id),
            )

    def pause_matching(self, query: DownloadTaskQuery) -> int:
        """暂停筛选结果里排队或正在下载的任务。"""
        where, params = self._filter_sql(query)
        with self._lock:
            cursor = self._conn.execute(
                f"""
                UPDATE download_task
                SET status = 'paused', speed = 0, eta = NULL, updated_at = ?
                WHERE status IN ('queued', 'running')
                {where}
                """,
                (_now(), *params),
            )
        return cursor.rowcount

    def requeue_matching(self, query: DownloadTaskQuery) -> int:
        """把筛选结果里暂停的任务放回 queued。进度数字保留。"""
        where, params = self._filter_sql(query)
        with self._lock:
            cursor = self._conn.execute(
                f"""
                UPDATE download_task
                SET status = 'queued', stage = '', speed = 0, eta = NULL, updated_at = ?
                WHERE status = 'paused'
                {where}
                """,
                (_now(), *params),
            )
        return cursor.rowcount

    def pause_tasks(self, ids: list[str]) -> int:
        return self._update_in(
            ids,
            """
            UPDATE download_task
            SET status = 'paused', speed = 0, eta = NULL, updated_at = ?
            WHERE status IN ('queued', 'running') AND id IN ({ids})
            """,
            (_now(),),
        )

    def requeue(
        self,
        ids: list[str],
        allowed: tuple[str, ...],
        *,
        clear_error: bool,
    ) -> int:
        """把指定状态的任务放回 queued。进度数字保留。"""
        error_sql = "error = ''" if clear_error else "error = error"
        statuses = ",".join("?" * len(allowed))
        return self._update_in(
            ids,
            f"""
            UPDATE download_task
            SET status = 'queued', stage = '', speed = 0, eta = NULL,
                {error_sql}, updated_at = ?
            WHERE status IN ({statuses}) AND id IN ({{ids}})
            """,
            (_now(), *allowed),
        )

    def is_running(self, task_id: str) -> bool:
        with self._lock:
            row = self._conn.execute(
                "SELECT 1 FROM download_task WHERE id = ? AND status = 'running'",
                (task_id,),
            ).fetchone()
        return row is not None

    def delete_tasks(self, ids: list[str]) -> int:
        return self._update_in(
            ids,
            "DELETE FROM download_task WHERE id IN ({ids})",
        )

    def clear_tasks(self) -> int:
        with self._lock:
            cursor = self._conn.execute("DELETE FROM download_task")
            return cursor.rowcount

    def recover(self) -> None:
        """进程停掉时还在 running 的行改回 queued。"""
        with self._lock:
            self._conn.execute(
                """
                UPDATE download_task
                SET status = 'queued', stage = '', speed = 0, eta = NULL,
                    updated_at = ?
                WHERE status = 'running'
                """,
                (_now(),),
            )
