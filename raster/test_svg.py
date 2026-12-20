import io
import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

from pixel_svg import PixelImage


class SvgTest(unittest.TestCase):
    def test_embedded_in_layer(self):
        with tempfile.TemporaryDirectory() as folder:
            receipt = Path(folder) / "job.json"
            receipt.write_text('{"status":"completed","output":"/media/example.jpg"}')
            svg = Path(folder) / "input.svg"
            svg.write_text(
                '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><g id="art"/></svg>'
            )
            out = io.BytesIO()
            with patch("pixel_svg.fetch_image", return_value=(".jpg", b"abc")) as fetch:
                PixelImage().run(["--receipt", str(receipt), str(svg)], output=out)
            fetch.assert_called_once_with(receipt.read_text())
            image = ElementTree.fromstring(out.getvalue()).find(".//{*}image")
            self.assertEqual(
                image.get("{http://www.w3.org/1999/xlink}href"),
                "data:image/jpeg;base64,YWJj",
            )
            self.assertEqual(image.get("preserveAspectRatio"), "xMidYMid meet")
            self.assertNotIn(b"/media/", out.getvalue())
