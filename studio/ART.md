# Generate images in Drawing, Gimel Studio and MyPaint

These independent source previews add a menu command to each desktop editor. Each ZIP contains the modified editor source, its original license and the separate Pixel Studio Python dialog. A local build is required. The commands are hidden by default. The examples below target Linux outside Flatpak or other sandboxes.

## Setup

1. Extract the ZIP. Copy the PixelStudio directory into your home directory. Back up any existing generate.py and preserve your saved images. Only use scripts you trust. They run with your permissions.
2. Install Python 3 with Tk and HTTPS certificates. Run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog without submitting. Use a graphical session.
3. Close any running instance of the editor. From the extracted directory, follow the editor instructions below. The setting applies to the launched process. Launch without the environment variable to hide the command.
4. Choose PixelDojo or PixelRouter, enter the matching API key, describe the image, select a ratio and confirm. The chosen provider receives the key, prompt and ratio. No canvas is sent. The dialog keeps the key in memory. PixelDojo uses P-Image at its credit rate. PixelRouter uses automatic routing with a USD 0.25 cap per image. A PixelRouter pr_test_ key requests sample media.
5. Keep the job ID for recovery. Closing an editor or dialog does not cancel a paid job. Check account activity and resume before submitting again. The original bitmap stays in ~/PixelStudio. If the editor cannot decode a format such as WebP, convert the saved file to PNG locally and open that file.

## Drawing

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/art-v0.1.0/drawing-pixel-media.zip) · [Source](https://github.com/blovett80/drawing/tree/581d85384fce905dd7b5b9e46c180910f7034605)

Install the dependencies in drawing/CONTRIBUTING.md including GTK 3, PyGObject, Meson, Ninja, desktop-file-utils and itstool. Install itstool even with translations disabled because Meson can require it for the help pages. Use a private installation prefix.

```sh
cd drawing
meson setup build --prefix="$PWD/local" -Denable-translations-and-appdata=false
meson install -C build
GSETTINGS_SCHEMA_DIR="$PWD/local/share/glib-2.0/schemas" \
XDG_DATA_DIRS="$PWD/local/share:${XDG_DATA_DIRS:-/usr/local/share:/usr/share}" \
DRAWING_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" "$PWD/local/bin/drawing"
```

Choose New Image → Generate Image… to open the result in a new tab.

## Gimel Studio

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/art-v0.1.0/gimelstudio-pixel-media.zip) · [Source](https://github.com/blovett80/GimelStudio/tree/8af5a6b7dabb52d8966e301f15a59b6853dc7986)

Use Flutter 3.41.0 with Linux desktop support. Later SDKs may be incompatible with the upstream icon library. This version allows Mockito 5.6.4 for compatibility with the SDK used by upstream CI.

```sh
cd GimelStudio
flutter pub get
GIMELSTUDIO_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" flutter run -d linux --dart-define=PLATFORM=Linux
```

Choose File → Generate Image… to create a document with a photo layer.

## MyPaint

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/art-v0.1.0/mypaint-pixel-media.zip) · [Source](https://github.com/blovett80/mypaint/tree/aabef4d5ffa7076a5e02fe822044dd94abf5eb3d)

Install the dependencies in mypaint/BUILDING.md, including libmypaint 2.0, mypaint-brushes 2.0, GTK 3 bindings and the SVG loader for GdkPixbuf. The demo command starts a temporary installation.

```sh
cd mypaint
python3 setup.py build
MYPAINT_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" python3 setup.py demo
```

Choose Layer → Generate Layer… to import the saved image. Avoid switching documents or using Save As while waiting. If the document changes, use Import Layers on the saved file.

## Test coverage

The downloaded Drawing source passed a Meson build, staged installation, menu resource inspection and schema test. Both GTK commands ran with real Gio processes. The MyPaint ZIP was built on macOS arm64. The generation callback imported a layer into a real document and undo restored the original layer count. All 125 library doctests and 34 host tests passed with 9 skipped. The Gimel Studio menu handler opened documents in a Flutter test. Both providers used simulated responses. Full interactive Linux builds remain unverified.
