"""Export existing media to a Final Cut Pro event via FCPXML 1.10."""

from fractions import Fraction
from pathlib import Path
from xml.etree import ElementTree as ET
import argparse, json, subprocess, uuid


def export(src, dest):
    src = src.expanduser().resolve(strict=True)
    if src.suffix.lower() not in {".mp4", ".mov", ".png", ".jpg", ".jpeg"}:
        raise ValueError("Select an MP4, MOV, PNG or JPEG.")
    info = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-protocol_whitelist",
                "file",
                "-show_streams",
                "-show_format",
                "-of",
                "json",
                str(src),
            ],
            timeout=25,
        )
    )
    video = next(s for s in info["streams"] if s["codec_type"] == "video")
    audio = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    still = src.suffix.lower() not in {".mp4", ".mov"}
    rate = Fraction(30) if still else Fraction(video["avg_frame_rate"])
    if rate <= 0:
        raise ValueError("Missing frame rate")
    frames = (
        90
        if still
        else max(
            1,
            round(rate * Fraction(video.get("duration") or info["format"]["duration"])),
        )
    )
    duration = f"{frames*rate.denominator}/{rate.numerator}s"
    doc = ET.Element("fcpxml", version="1.10")
    resources = ET.SubElement(doc, "resources")
    fmt = ET.SubElement(
        resources,
        "format",
        id="r1",
        width=str(video["width"]),
        height=str(video["height"]),
    )
    if not still:
        fmt.set("frameDuration", f"{rate.denominator}/{rate.numerator}s")
    asset = ET.SubElement(
        resources,
        "asset",
        id="r2",
        name=src.stem,
        start="0s",
        duration="0s" if still else duration,
        hasVideo="1",
        format="r1",
    )
    if audio is not None:
        asset.attrib.update(
            hasAudio="1",
            audioSources="1",
            audioChannels=str(audio["channels"]),
            audioRate=str(audio["sample_rate"]),
        )
    ET.SubElement(asset, "media-rep", kind="original-media", src=src.as_uri())
    event = ET.SubElement(doc, "event", name="Pixel Media")
    ET.SubElement(
        event, "asset-clip", name=src.stem, ref="r2", start="0s", duration=duration
    )
    ET.indent(doc)
    with dest.open("xb") as f:
        f.write(b'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE fcpxml>\n')
        f.write(ET.tostring(doc, encoding="utf-8"))
    return dest


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "source",
        type=Path,
        nargs="?",
        help="Defaults to newest result in ~/PixelStudio",
    )
    args = ap.parse_args()
    from PixelMedia import latest

    src = args.source or latest(Path.home() / "PixelStudio")
    print(export(src, src.with_name("Pixel-" + uuid.uuid4().hex + ".fcpxml")))
