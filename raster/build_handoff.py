"""Build local image handoffs separately from direct importer ZIPs."""

import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for slug, script in [
    ("darktable", "darktable/import_pixel_result.lua"),
    ("scribus", "place_scribus.py"),
    ("imagej", "Pixel_Result.ijm"),
]:
    with ZipFile(
        out / (slug + "-pixel-handoff.zip"), "w", compression=ZIP_DEFLATED
    ) as archive:
        archive.write("../LICENSE", "LICENSE")
        if slug == "darktable":
            archive.write("darktable/COPYING")
        for filename in ("README.md", "pixel_result.py", "save_result.py", script):
            archive.write(filename, Path(filename).name)
