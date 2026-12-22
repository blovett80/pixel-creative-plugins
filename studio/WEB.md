# Local image generation in Method Draw, PixelCraft and MiNi PhotoEditor

These independent previews include the modified editor source, a local web server and Pixel Media Studio. The upstream websites are unchanged.

## Setup

1. Download one ZIP below and extract the entire folder. You need a desktop browser and Python 3.10+ with Tk and HTTPS certificates. Check Tk with `python3 -m tkinter` and close its window. On Windows use `py -3` in place of `python3`.
2. From the extracted folder run `python3 -I web_editor.py`. Keep the terminal open. The editor opens on 127.0.0.1. Use only a trusted computer. Close the tab and stop the server with Ctrl+C when finished.
3. Use the editor command below. In the **desktop** dialog select [PixelDojo](https://pixeldojo.ai) or [PixelRouter](https://pixelrouter.ai), enter the matching API key, describe an image and choose an aspect ratio. A PixelRouter test key returns sample media. PixelDojo spends credits and a live PixelRouter request can cost up to USD 0.25. Review the confirmation before continuing.
4. Save the job ID if the request takes time. Closing the dialog does not cancel paid work. Use Resume job with the same provider, key and ID to retrieve it without a second order.

The dialog sends the prompt and credentials to the selected provider. It does not send the drawing. Images stay in PixelStudio in your home directory and the result goes to the local editor tab. Save or export your project before closing the tab. The previews block external scripts, fonts and remote resources. PixelCraft uses local symbols and skips offline installation.

## Method Draw

[Download Method Draw](https://github.com/blovett80/pixel-creative-plugins/releases/download/web-v0.1.0/method-draw-pixel-media.zip) and choose File → Generate image. Move or resize the embedded image, then save the SVG. The local port is 48128.

## PixelCraft

[Download PixelCraft](https://github.com/blovett80/pixel-creative-plugins/releases/download/web-v0.1.0/pixelcraft-pixel-media.zip) and select grid dimensions. Save any existing work. Choose ☰ → Generate image and confirm replacement to sample the result onto your grid. The local port is 48127.

## MiNi PhotoEditor

[Download MiNi PhotoEditor](https://github.com/blovett80/pixel-creative-plugins/releases/download/web-v0.1.1/mini-photoeditor-pixel-media.zip). Use a browser with WebGL 2. Choose **Generate image** on the opening screen. After generation the image opens as a new edit. Use **download** to export. The local port is 48129. This bundle omits remote scripts, including analytics and the GPS map. The map is unavailable offline.

To build from source, place [minijs at eda2f7a](https://github.com/xdadda/minijs/tree/eda2f7a902f3ee09e4829cca4a67e4ca13ae8097) in a sibling folder named minijs and [mini-gl](https://github.com/xdadda/mini-gl) at 2823885 in a sibling folder named mini_gl. Install dependencies and run `npm run build` first in mini_gl, then in the editor. Put the generated dist contents in the editor directory beside web_editor.py.
