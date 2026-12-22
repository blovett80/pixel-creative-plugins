# Generate images in Suika and Vue Fabric Editor

These independent previews run in your browser on your own computer. Each download includes a built editor and a separate Pixel Media Studio dialog. No account or cloud storage is required for the editor. Image generation needs a PixelDojo or PixelRouter API key.

## Setup

1. Download one ZIP below and extract it. Install desktop Python 3.10 or later with Tk and HTTPS certificates. Run `python3 -m tkinter` to check the dialog, then close it. On Windows, use `py -3` in place of `python3`.
2. From the extracted folder run `python3 -I web_editor.py`. Keep the terminal open. The editor opens on 127.0.0.1. Use a trusted computer and keep the port private.
3. Choose the command below. In the desktop dialog select PixelDojo or PixelRouter, enter the matching API key and type your prompt. Check the charge before confirming. PixelDojo uses credits. A PixelRouter test key returns sample media. Live requests can incur charges.
4. Save the job ID if the request takes time. If needed, use the same provider and ID to retrieve the result. The full image is saved in PixelStudio in your home directory. The editor receives the image only. No drawing or photo is sent to the generator.
5. Export your work before closing the tab. Stop the local server with Ctrl+C in the terminal.

## Suika

[Download Suika](https://github.com/blovett80/pixel-creative-plugins/releases/download/canvas-v0.1.0/suika-pixel-media.zip) · [Editor source](https://github.com/blovett80/suika/tree/optional-raster-generator)

Click the menu in the upper left and choose **File → Generate image**. Stay on the same page. The picture appears as the fill of a selected rectangle centered in your view. Move it, resize it or use Undo. This is the single-user editor.

## Vue Fabric Editor

[Download Vue Fabric Editor](https://github.com/blovett80/pixel-creative-plugins/releases/download/canvas-v0.1.0/vue-fabric-editor-pixel-media.zip) · [Editor source](https://github.com/blovett80/vue-fabric-editor/tree/optional-raster-generator)

Open **Insert → Generate image**. A new picture appears on the canvas. Drag its handles to resize it. You can undo insertion and redo it without generating again. Chinese interface users can choose **插入 → 生成图片**.

This local build omits hosted login, administration, analytics and two optional fonts. Cloud catalogs are empty. Some English labels fall back to translation keys. Save locally before closing.

## Checks

Both editors were exercised in desktop Chromium with simulated PixelDojo and PixelRouter responses. Tests inspected the rendered pixels before insertion and after undo and redo. Cancellation, invalid output and generator failure left the canvas unchanged. With no generator configured, the extra menu item was absent. Paid generation was not tested.
