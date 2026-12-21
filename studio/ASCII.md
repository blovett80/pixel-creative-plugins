# ASCII Draw with PixelDojo and PixelRouter

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/ascii-v0.1.0/ascii-draw-pixel-media.zip) · [Editor source](https://github.com/blovett80/ascii-draw/tree/ac663a9) · [Upstream proposal](https://github.com/Nokse22/ascii-draw/pull/84)

This independent source preview adds Generate from Image… to the Text tool. The modified editor (December 21, 2026) is distributed under its original license in ascii-draw/COPYING. The separate Python and Tk dialog is in PixelStudio.

1. Extract the ZIP. Copy PixelStudio to your home directory after backing up any existing generate.py. Preserve any previous images. Only run scripts you trust.
2. Use a graphical Linux desktop outside Flatpak. Install Python 3 with Tk, GTK 4, libadwaita, PyGObject, pyfiglet, emoji, Meson, Ninja, gettext, desktop-file-utils and the dependencies in the editor README. Check that `python3 -I "$HOME/PixelStudio/generate.py"` opens a dialog. Close it without submitting.
3. Close any running instance. Build and launch from the extracted directory.

```sh
cd ascii-draw
meson setup build --prefix="$PWD/local"
meson install -C build
GSETTINGS_SCHEMA_DIR="$PWD/local/share/glib-2.0/schemas" \
XDG_DATA_DIRS="$PWD/local/share:${XDG_DATA_DIRS:-/usr/local/share:/usr/share}" \
ASCII_DRAW_GENERATOR="$HOME/PixelStudio/generate.py" "$PWD/local/bin/ascii-draw"
```

4. Choose Text, clear the field and select Normal horizontal text. Click Generate from Image… and stay in the Text tool. Choose PixelDojo or PixelRouter, enter the matching key, describe the image and confirm. High-contrast subjects work best.
5. The preview fits your canvas up to 160 × 80 characters. Edit the text or reposition it, then use Enter to commit. Clear the field to discard. The original bitmap stays in ~/PixelStudio. Launch without the environment variable to hide the command.

The selected provider receives your key, prompt and aspect ratio. No canvas is uploaded. The dialog keeps the key in memory. PixelDojo uses P-Image at its credit rate. PixelRouter uses automatic routing capped at USD 0.25 per image. PixelRouter pr_test_ keys use sample media. Keep the job ID and resume interrupted work before submitting again. Closing the editor does not cancel paid requests.

The downloaded source passed a Meson build, staged installation, sidebar resource inspection and schema test. The isolated callbacks passed tests with simulated responses, cancellation, invalid files and edits during generation. Full interactive GNOME testing remains pending.
