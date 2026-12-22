"""Loopback-only bridge for a bundled editor. No API credentials in JavaScript."""
import mimetypes
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
EDITOR = ROOT / "editor"
GENERATOR = ROOT / "PixelStudio" / "generate.py"
OUTPUT = Path.home() / "PixelStudio"
LOCK = threading.Lock()
SCRIPT = b"""<script>
window.generateRaster = async () => {
  const response = await fetch('/generate', {
    method: 'POST', headers: {'X-Local-Editor': '1'},
    credentials: 'omit', redirect: 'error'
  });
  if (response.status === 204) return null;
  if (!response.ok) throw new Error('Generator failed');
  return response.blob();
};
</script>"""


def generate():
    job = subprocess.run([sys.executable, "-I", "-X", "utf8", str(GENERATOR)],
                         check=True, stdout=subprocess.PIPE, encoding="utf-8")
    if not job.stdout.strip():
        return 204, "text/plain", b""
    path = Path(job.stdout.strip())
    if (path.parent != OUTPUT or path.is_symlink() or
            path.suffix not in {".png", ".jpeg", ".jpg", ".webp"} or
            not path.name.startswith("pixel-") or path.stat().st_size > 32*1024*1024):
        raise ValueError("Unexpected output")
    return 200, mimetypes.guess_type(path)[0], path.read_bytes()


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, mime="text/plain", body=b""):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Content-Security-Policy",
                         "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
                         "style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(body)

    def valid_host(self):
        return self.headers.get("Host") == "127.0.0.1:%s" % self.server.server_port

    def do_GET(self):
        if not self.valid_host():
            return self.reply(403)
        name = unquote(urlsplit(self.path).path).lstrip("/") or "index.html"
        path = (EDITOR / name).resolve()
        if not path.is_relative_to(EDITOR) or not path.is_file() or any(
                part.startswith(".") for part in path.relative_to(EDITOR).parts):
            return self.reply(404)
        data = path.read_bytes()
        if path == EDITOR / "index.html":
            data = data.replace(b"<head>", b"<head>" + SCRIPT, 1)
        self.reply(200, mimetypes.guess_type(path)[0] or "application/octet-stream", data)

    def do_POST(self):
        if (not self.valid_host() or self.path != "/generate" or
                self.headers.get("Origin") != "http://" + self.headers["Host"] or
                self.headers.get("X-Local-Editor") != "1"):
            return self.reply(403)
        if not LOCK.acquire(False):
            return self.reply(409)
        try:
            result = generate()
        except (ValueError, OSError, subprocess.SubprocessError):
            result = (502,)
        finally:
            LOCK.release()
        self.reply(*result)


if __name__ == "__main__":
    if not (EDITOR / "index.html").is_file() or not GENERATOR.is_file():
        sys.exit("Extract the entire editor bundle before starting.")
    port = 48128
    if (EDITOR / "Canvas.js").is_file():
        port = 48127
    elif (EDITOR / "bundle.js").is_file() and (EDITOR / "POXI.txt").is_file():
        port = 48130
    elif (EDITOR / "assets").is_dir():
        port = 48129
    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        url = f"http://127.0.0.1:{port}/"
        print("Open", url, "and keep this terminal running. Stop with Ctrl+C.")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
