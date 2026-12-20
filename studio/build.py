from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
hosts = root / "hosts"
prefix = (root / "launch.py").read_text() + "\n\n"


def add(path, body, executable=False):
    info = ZipInfo(path)
    info.external_attr = (0o100755 if executable else 0o100644) << 16
    package.writestr(info, body, compress_type=ZIP_DEFLATED)


with ZipFile(argv[1], "w") as package:
    add("PixelStudio/generate.py", (root.parent / "blender/media.py").read_text() + "\n" + (root / "generate.py").read_text())
    add("README.md", (root / "README.md").read_text())
    add("LICENSE", (root.parent / "LICENSE").read_text())
    for path in hosts.rglob("*"):
        if not path.is_file() or path.suffix not in (".py",".inx",".FCMacro",".lua",".sh",".cfg",".gd",".cs",".js",".ijm",".rb"):
            continue
        name = path.relative_to(hosts).as_posix()
        body = path.read_text()
        if path.suffix in (".py",".FCMacro"):
            body = prefix + body
        if name == "pixel-generate.py":
            name = "gimp/pixel-generate/pixel-generate.py"
            body = "#!/usr/bin/env python3\n" + body
        elif name == "krita.py":
            name = "krita/pixel_generate/__init__.py"
            add("krita/pixel_generate.desktop", """[Desktop Entry]
Type=Service
ServiceTypes=Krita/PythonPlugin
X-KDE-Library=pixel_generate
X-Python-2-Compatible=false
Name=Pixel Media Generator
Comment=Generate with PixelDojo or PixelRouter
""")
        elif name in ("pixel_generate.inx","pixel_generate.py"):
            name = "inkscape/" + name
        elif name == "layer_generate_pixel.py":
            body = "# Layer > Generate Pixel Media image\n" + body
        add(name,body,name.endswith(("pixel-generate.py","rawtherapee.sh")))
