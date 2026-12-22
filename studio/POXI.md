# Poxi

[Download the local Poxi preview](https://github.com/blovett80/pixel-creative-plugins/releases/download/poxi-v0.1.0/poxi-pixel-media.zip)

This independent desktop browser build adds a **Generate image** button to the lower toolbar. It uses a separate Python dialog for PixelDojo and PixelRouter. The hosted demo is unchanged.

## Setup

1. Download one ZIP below and extract the entire folder. You need a desktop browser and Python 3.10+ with Tk and HTTPS certificates. Check Tk with `python3 -m tkinter` and close its window. On Windows use `py -3` in place of `python3`.
2. From the extracted folder run `python3 -I web_editor.py`. Keep the terminal open. The editor opens on 127.0.0.1. Use only a trusted computer. Close the tab and stop the server with Ctrl+C when finished.
3. Use the editor command below. In the **desktop** dialog select [PixelDojo](https://pixeldojo.ai) or [PixelRouter](https://pixelrouter.ai), enter the matching API key, describe an image and choose an aspect ratio. A PixelRouter test key returns sample media. PixelDojo spends credits and a live PixelRouter request can cost up to USD 0.25. Review the confirmation before continuing.
4. Save the job ID if the request takes time. Closing the dialog does not cancel paid work. Use Resume job with the same provider, key and ID to retrieve it without a second order.

## Insert a bitmap

Use a desktop Chrome window with WebGL enabled. Select a visible, unlocked layer, finish any drawing stroke and click **Generate image**. Leave that layer selected while the job runs. The result appears at the center of the viewport, scaled to fit 256 × 256 pixels. Use Undo or Redo for placement and the download arrow for PNG export. The full image is saved in PixelStudio in your home folder. Keep the local server private. Do not share the port.

## Build and checks

The archive includes [modified source](https://github.com/blovett80/poxi/tree/optional-raster-generator), the BSD license and a prebuilt browser bundle. The page uses Poxi’s gh-pages assets at 38be5d8 with the system monospace font. Rebuild with esbuild from the extracted folder using `esbuild src/index.js --bundle --outfile=editor/bundle.js`. This preview repairs the upstream export call to use the current layer buffer. Chromium checks used simulated responses for both services and verified placement, PNG export, undo, redo, locked layers, cancellation, invalid output and generator failure. No paid calls ran.
