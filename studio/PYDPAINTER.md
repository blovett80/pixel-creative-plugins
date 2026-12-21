# Pixel Media for PyDPainter

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/brush-v0.1.0/pydpainter-pixel-media.zip) · [Merged upstream on develop](https://github.com/mriale/PyDPainter/pull/295) · [Modified editor source](https://github.com/blovett80/PyDPainter/tree/909b530)

The [upstream merge](https://github.com/mriale/PyDPainter/commit/2e6d061732c46df3d875470e1b4cbcbf5e4495a0) landed on December 21, 2026 after the v2.2.1 release. Check your installed version for the optional command.

This independent desktop preview includes the PyDPainter source with an optional Brush → Generate… command added on December 21, 2026. PyDPainter and those changes are distributed under the license in PyDPainter/LICENSE. The separate Pixel Studio companion runs in a local Python process.

Use Python 3.11 with Tk. Extract the ZIP, then copy PixelStudio into your home directory so the script is at ~/PixelStudio/generate.py. Keep your existing images and back up any previous script first. Only set the variable to a trusted script as it runs with your permissions.

From the extracted folder on macOS or Linux run

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install -r PyDPainter/requirements.txt
PYDPAINTER_BRUSH_GENERATOR="$HOME/PixelStudio/generate.py" .venv/bin/python PyDPainter/PyDPainter.py
```

On Windows use PowerShell

```powershell
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install -r PyDPainter\requirements.txt
$env:PYDPAINTER_BRUSH_GENERATOR = "$HOME\PixelStudio\generate.py"
.venv\Scripts\python.exe PyDPainter\PyDPainter.py
```

Choose Brush → Generate… and complete the dialog. Let go of the mouse and finish any current stroke before the result arrives. PyDPainter scales the brush to fit 128 × 128 pixels and maps it to the current palette. The background color is transparent. Paint with the brush or use Brush → Save as… to keep it. The original bitmap stays in PixelStudio. Use Brush → Open… if you changed documents or brushes while waiting.

Choose PixelDojo (P-Image at the current credit rate) or PixelRouter (auto, USD 0.25 maximum per image). Enter the matching key, describe the image, select the ratio and confirm. A PixelRouter pr_test_ key uses sandbox samples. The selected provider receives your key, prompt and ratio. No source document or selected image is uploaded. Keys are in memory only.
Keep your job ID to resume an interrupted request. Check account activity before trying again.
