import copy
import threading
import time
from typing import Any

from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError

from video_dl_server.domain.task import DownloadTask
from video_dl_server.store.task_store import DownloadStore


class DownloadRunner:
    """按 concurrent_tasks 调度下载。每个任务单独一个 YoutubeDL。"""

    def __init__(self, store: DownloadStore) -> None:
        self._store = store
        self._limit = 1
        self._lock = threading.Lock()

    def recover(self) -> None:
        self._store.recover()
        self._pump()

    def submit(
        self,
        urls: list[str],
        ydl_opts: dict[str, Any],
        concurrent_tasks: int,
    ) -> list[DownloadTask]:
        with self._lock:
            self._limit = concurrent_tasks
        tasks = self._store.insert_queued(urls, ydl_opts)
        self._pump()
        return tasks

    def list_tasks(self) -> list[DownloadTask]:
        return self._store.list_tasks()

    def _pump(self) -> None:
        with self._lock:
            limit = self._limit
        for task, opts in self._store.claim(limit):
            opts = copy.deepcopy(opts)
            opts["progress_hooks"] = [self._hook(task.id)]
            threading.Thread(
                target=self._execute,
                args=(task, opts),
                name=f"ydl-{task.id[:8]}",
                daemon=True,
            ).start()

    def _hook(self, task_id: str):
        last_write = 0.0

        def hook(data: dict[str, Any]) -> None:
            nonlocal last_write
            now = time.monotonic()
            status = data.get("status")
            if status == "downloading" and now - last_write < 0.5:
                return
            if status not in ("downloading", "finished"):
                return
            last_write = now
            total = data.get("total_bytes") or data.get("total_bytes_estimate") or 0
            self._store.update_progress(
                task_id,
                stage="processing" if status == "finished" else "downloading",
                filename=data.get("filename") or "",
                downloaded_bytes=int(data.get("downloaded_bytes") or 0),
                total_bytes=int(total),
                speed=float(data.get("speed") or 0),
                eta=data.get("eta"),
                fragment_index=data.get("fragment_index"),
                fragment_count=data.get("fragment_count"),
            )

        return hook

    def _execute(self, task: DownloadTask, opts: dict[str, Any]) -> None:
        try:
            with YoutubeDL(opts) as ydl:
                info = ydl.extract_info(task.url, download=True)
                if not info:
                    raise RuntimeError(f"extract_info failed: {task.url}")
            self._store.mark_success(task.id, str(info.get("title") or ""))
        except (DownloadError, RuntimeError) as error:
            self._store.mark_failed(task.id, str(error))
        finally:
            self._pump()
