# Pixel Media for Pixelorama

[Download the desktop preview](https://github.com/blovett80/pixel-creative-plugins/releases/download/pixelorama-v0.1.0/pixelorama-pixel-media.zip)

Start a sprite in Pixelorama 1.2.4 using either PixelDojo or PixelRouter. This independent extension adds **File → Generate sprite with Pixel Media…**. It opens a local companion dialog and imports the result into a new editable project. The current canvas is never uploaded.

## Setup

1. Unzip the download. Use a desktop installation with extension support and Python 3.10+ with Tk and HTTPS certificates. The editor must be able to launch a trusted Python executable named `python3` on macOS and Linux, or `python` on Windows. Web, mobile and sandboxed installations are unsupported.
2. Place the included PixelStudio folder in your home directory. If you have an earlier companion, keep a backup and use the new generate.py for this version. Keep the folder private. Run `python3 -I "$HOME/PixelStudio/generate.py"` in a terminal to verify it opens, then close it. On Windows use `python -I "%USERPROFILE%\PixelStudio\generate.py"` in Command Prompt.
3. In Pixelorama, open **Edit → Preferences → Extensions**, add **PixelMedia.pck** and enable Pixel Media. Keep the filename unchanged. Install only trusted extensions and scripts because they run with your permissions.
4. Choose the File command. Set the longest edge to 32, 64, 128 or 256 pixels, or select original size. The extension preserves proportions and never enlarges a small image. It uses Lanczos resampling, with no automatic palette reduction. Choose **Open Pixel Studio**.
5. Choose **PixelDojo** for P-Image or **PixelRouter** for automatic routing. Enter a matching API key, prompt and aspect ratio. Confirm the price before generating. Save the job ID to resume an interrupted request. Keep Pixelorama open until the result appears.

The new project has one editable cel. Save it as a Pixelorama project or export your sprite. The original file stays in PixelStudio. Closing the dialog before submission cancels the import. Leaving an active job does not cancel provider charges. Check your account and resume the job using the same service and key.

## Data and costs

Your chosen service receives the prompt, ratio and API key over HTTPS. The companion keeps the key in memory. PixelDojo uses credits at the current P-Image rate. PixelRouter uses a USD 0.25 cap per image. A PixelRouter test key returns sandbox samples. Downloads use separate requests without provider credentials. Live Router output may come from Runware, Pruna, WaveSpeed or a specific CloudFront distribution. Unsupported hosts and redirects are refused. Recover the file from your provider if needed. Import supports PNG, JPEG and WebP up to 32 MiB and 24 megapixels.

## Build and verification

From this repository root, run the following with a Godot 4.7 executable.

```sh
python3 pixelorama/build.py /path/to/godot pixelorama-pixel-media.zip
python3 -m unittest pixelorama.test_download studio.test_package
```

Tested in the Pixelorama 1.2.4 source tree with Godot 4.7 on macOS in headless mode. The host loaded the resource pack and invoked its menu handler. Simulated responses from each provider created projects of the expected dimensions and color. The tests covered cancellation, invalid paths and menu removal. Interactive desktop confirmation, packaged OS distributions and live paid jobs remain unverified.
