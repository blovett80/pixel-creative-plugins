# DaVinci

[Download the desktop source preview](https://github.com/blovett80/pixel-creative-plugins/releases/download/davinci-v0.1.0/davinci-pixel-media.zip) · [Modified editor source](https://github.com/blovett80/davinci/tree/desktop-image-generator)

This extension is for [ChrisZou’s DaVinci](https://github.com/ChrisZou/davinci), a local layer editor with a Chinese interface. For Blackmagic Design’s video editor, use the separate DaVinci Resolve integration.

## Run on macOS

1. Extract the ZIP. Keep the editor and PixelStudio folders together. The preview needs Go 1.26.1 or later, Node.js 22, pnpm and desktop Python 3.10+ with Tk and HTTPS certificates. Run `python3 -m tkinter` to check the dialog.
2. Quit other copies of DaVinci. Open a terminal in the extracted folder and run the commands below. The upstream development launcher installs dependencies and builds the app on first use. As with the upstream desktop app, it may register the davinci URL scheme.
3. Create or open a project. Click the star **生成图片** (Generate image) next to the palette. Pick PixelDojo or PixelRouter, enter the matching API key and type your prompt. Review the cost before confirming. PixelDojo uses credits. Live PixelRouter requests can incur charges.
4. Keep that project open. The result appears as a new image layer. Use Undo to remove the layer. The full image is also saved beside generate.py. The generator receives no layers or project files. Use the job ID to resume a pending job without submitting a second one.

```sh
export DAVINCI_IMAGE_GENERATOR="$PWD/PixelStudio/generate.py"
cd editor
./start.sh app-dev
```

The desktop button requires the environment variable. It is absent from the browser version. Only point it at trusted code. The generator must return one PNG, JPEG or WebP of at most 32 MiB within 15 minutes.

## Testing

The Go service, TypeScript build and 76 web tests passed. A macOS Electron test window used the desktop preload and IPC handler against an isolated project. Both simulated services produced 80 × 40 layers that could be undone. Cancellation, invalid paths, failed requests and an unconfigured launch were checked. No paid calls, signed installer or Windows build were tested.
