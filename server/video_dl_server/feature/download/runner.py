import copy
import threading
import time
from typing import Any

from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadCancelled, DownloadError

from video_dl_server.domain.task import DownloadTask, DownloadTaskQuery
from video_dl_server.store.task_store import DownloadStore


class DownloadRunner:
    """按 concurrent_tasks 调度下载。每个任务单独一个 YoutubeDL。"""

    def __init__(self, store: DownloadStore) -> None:
        self._store = store
        self._limit = 1
        self._inflight = 0
        self._live: set[str] = set()
        self._pumping = False
        self._pump_again = False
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

    def delete(self, ids: list[str]) -> int:
        """删掉这些任务。已经开始的下载在下一次进度回调时停止。"""
        deleted = self._store.delete_tasks(ids)
        self._pump()
        return deleted

    def clear(self) -> int:
        """清空任务表。已经开始的下载在下一次进度回调时停止。"""
        deleted = self._store.clear_tasks()
        self._pump()
        return deleted

    def pause(self, ids: list[str]) -> int:
        """暂停排队或正在下载的任务。正在下载的线程在下一次进度回调时停止。"""
        return self._store.pause_tasks(ids)

    def start(self, ids: list[str]) -> int:
        """把暂停的任务放回队列。"""
        count = self._store.requeue(ids, ("paused",), clear_error=False)
        self._pump()
        return count

    def retry(self, ids: list[str]) -> int:
        """把失败的任务放回队列，并清掉错误。"""
        count = self._store.requeue(ids, ("failed",), clear_error=True)
        self._pump()
        return count

    def pause_matching(self, query: DownloadTaskQuery) -> int:
        """暂停当前筛选里排队或正在下载的任务。"""
        return self._store.pause_matching(query)

    def start_matching(self, query: DownloadTaskQuery) -> int:
        """把当前筛选里暂停的任务放回队列。"""
        count = self._store.requeue_matching(query)
        self._pump()
        return count

    def _pump(self) -> None:
        with self._lock:
            if self._pumping:
                self._pump_again = True
                return
            self._pumping = True
        try:
            while True:
                skipped = self._fill()
                with self._lock:
                    if skipped:
                        self._pump_again = True
                    if not self._pump_again:
                        self._pumping = False
                        return
                    self._pump_again = False
        except Exception:
            with self._lock:
                self._pumping = False
            raise

    def _fill(self) -> int:
        """占住空位并启动下载。返回领到后没有启动的数量。"""
        with self._lock:
            slots = self._limit - self._inflight
            if slots <= 0:
                return 0
            exclude = set(self._live)
            self._inflight += slots
        try:
            claimed = self._store.claim(slots, exclude)
        except Exception:
            with self._lock:
                self._inflight -= slots
            raise

        started = 0
        skipped = 0
        for task, opts in claimed:
            if not self._store.is_running(task.id):
                skipped += 1
                continue
            with self._lock:
                if task.id in self._live:
                    occupied = True
                else:
                    self._live.add(task.id)
                    occupied = False
            if occupied:
                self._store.requeue([task.id], ("running",), clear_error=False)
                skipped += 1
                continue
            opts = copy.deepcopy(opts)
            opts["progress_hooks"] = [self._hook(task.id)]
            threading.Thread(
                target=self._execute,
                args=(task, opts),
                name=f"ydl-{task.id[:8]}",
                daemon=True,
            ).start()
            started += 1

        unused = slots - started
        if unused:
            with self._lock:
                self._inflight -= unused
        return skipped

    def _hook(self, task_id: str):
        last_write = 0.0

        def hook(data: dict[str, Any]) -> None:
            nonlocal last_write
            if not self._store.is_running(task_id):
                raise DownloadCancelled()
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
        except DownloadCancelled:
            return
        except (DownloadError, RuntimeError) as error:
            self._store.mark_failed(task.id, str(error))
        finally:
            with self._lock:
                self._inflight -= 1
                self._live.discard(task.id)
            self._pump()
