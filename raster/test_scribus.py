import runpy
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch


class LayoutTest(unittest.TestCase):
    def test_place(self):
        host = MagicMock()
        host.getPageSize.return_value = (800, 600)
        host.createImage.return_value = "new frame"
        with tempfile.TemporaryDirectory() as d, patch.dict(
            sys.modules, {"scribus": host}
        ), patch.object(Path, "home", return_value=Path(d)):
            folder = Path(d) / "PixelStudio"
            folder.mkdir()
            marker = folder / "latest-image.txt"
            marker.write_text("../bad.jpg")
            place = runpy.run_path("place_scribus.py")["place"]
            with self.assertRaises(ValueError):
                place()
            host.createImage.assert_not_called()
            marker.write_text("result.png")
            (folder / "result.png").touch()
            place()
            host.createImage.assert_called_once_with(100, 75, 600, 450)
            host.setScaleImageToFrame.assert_called_once_with(True, True, "new frame")
            host.loadImage.side_effect = OSError()
            with self.assertRaises(OSError):
                place()
            host.deleteObject.assert_called_once_with("new frame")
