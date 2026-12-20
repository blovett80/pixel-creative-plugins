"""Inkscape extension: only the image bytes are embedded, never the URL."""

import base64
import inkex
from pixel_result import fetch_image


class PixelImage(inkex.EffectExtension):
    def add_arguments(self, pars):
        pars.add_argument("--receipt", default="")

    def effect(self):
        try:
            with open(self.options.receipt, "rb") as source:
                raw = source.read(131073).decode("utf-8-sig")
            suffix, data = fetch_image(raw)
        except (ValueError, OSError):
            raise inkex.AbortExtension(
                "Choose a valid, completed image result with an accessible image URL."
            ) from None
        mime = {".jpg": "jpeg", ".png": "png", ".webp": "webp"}[suffix]
        element = inkex.Image()
        element.set(
            "xlink:href",
            "data:image/" + mime + ";base64," + base64.b64encode(data).decode("ascii"),
        )
        element.set("width", "300")
        element.set("height", "300")
        element.set("preserveAspectRatio", "xMidYMid meet")
        self.svg.get_current_layer().add(element)


if __name__ == "__main__":
    PixelImage().run()
