from krita import Extension, Krita
from PyQt5.QtWidgets import QMessageBox


class PixelGenerate(Extension):
    def setup(self):
        pass

    def createActions(self, window):
        action = window.createAction("pixel_generate", "Generate Pixel Media Image…", "tools/scripts")
        action.triggered.connect(self.start)

    def start(self):
        try:
            path = generate()
            if not path:
                return
            app = Krita.instance()
            doc = app.openDocument(str(path))
            if not doc:
                raise ValueError("Open the result in ~/PixelStudio.")
            doc.waitForDone()
            app.activeWindow().addView(doc)
        except Exception as error:
            QMessageBox.warning(None, "Pixel Media", str(error))


app = Krita.instance()
app.addExtension(PixelGenerate(app))
