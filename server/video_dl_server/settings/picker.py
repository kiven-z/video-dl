import shutil
import subprocess


class PickerError(Exception):
    pass


def choose_path(*, directory: bool) -> str | None:
    zenity = shutil.which("zenity")
    kdialog = shutil.which("kdialog")
    if zenity is not None:
        command = [zenity, "--file-selection", "--title=选择路径"]
        if directory:
            command.append("--directory")
    elif kdialog is not None:
        kind = "--getexistingdirectory" if directory else "--getopenfilename"
        command = [kdialog, kind]
    else:
        raise PickerError("未找到 zenity 或 kdialog")
    completed = subprocess.run(command, capture_output=True, text=True, check=False)
    if completed.returncode == 1:
        return None
    if completed.returncode != 0:
        detail = completed.stderr.strip() or "文件选择器失败"
        raise PickerError(detail)
    selected = completed.stdout.strip()
    return selected or None
