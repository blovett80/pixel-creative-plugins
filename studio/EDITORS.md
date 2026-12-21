# Generate images in PhotoCollage, Avvie and cmdpxl

These independent source previews require a patched editor and a separate dialog. The companion ZIP alone does not modify an installed editor. The commands below assume a POSIX desktop with Git, Python 3.10 or later, Tk and HTTPS certificates. Review the source before running it. Use a separate checkout for each editor.

1. Download the [Pixel Studio companion ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/studio-v0.1.1/pixel-desktop.zip). Extract just the PixelStudio folder into your home directory. Keep that directory private. Do not overwrite an existing installation.
2. Run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog to check Tk. The editor must use a Python interpreter with Tk as well.
3. Start the patched editor below. Choose **PixelDojo** for P-Image or **PixelRouter** for automatic routing. Enter a matching key, prompt and aspect ratio. PixelRouter test keys return sandbox samples. Live requests use PixelDojo credits at the current rate or up to USD 0.25 per PixelRouter image. Confirm the charge only if you want to proceed.
4. The companion sends the prompt, ratio and key to your selected service. It receives no document from the editor. The key stays in memory. Keep the job ID to resume after interruption. Closing the dialog does not cancel a submitted job. The full image remains in ~/PixelStudio.

The configured Python script runs with your permissions. Use only a trusted absolute path. Clear the environment variable or omit the command option to turn the integration off.

## PhotoCollage

[Review the change](https://github.com/adrienverge/PhotoCollage/pull/126). Install GTK 3, GObject introspection bindings for Python, Cairo and Pillow as described in the [editor instructions](https://github.com/blovett80/PhotoCollage/blob/e46ec54b462aa24b06e2c112fb23d1eee25ac273/README.rst). Run from the checkout with those packages available.

```sh
git clone https://github.com/blovett80/PhotoCollage.git
cd PhotoCollage
git switch --detach e46ec54b462aa24b06e2c112fb23d1eee25ac273
PHOTOCOLLAGE_GENERATOR="$HOME/PixelStudio/generate.py" python3 -c 'from photocollage.gtkgui import main; main()'
```

Choose **Generate image** next to **Add images**. The result joins the current collage as a new photo. Keep the original file available while working.

## Avvie

[Review the change](https://github.com/Taiko2k/Avvie/pull/58). Use a native Linux build with GTK 4, libadwaita, Meson, Ninja and the [project dependencies](https://github.com/blovett80/Avvie/blob/c23bd59bc7ad6f777adcf1506a0b486be2a78ab9/meson.build). The published Flatpak does not include this change. Close other Avvie instances first.

```sh
git clone https://github.com/blovett80/Avvie.git
cd Avvie
git switch --detach c23bd59bc7ad6f777adcf1506a0b486be2a78ab9
meson setup build --prefix="$PWD/preview"
meson install -C build
GSETTINGS_SCHEMA_DIR="$PWD/preview/share/glib-2.0/schemas" AVVIE_GENERATOR="$HOME/PixelStudio/generate.py" "$PWD/preview/bin/avvie"
```

Export any current crop first. Click the image icon labeled **Generate image** in the header. The new file replaces the current image for cropping and export.

## cmdpxl

This is an independent fork. The [upstream PR](https://github.com/knosmos/cmdpxl/pull/14) was declined as out of scope. This source launch uses current dependencies in a separate virtual environment because upstream pins older versions.

```sh
git clone https://github.com/blovett80/cmdpxl.git
cd cmdpxl
git switch --detach 2c9c37e8f30451bd4573c46909243a932ecbe518
python3 -m venv .venv
.venv/bin/python -m pip install click numpy opencv-python-headless
.venv/bin/python -c 'from cmdpxl.main import main; main()' -f art.png --generate "$HOME/PixelStudio/generate.py"
```

Use a new PNG filename. The editor fits the image within 32 × 32 pixels and preserves the aspect ratio. Press **X** then **S** to save the canvas. The original stays at full resolution.

## Verification

Both providers were exercised with simulated responses through the released companion code. PhotoCollage and Avvie callbacks were tested with simulated windows. Full GTK desktop sessions and paid requests remain unverified. cmdpxl saved a 32 × 16 PNG from an 80 × 40 fixture using simulated terminal input.
