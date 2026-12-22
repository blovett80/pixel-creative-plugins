# Generate images in Converseen and nomacs

These independent source previews add an optional File menu command. Each ZIP contains the modified editor source, its license, and a separate Pixel Media Studio dialog. You need to build the included version. The stock applications do not include this command.

## Setup

1. Download one ZIP below and extract it. Copy PixelStudio to your home directory. Preserve saved images and back up any existing generate.py before replacing it. Run only scripts you trust.
2. Install Python 3.10+ with Tk and HTTPS certificates. Run `python3 -I "$HOME/PixelStudio/generate.py"` and close the dialog without submitting. On Windows, use a Tk-enabled Python 3 named `python`. Use a desktop session outside sandboxes.
3. Build the editor using the instructions below. Close any running instance. Set the environment variable in the shell that starts the modified application. The menu item is hidden by default.
4. Choose **File → Run image command** in nomacs or **File → Generate image** in Converseen and select [PixelDojo](https://pixeldojo.ai) or [PixelRouter](https://pixelrouter.ai). Enter the matching API key, prompt and aspect ratio in the desktop dialog. PixelRouter test keys return samples. A Live request can spend up to USD 0.25. PixelDojo charges credits at the P-Image rate. Review the confirmation before proceeding.

The dialog sends the prompt and credentials to the chosen service. It receives no photos or other artwork from the editor. Images stay in the PixelStudio folder. Save the job ID if the request takes time. Closing the window does not cancel paid work. Use **Resume job** with the same provider, key and ID to avoid ordering twice. If the editor cannot import an output, open the saved file manually with an editor that supports the format.

## Converseen

[Download Converseen source](https://github.com/blovett80/pixel-creative-plugins/releases/download/view-v0.1.0/converseen-pixel-media.zip). Install Qt 6, CMake and ImageMagick with Magick++. See Converseen/INSTALL.md for platform details. For a Unix single-configuration build from the extracted directory, run

```sh
cmake -S Converseen -B build -DUSE_QT6=ON
cmake --build build
CONVERSEEN_IMAGE_GENERATOR="$HOME/PixelStudio/generate.py" ./build/converseen
```

Generate adds the new image to the conversion list. Select it, choose an output format and folder, then convert.

## nomacs

[Download nomacs source](https://github.com/blovett80/pixel-creative-plugins/releases/download/view-v0.1.0/nomacs-pixel-media.zip). Follow the bundled nomacs/README.md to install dependencies and build the desktop application. In the same terminal, run the following command and then start the compiled executable.

```sh
export NOMACS_IMAGE_COMMAND="\"$(command -v python3)\" -I -X utf8 \"$HOME/PixelStudio/generate.py\""
```

The command above uses a POSIX shell. On Windows set `NOMACS_IMAGE_COMMAND` to a quoted absolute path to python.exe, followed by `-I -X utf8` and the quoted absolute path to generate.py. The new build accepts any trusted executable that prints an absolute path to a local image. Older previews used `NOMACS_IMAGE_GENERATOR` with just the script path and **File → Generate image**.

The generated image opens through the new-tab loader. Save edited copies under a separate name to preserve the original.

## Checks

Both Qt 6 applications built on macOS. Offscreen checks used simulated PixelDojo and PixelRouter responses and verified a conversion row or a loaded 80 × 40 image. They also checked cancellation, a failed process, an invalid output path and a normal launch without a configured generator. Tests did not use paid calls. The nomacs test build omitted optional RAW, TIFF, OpenCV, plugins and translations.
