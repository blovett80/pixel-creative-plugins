"""Exercise the distributed client with provider fixtures and no network."""
import runpy
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import Mock


class PackageTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.dir = Path(self.temp.name)
        package = self.dir / "preview.zip"
        subprocess.check_call([sys.executable, str(Path(__file__).with_name("build.py")), str(package)])
        with zipfile.ZipFile(package) as archive:
            archive.extractall(self.dir)
        self.create = runpy.run_path(str(self.dir / "PixelStudio/generate.py"))["create"]
        self.api = Mock()
        self.client = self.create.__globals__
        self.client.update(request=self.api, download=Mock(return_value=(".jpg", b"image")), time=Mock())
        self.router_key = "pr_test_" + "a"*48

    def test_router(self):
        quote = dict(model="pruna/p-image", cost_usd=0, type="image")
        self.api.side_effect = [quote, quote, dict(status="pending", id="abc"),
                                dict(status="completed", id="abc", output="/media/example.jpg")]
        ids = []
        file = self.create("PixelRouter", self.router_key, "Cup", "1:1", "", False, ids.append, self.dir)
        self.assertEqual(file.read_bytes(), b"image")
        self.assertEqual(ids, ["abc"])
        self.assertEqual([c.args[1] for c in self.api.call_args_list], ["quotes","quotes","generations","generations/abc"])
        self.client["download"].assert_called_once_with("https://pixelrouter.ai/media/example.jpg")

    def test_dojo_and_resume(self):
        self.api.return_value = dict(status="completed", jobId="job", output={"images":["https://pixeldojo.ai/sample.jpg"]})
        for receipt in ("", "job"):
            self.create("PixelDojo", "wp-test", "Cup", "1:1", receipt, not receipt, Mock(), self.dir)
        self.assertEqual([c.args[1] for c in self.api.call_args_list], ["models/p-image/run","jobs/job"])

    def test_guardrails(self):
        for key in ("wp-test", self.router_key):
            with self.assertRaises(ValueError):
                self.create("PixelDojo", key, "Cup", "1:1", "", False, Mock(), self.dir)
        self.api.assert_not_called()
        self.api.return_value = dict(model="pruna/p-image", cost_usd=1, type="image")
        with self.assertRaises(ValueError):
            self.create("PixelRouter", self.router_key, "Cup", "1:1", "", True, Mock(), self.dir)
        self.assertEqual(self.api.call_count, 1)
