import base64
import inkex


class PixelGenerate(inkex.EffectExtension):
    def effect(self):
        try:
            path = generate()
            if not path:
                return
            mime = {".jpg": "jpeg", ".png": "png", ".webp": "webp"}[path.suffix]
            image = inkex.Image()
            image.set("xlink:href", "data:image/" + mime + ";base64," + base64.b64encode(path.read_bytes()).decode("ascii"))
            image.set("width", "300")
            image.set("height", "300")
            image.set("preserveAspectRatio", "xMidYMid meet")
            self.svg.get_current_layer().add(image)
        except Exception as error:
            raise inkex.AbortExtension(str(error)) from None


if __name__ == "__main__":
    PixelGenerate().run()
