"""Pack the Pixelorama plugin and the standalone Pixel Studio dialog."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import subprocess
import sys

here = Path(__file__).resolve().parent


def build(godot, destination):
    with TemporaryDirectory() as work:
        pack = Path(work) / 'PixelMedia.pck'
        subprocess.run([godot, '--headless', '--path', work, '--script',
                        str(here / 'pack.gd'), '--', str(here), str(pack)], check=True)
        client = (here.parent / 'blender/media.py').read_bytes()
        dialog = (here.parent / 'studio/generate.py').read_bytes()
        with ZipFile(destination, 'w') as archive:
            for name, data in [
                ('PixelMedia.pck', pack.read_bytes()),
                ('PixelStudio/generate.py', client + b'\n' + dialog),
                ('README.md', (here / 'README.md').read_bytes()),
                ('LICENSE', (here.parent / 'LICENSE').read_bytes()),
            ]:
                info = ZipInfo(name)
                info.external_attr = 0o100644 << 16
                archive.writestr(info, data, compress_type=ZIP_DEFLATED)


if __name__ == '__main__':
    build(*sys.argv[1:])
