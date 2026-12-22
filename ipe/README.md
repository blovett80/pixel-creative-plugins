# Generate image for Ipe

Choose **Ipelets → Generate image**, describe a picture and select PixelDojo or PixelRouter. Ipe inserts the result into your drawing. You can move it, resize it or use Undo to remove it. Your drawing stays on your computer.

[Download the extension and companion](https://github.com/blovett80/pixel-creative-plugins/releases/download/tools-v0.1.0/ipe-pixel-media.zip)

## Install

1. Extract the ZIP. In desktop Ipe, choose **Help → Show configuration** and locate your personal ipelets folder. Copy `generator.lua` there and quit Ipe.
2. Copy the included `PixelStudio` folder into your home directory. Back up any existing generator before replacing it. The companion requires Python 3.10 or later with Tk. Check it with `python3 -m tkinter` and close the test window.
3. Start Ipe with the absolute path to the Python script. For example, on Linux run the following in a terminal.

```sh
IPE_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ipe
```

On macOS the personal ipelets folder is normally `~/Library/Ipe/Ipelets`. Run the executable inside the app bundle with the same environment variable. On Windows make sure Python 3 is available as `python` and set `IPE_IMAGE_GENERATOR` before starting Ipe. Only use a script you trust. This extension requires Lua subprocess support and does not run in Ipe's web app.

## Use

Save the document first if it uses external images. Open **Ipelets → Generate image**. Enter the matching API key, pick the service, enter a prompt and check the cost before confirming. The companion sends your prompt to the selected service. Live generation costs credits or money. Ipe waits until the dialog closes. Cancel to leave the drawing unchanged.

The companion saves the result in your PixelStudio folder. Use PNG or JPEG. If a job returns WebP, convert the saved file to PNG and insert it manually.

## Source and testing

[Lua extension](generator.lua) · [Python dialog](../studio/generate.py) · [Provider client](../blender/media.py)

The ZIP combines the two Python files into one script. A different generator may print one absolute PNG or JPEG path in its own folder, or print nothing to cancel. Lua tests used simulated provider responses and an Ipe model stub. Full desktop Ipe testing is still pending.
