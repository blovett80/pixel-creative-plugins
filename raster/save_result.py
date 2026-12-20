"""Save one completed image and atomically update the Pixel Studio handoff."""

import os
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import uuid4

from pixel_result import fetch_image


def save(raw, folder):
    suffix, data = fetch_image(raw)
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    dest = folder / ("image-" + uuid4().hex + suffix)
    for target, content in (
        (dest, data),
        (folder / "latest-image.txt", dest.name.encode()),
    ):
        with NamedTemporaryFile(dir=folder, delete=False) as handle:
            handle.write(content)
        os.replace(handle.name, target)
    return dest


if __name__ == "__main__":
    if sys.stdin.isatty():
        print(
            "Pipe in a completed image result JSON or an image URL. Never paste a key."
        )
        sys.exit(2)
    try:
        print(save(sys.stdin.read(131073), Path.home() / "PixelStudio"))
    except (OSError, ValueError):
        sys.exit("Could not save the image. Check the result URL and destination.")
