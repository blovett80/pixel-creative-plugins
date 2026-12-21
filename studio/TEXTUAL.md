# Pixel Media for Textual Paint

[Download the independent preview](https://github.com/blovett80/pixel-creative-plugins/releases/download/desktop-paint-v0.1.0/textual-paint-pixel-media.zip) · [Upstream proposal](https://github.com/1j01/textual-paint/pull/18) · [Preview source](https://github.com/blovett80/textual-paint/tree/794c337)

The ZIP includes a patched copy of the MIT-licensed editor. Use Python 3.11 with Tk and a graphical desktop. Only point the generator setting at a script you trust. It runs with your permissions.

Extract the ZIP. Copy PixelStudio to your home directory so the script is at ~/PixelStudio/generate.py. Back up an existing script first and keep previous output. From the extracted directory on macOS or Linux run

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install ./textual-paint
TEXTUAL_PAINT_GENERATOR="$HOME/PixelStudio/generate.py" .venv/bin/textual-paint
```

On Windows use PowerShell

```powershell
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install .\textual-paint
$env:TEXTUAL_PAINT_GENERATOR = "$HOME\PixelStudio\generate.py"
.venv\Scripts\textual-paint.exe
```

Choose Edit → Paste from generator… and complete the dialog. Move the pasted selection, then click outside to commit. The terminal preview fits 64 × 32 colored cells. The original bitmap stays in PixelStudio. Start without the environment variable to hide the command.

Choose PixelDojo (P-Image at the current credit rate) or PixelRouter (auto, USD 0.25 maximum per image). Enter the matching key, describe the image, select the ratio and confirm. A PixelRouter pr_test_ key uses sandbox samples. The selected provider receives your key, prompt and ratio. No source document or selected image is uploaded. Keys are in memory only.
Keep your job ID to resume an interrupted request. Check account activity before trying again.
