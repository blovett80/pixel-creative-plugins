"""Place a local image without replacing any selected frame."""

import re
from pathlib import Path
import scribus


def place():
    if not scribus.haveDoc():
        raise ValueError("Open a document first.")
    folder = Path.home() / "PixelStudio"
    name = (folder / "latest-image.txt").read_text(encoding="utf-8").strip()
    if not re.fullmatch(r"[a-zA-Z0-9_-]+\.(png|jpg|jpeg)", name, re.I):
        raise ValueError("Save a PNG or JPEG image first.")
    path = folder / name
    if path.is_symlink() or not path.is_file():
        raise ValueError("The saved image is missing.")
    w, h = scribus.getPageSize()
    frame = scribus.createImage(w / 8, h / 8, 3 * w / 4, 3 * h / 4)
    try:
        scribus.loadImage(str(path), frame)
        scribus.setScaleImageToFrame(True, True, frame)
    except Exception:
        scribus.deleteObject(frame)
        raise
    scribus.selectObject(frame)


if __name__ == "__main__":
    try:
        place()
    except Exception as error:
        scribus.messageBox("Pixel Image Import", str(error))
