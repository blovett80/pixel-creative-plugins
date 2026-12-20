"""Run with Python 3 from this directory. Outputs are local ZIP files."""

import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for slug, prefix, files in [
    ("krita", "pixel_import/", {"krita_import.py": "__init__.py"}),
    ("gimp-3", "pixel-import/", {"pixel-import.py": "pixel-import.py"}),
    (
        "inkscape",
        "",
        {"pixel_import.inx": "pixel_import.inx", "pixel_svg.py": "pixel_svg.py"},
    ),
    ("lazpaint", "", {"layer_import_pixel.py": "layer_import_pixel.py"}),
]:
    with ZipFile(
        out / (slug + "-pixel-import.zip"), "w", compression=ZIP_DEFLATED
    ) as archive:
        archive.write("../LICENSE", "LICENSE")
        archive.write("README.md", "README.md")
        if slug == "krita":
            archive.write("pixel_import.desktop")
        if slug != "lazpaint":
            archive.write("pixel_result.py", prefix + "pixel_result.py")
        for source, destination in files.items():
            if slug == "lazpaint":
                body = (
                    Path(source)
                    .read_text()
                    .replace(
                        "from pixel_result import fetch_image",
                        Path("pixel_result.py").read_text().split("\n", 2)[2].strip(),
                    )
                )
                archive.writestr(destination, body)
            else:
                archive.write(source, prefix + destination)
