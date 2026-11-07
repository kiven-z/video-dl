import shutil
import subprocess
from pathlib import Path


class FfmpegNotFound(Exception):
    pass


def ffmpeg_version(path: str) -> tuple[str, str]:
    executable = path.strip()
    if executable == "":
        found = shutil.which("ffmpeg")
        if found is None:
            raise FfmpegNotFound("未找到 ffmpeg")
        executable = found
    elif not Path(executable).is_file():
        raise FfmpegNotFound(f"未找到 ffmpeg：{executable}")

    try:
        completed = subprocess.run(
            [executable, "-version"],
            capture_output=True,
            text=True,
            check=False,
            timeout=5,
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        raise FfmpegNotFound(f"未找到 ffmpeg：{executable}") from error

    first = completed.stdout.split("\n", 1)[0]
    prefix = "ffmpeg version "
    if completed.returncode != 0 or not first.startswith(prefix):
        raise FfmpegNotFound(f"未找到 ffmpeg：{executable}")

    version = first.removeprefix(prefix).split(" ", 1)[0]
    if version == "":
        raise FfmpegNotFound(f"未找到 ffmpeg：{executable}")
    return executable, version
