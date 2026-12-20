"""Krita Python extension. Keep host objects on the GUI thread."""

from krita import Extension, Krita
from PyQt5.QtCore import QThread, pyqtSignal
from PyQt5.QtWidgets import QInputDialog, QMessageBox
from tempfile import TemporaryDirectory
from pathlib import Path
from .pixel_result import fetch_image


class Download(QThread):
    ready = pyqtSignal(str, bytes)
    failed = pyqtSignal(str)

    def run(self):
        try:
            self.ready.emit(*fetch_image(self.raw))
        except ValueError as error:
            self.failed.emit(str(error))
        finally:
            self.raw = ""


class PixelImport(Extension):
    worker = None

    def setup(self):
        pass

    def createActions(self, window):
        action = window.createAction(
            "pixel_import_result",
            "Import PixelDojo or PixelRouter Image…",
            "tools/scripts",
        )
        action.triggered.connect(self.start)

    def warn(self, message):
        QMessageBox.warning(None, "Pixel Image Import", message)

    def start(self):
        if self.worker and self.worker.isRunning():
            return self.warn("An image is already downloading.")
        raw, ok = QInputDialog.getMultiLineText(
            None,
            "Pixel Image Import",
            "Image URL or completed job JSON. Only the image is downloaded. Never paste a key.",
        )
        if ok and raw.strip():
            self.worker = Download(self)
            self.worker.raw = raw
            self.worker.ready.connect(self.open_result)
            self.worker.failed.connect(self.warn)
            self.worker.start()

    def open_result(self, suffix, data):
        app = Krita.instance()
        if not app.activeWindow():
            return
        try:
            with TemporaryDirectory() as folder:
                path = Path(folder) / ("result" + suffix)
                path.write_bytes(data)
                doc = app.openDocument(str(path))
                if not doc:
                    return self.warn("Krita could not open the image.")
                doc.waitForDone()
                doc.setFileName("")
                doc.setModified(True)
                app.activeWindow().addView(doc)
        except OSError:
            self.warn("Could not create a temporary file.")


app = Krita.instance()
app.addExtension(PixelImport(app))
