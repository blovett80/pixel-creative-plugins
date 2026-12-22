"""Run with python3 -m unittest discover -s studio. No API credentials required."""
import http.client
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import web_editor


class BridgeTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name).resolve()
        self.editor = root / "editor"
        self.editor.mkdir()
        (self.editor / "index.html").write_text("<head></head>")
        self.output = root / "PixelStudio"
        self.output.mkdir()
        self.script = self.output / "generate.py"
        self.script.write_text("raise RuntimeError('not expected')")
        settings = patch.multiple(web_editor, EDITOR=self.editor, OUTPUT=self.output,
                                  GENERATOR=self.script)
        settings.start()
        self.addCleanup(settings.stop)
        server = web_editor.ThreadingHTTPServer(("127.0.0.1", 0), web_editor.Handler)
        self.port = server.server_port
        self.headers = {"Origin": f"http://127.0.0.1:{self.port}", "X-Local-Editor": "1"}
        self.addCleanup(server.server_close)
        worker = threading.Thread(target=server.serve_forever, args=(0.02,))
        worker.start()
        self.addCleanup(worker.join)
        self.addCleanup(server.shutdown)

    def request(self, method="POST", path="/generate", headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            conn.request(method, path, headers=self.headers if headers is None else headers)
            response = conn.getresponse()
            self.assertEqual(response.getheader("Cache-Control"), "no-store")
            self.assertIsNone(response.getheader("Access-Control-Allow-Origin"))
            return response.status, response.getheader("Content-Type"), response.read()
        finally:
            conn.close()

    def test_only_editor_files_served(self):
        status, _, body = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b"window.generateRaster", body)
        (self.editor / "linked.py").symlink_to(self.script)
        for path in ("/%2e%2e/PixelStudio/generate.py", "/linked.py", "/PixelStudio/generate.py"):
            self.assertEqual(self.request("GET", path)[0], 404)

    def test_only_explicit_same_origin_request_can_generate(self):
        with patch.object(web_editor, "generate") as generate:
            for headers in ({}, {"Origin": self.headers["Origin"]},
                            dict(self.headers, Host="example.org"),
                            dict(self.headers, Origin="https://elsewhere.example")):
                self.assertEqual(self.request(headers=headers)[0], 403)
            self.assertEqual(self.request(path="/other")[0], 403)
            with web_editor.LOCK:
                self.assertEqual(self.request()[0], 409)
            generate.assert_not_called()

    def test_cancel_failure_and_recovery(self):
        self.script.write_text("")
        self.assertEqual(self.request()[0], 204)
        self.script.write_text("raise SystemExit(1)")
        self.assertEqual(self.request()[0], 502)
        image = self.output / "pixel-result.png"
        image.write_bytes(b"sample")
        self.script.write_text(f"print({str(image)!r})")
        self.assertEqual(self.request(), (200, "image/png", b"sample"))

    def test_only_generator_output_returned(self):
        outside = self.editor / "pixel-outside.png"
        outside.write_bytes(b"private")
        linked = self.output / "pixel-linked.png"
        linked.symlink_to(outside)
        for path in (outside, linked, self.script):
            self.script.write_text(f"print({str(path)!r})")
            self.assertEqual(self.request(), (502, "text/plain", b""))


if __name__ == "__main__":
    unittest.main()
