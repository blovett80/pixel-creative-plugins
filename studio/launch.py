import os
import re
import subprocess
from pathlib import Path


def generate():
    folder = Path.home() / "PixelStudio"
    python = "python" if os.name == "nt" else "python3"
    proc = subprocess.run([python, "-I", str(folder / "generate.py")],
                          cwd=str(folder), stdout=subprocess.PIPE, check=True)
    result = proc.stdout.decode().strip()
    if not result:
        return None
    path = Path(result)
    if (path.parent != folder or not re.fullmatch(r"pixel-[a-f0-9]{32}\.(png|jpg|webp)",path.name)
            or path.is_symlink() or not path.is_file()):
        raise ValueError("Invalid result file.")
    return path
