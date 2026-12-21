# Generate images in Photoflare, Slate, PixelBatch and OpenFill

These independent previews add an optional command to each desktop application. Each ZIP includes the modified source and its license, plus the separate Pixel Studio dialog. Build the three Qt applications from source or install OpenFill as a GIMP 3 plug-in. These examples target Linux outside sandboxes.

## Setup

1. Extract the ZIP. Copy the PixelStudio directory into your home directory. Back up any existing generate.py and preserve your saved images. Only use scripts you trust. They run with your permissions.
2. Install Python 3 with Tk and HTTPS certificates. Run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog without submitting. Use a graphical session.
3. Close any running instance of the editor. From the extracted directory, follow the editor instructions below. The setting applies to the launched process. Launch without the environment variable to hide the command.
4. Choose PixelDojo or PixelRouter, enter the matching API key, describe the image, select a ratio and confirm. The chosen provider receives the key, prompt and ratio. No canvas is sent. The dialog keeps the key in memory. PixelDojo uses P-Image at its credit rate. PixelRouter uses automatic routing with a USD 0.25 cap per image. A PixelRouter pr_test_ key requests sample media.
5. Keep the job ID for recovery. Closing an editor or dialog does not cancel a paid job. Check account activity and resume before submitting again. The original bitmap stays in ~/PixelStudio. If the editor cannot decode a format such as WebP, convert the saved file to PNG locally and open that file.

## Photoflare

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/create-v0.1.0/photoflare-pixel-media.zip) · [Upstream proposal](https://github.com/PhotoFlare/photoflare/pull/518)

Install the Qt 6 development tools, qmake6, GraphicsMagick++ development headers and OpenMP. On case-insensitive systems the two identical BrushTypeComboBox UI files may extract as one file.

```sh
cd photoflare
mkdir build && cd build
qmake6 ../Photoflare.pro
make -j2
PHOTOFLARE_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ./photoflare
```

Choose **File → Generate Image…** to open a new document. [View the menu](https://github.com/blovett80/pixel-creative-plugins/blob/main/studio/photoflare-menu.png).

## Slate

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/create-v0.1.0/slate-pixel-media.zip) · [Upstream proposal](https://github.com/mitchcurtis/slate/pull/204)

Install a C++17 compiler, CMake and Qt 6.5 or later with Quick, QML, Widgets, Test and Linguist tools. The ZIP includes the pinned gif-h submodule.

```sh
cd slate
cmake -S . -B build
cmake --build build --target app -j2
SLATE_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ./build/app/app
```

Choose **File → Generate Image…**. Slate runs its usual unsaved changes check before opening the image. Save the current project first if you need to keep it.

## PixelBatch

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/create-v0.1.0/pixelbatch-pixel-media.zip) · [Upstream proposal](https://github.com/keshavbhatt/pixelbatch/pull/10)

Install CMake 3.21 or later and Qt 6.4 or later with Widgets. Install the optimization tools described by the project for your target file formats.

```sh
cd pixelbatch
cmake -S . -B build
cmake --build build -j2
PIXELBATCH_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ./build/pixelbatch
```

Click **Generate…** beside Add Images. Review the destination and overwrite settings before processing. If the batch has already started, add the saved file manually once it finishes.

## OpenFill

[Download source ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/create-v0.1.0/openfill-pixel-media.zip) · [Upstream proposal](https://github.com/beckettharriman/openfill/pull/45)

This preview adds **Filters → OpenFill → Generate with External Tool** to GIMP 3. It opens a new document. It does not modify PhotoCraft, send the selection, or use a local inference server. The external dialog runs as a separate process and the procedure waits for it to close.

Quit GIMP first. To try the plug-in without replacing an existing installation, use a separate profile. On Linux, replace `gimp` with the GIMP 3 executable if needed.

```sh
export GIMP3_DIRECTORY="$HOME/.config/gimp-openfill-preview"
mkdir -p "$GIMP3_DIRECTORY/plug-ins"
cp -R openfill/gimp-openfill "$GIMP3_DIRECTORY/plug-ins/"
chmod +x "$GIMP3_DIRECTORY/plug-ins/gimp-openfill/gimp-openfill.py"
export OPENFILL_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py"
export OPENFILL_GENERATOR_PYTHON="$(command -v python3)"
gimp --new-instance
```

Use a desktop Python with Tk. Keep both variables set when relaunching the preview. GIMP caches the menu at scan time. To refresh it, close GIMP and touch the copied gimp-openfill.py before restarting. Launch GIMP normally from a fresh shell to return to your original profile.

## Test coverage

The three Qt builds ran offscreen on macOS. Tests verified a new Photoflare document, a Slate project and a PixelBatch queue entry. The GIMP 3.2.8 batch test ran the registered OpenFill procedure with a separate Python interpreter and opened an 80 × 40 bitmap. All tests used simulated provider responses. No paid calls or interactive save prompts were tested. The Qt previews limit generated images to 24 megapixels.

The modified editor files are distributed under their respective upstream licenses. These independent changes were made on December 21, 2026. Pixel Studio has a separate MIT license.
