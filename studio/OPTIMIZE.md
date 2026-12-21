# Generate frames, upscale pixels and optimize images

These independent source previews add a menu command or header button to each desktop editor. Each ZIP contains the modified editor source, its original license and the separate Pixel Studio Python dialog. A local build is required. The commands are hidden by default. The examples below target Linux outside Flatpak or other sandboxes.

## Setup

1. Extract the ZIP. Copy the PixelStudio directory into your home directory. Back up any existing generate.py and preserve your saved images. Only use scripts you trust. They run with your permissions.
2. Install Python 3 with Tk and HTTPS certificates. Run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog without submitting. Use a graphical session.
3. Close any running instance of the editor. From the extracted directory, follow the editor instructions below. The setting applies to the launched process. Launch without the environment variable to hide the command.
4. Choose PixelDojo or PixelRouter, enter the matching API key, describe the image, select a ratio and confirm. The chosen provider receives the key, prompt and ratio. No canvas is sent. The dialog keeps the key in memory. PixelDojo uses P-Image at its credit rate. PixelRouter uses automatic routing with a USD 0.25 cap per image. A PixelRouter pr_test_ key requests sample media.
5. Keep the job ID for recovery. Closing an editor or dialog does not cancel a paid job. Check account activity and resume before submitting again. The original bitmap stays in ~/PixelStudio. If the editor cannot decode a format such as WebP, convert the saved file to PNG locally and open that file.

## jdAnimatedImageEditor

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/jdanimatedimageeditor-pixel-media.zip) · [Standalone patch](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/jdAnimatedImageEditor.patch) for [upstream 256f5a39](https://codeberg.org/JakobDev/jdAnimatedImageEditor/commit/256f5a396628e7494499dbb2b064d6244d306e1a). The ZIP already includes this change.

Install Python 3 with venv and Tk. Run from the extracted directory.

```sh
cd jdAnimatedImageEditor
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python tools/CompileUI.py
JDANIMATEDIMAGEEDITOR_GENERATOR="$HOME/PixelStudio/generate.py" python jdAnimatedImageEditor.py
```

Choose **File → Generate Frame…**. The result is appended to the animation. Check the frame size and timing before exporting.

## jdPixelUpscaler

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/jdpixelupscaler-pixel-media.zip) · [Standalone patch](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/jdPixelUpscaler.patch) for [upstream a1ce7452](https://codeberg.org/JakobDev/jdPixelUpscaler/commit/a1ce74525dc5beac43d65d3a30beac1ecfef11d0). The ZIP already includes this change.

Install a C++ compiler, CMake and Qt 6 development packages including Widgets, D-Bus and Linguist tools. Ensure python3 with Tk is on PATH.

```sh
cd jdPixelUpscaler
cmake -S . -B build
cmake --build build
JDPIXELUPSCALER_GENERATOR="$HOME/PixelStudio/generate.py" ./build/jdpixelupscaler
```

Choose a scale factor and **File → Generate Image…**. The result replaces the source image and uses the selected factor. Reduce the factor for large images if the scaled output exceeds the size limit.

## YOGA Image Optimizer

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/yoga-image-optimizer-pixel-media.zip) · [Proposed change](https://github.com/flozz/yoga-image-optimizer/pull/75)

Install the GTK 3, PyGObject, Cairo, Python development and SVG dependencies in the included README. Use Python 3 with Tk.

```sh
cd yoga-image-optimizer
python3 -m venv --system-site-packages .venv
. .venv/bin/activate
python -m pip install .
YOGA_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" python -m yoga_image_optimizer
```

Click **Generate…**. Review the new queue entry and output path before starting optimization.

## Curtail

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/optimize-v0.1.0/curtail-pixel-media.zip) · [Proposed change](https://github.com/Huluti/Curtail/pull/337)

Use a GNOME desktop with GTK 4, libadwaita, PyGObject, Tk, Meson, Ninja, Blueprint Compiler, gettext and Curtail’s image compression tools. Use the system Python with these libraries available.

```sh
cd Curtail
meson setup build --prefix="$PWD/local"
meson install -C build
GSETTINGS_SCHEMA_DIR="$PWD/local/share/glib-2.0/schemas" \
XDG_DATA_DIRS="$PWD/local/share:${XDG_DATA_DIRS:-/usr/local/share:/usr/share}" \
CURTAIL_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" "$PWD/local/bin/curtail"
```

Click **Generate…**. Choose **Cancel** to keep the original or **Compress** to apply current settings. Enable saving to a new file first to preserve the original when compressing.

## Test coverage

The Qt checks ran offscreen with both providers simulated. They checked appended frames, 2× output dimensions and pixel values, cancellation, invalid paths and switching documents or sources. GTK callback tests used real Gio subprocesses with simulated provider responses. YOGA queued an 80 × 40 bitmap. Curtail tests simulated confirmation and Linux MIME metadata. A full Linux desktop session and paid generation are untested.
