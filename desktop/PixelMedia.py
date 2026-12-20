"""Resolve Workspace > Scripts. Import the newest Pixel Studio result."""

from pathlib import Path


def latest(folder):
    files = []
    for kind in ("image", "video"):
        marker = folder / ("latest-" + kind + ".txt")
        if not marker.is_file():
            continue
        name = marker.read_text(encoding="utf8").strip()
        path = folder / name
        if (
            path.name == name
            and path.suffix.lower() in {".mp4", ".png", ".jpg", ".webp"}
            and path.is_file()
            and path.resolve().parent == folder.resolve()
        ):
            files.append(path)
    if not files:
        raise RuntimeError("Generate or save a Pixel Media result first.")
    return max(files, key=lambda path: path.stat().st_mtime_ns)


def import_latest(host, folder):
    project = host.GetProjectManager().GetCurrentProject() if host else None
    if not project:
        raise RuntimeError("Open a Resolve project first.")
    path = latest(folder)
    items = project.GetMediaPool().ImportMedia([str(path)])
    if not items:
        raise RuntimeError("Resolve could not import " + path.name)
    return items


if __name__ == "__main__" or "resolve" in globals():
    host = globals().get("resolve")
    if not host:
        import DaVinciResolveScript as dvr

        host = dvr.scriptapp("Resolve")
    import_latest(host, Path.home() / "PixelStudio")
