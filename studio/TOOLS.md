# Generate images in LumenRAW, FingerPaint, sK1 and Ipe

These independent previews add generation through a separate local Python dialog. Ipe uses an installable Lua extension. The other three ZIPs contain modified editor source and require a local installation. Existing store builds do not include these commands.

## Setup

1. Download your ZIP below and extract it. Copy the PixelStudio folder to your home directory. Preserve existing images and back up any older script. Only use scripts you trust. They run with your permissions.
2. Install desktop Python 3.10+ with Tk and HTTPS certificates. From a terminal run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog without submitting. Use a graphical session outside sandboxes. On Windows the generator expects a Tk-enabled Python 3 named `python`. The examples below use a Unix shell.
3. Close the editor and follow the instructions below from the extracted directory. In the generator choose [PixelDojo](https://pixeldojo.ai) or [PixelRouter](https://pixelrouter.ai), enter the matching API key, describe an image and select an aspect ratio.
4. PixelRouter test keys return samples. Live requests cost up to USD 0.25 per image. PixelDojo spends credits at the displayed model rate. Approve only the intended charge. Closing a window does not cancel paid work. Save the job ID and use **Resume job** with the same provider and key to avoid ordering twice.

The dialog sends the prompt and credentials to the selected provider. The editor sends no drawing, document or source photo. Files are saved beside generate.py in your home PixelStudio folder. If an import is interrupted, open the saved file manually. Use PNG or JPEG with these integrations. FingerPaint also accepts WebP. For WebP results in other editors, convert the saved file to PNG locally.

## LumenRAW

[Download LumenRAW source](https://github.com/blovett80/pixel-creative-plugins/releases/download/tools-v0.1.0/lumenraw-pixel-media.zip). Follow the bundled CONTRIBUTING.md for Python 3.12 and platform dependencies. From the extracted lumen-raw directory with that environment active, run

```sh
LUMEN_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" python main.py
```

Choose **File → Generate image** (文件 → 生成图像). Wait for any load or export to finish before starting. The normal photo importer adds the result and opens it for editing. A separate machine-learning asset download may be required for other editor functions.

## FingerPaint

[Download FingerPaint source](https://github.com/blovett80/pixel-creative-plugins/releases/download/tools-v0.1.0/fingerpaint-pixel-media.zip). On Linux with a supported touchpad, follow the bundled device setup instructions. In a Python environment with Tk, Pillow ImageTk and pkg_resources available, run

```sh
python3 -m pip install ./fingerpaint
fingerpaint --generator "$HOME/PixelStudio/generate.py" -o drawing.png
```

Use a new output filename. Generation happens before pointer capture. The starting image fills the touchpad aspect ratio with a center crop. Draw over it and press a key to export a PNG. Without the option the canvas still starts transparent.

## sK1

[Download sK1 source](https://github.com/blovett80/pixel-creative-plugins/releases/download/tools-v0.1.0/sk1-pixel-media.zip). This legacy source preview is for existing sK1 development environments with Python 2, wxPython, WAL and UniConvertor. The generator runs separately on Python 3. Follow the build instructions inside sk1-wx, then start the modified application from a shell with

```sh
export SK1_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py"
```

Open a document and choose **File → Generate image**. Stay in that document until the image is imported. The command leaves the output on disk if another document is active when generation finishes.

## Ipe

[Standalone source and installation instructions](../ipe/README.md)

[Download the Ipe extension](https://github.com/blovett80/pixel-creative-plugins/releases/download/tools-v0.1.0/ipe-pixel-media.zip). Copy generator.lua to your personal ipelets folder. Use **Help → Show configuration** to locate it. On Linux the default is ~/.local/share/ipe/ipelets. On macOS it is ~/Library/Ipe/Ipelets. Restart desktop Ipe from a shell, for example on Linux

```sh
IPE_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ipe
```

Choose **Ipelets → Generate image**. Ipe waits for the dialog. The result is inserted through Ipe's image reader with undo support. Save the document first if you use external images. Requires a desktop Lua runtime with io.popen enabled.

## Checks

Both providers were simulated. Offscreen LumenRAW menu tests opened each result twice. FingerPaint rendered mock strokes and exported PNGs with and without a starting image. The sK1 callback and Ipe Lua extension were exercised with simulated editor interfaces. Full sK1 and Ipe desktop sessions, physical touchpad input and paid calls were not tested.
