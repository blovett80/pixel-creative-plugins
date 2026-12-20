# Desktop generation previews

[Download ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/studio-v0.1.1/pixel-desktop.zip) · [Browser panel](../webstudio/README.md) · [WordPress and WooCommerce](../wordpress/README.md)

These are experimental host commands. Each launches a separate local Python dialog and waits while you create or recover an image. Save your work first. Some editors will be unresponsive until the dialog closes. Use only trusted projects and a trusted Python executable on your application PATH.

1. Unzip. Copy the **PixelStudio** folder to your home directory, so the file is **~/PixelStudio/generate.py**. If the folder exists, add only generate.py. Keep the folder private. Install Python 3.10+ with Tk and HTTPS certificates. Check that your editor can find python3 on macOS/Linux or python on Windows. Run `python3 -I ~/PixelStudio/generate.py` to check the dialog, then close it without submitting. On Windows run `python -I "%USERPROFILE%\PixelStudio\generate.py"` in cmd. No server or background process is needed.
2. Install just the desired command below. Choose PixelDojo (P-Image at the current credit rate) or PixelRouter (auto, USD 0.25 maximum per image). Enter the matching key, describe the image, select the ratio and confirm. A PixelRouter pr_test_ key uses sandbox samples. The selected provider receives your key, prompt and ratio. No source document or selected image is uploaded. Keys are in memory only.
3. Keep the job ID to resume after interruptions. Check account activity before submitting again. Output is kept in ~/PixelStudio. The plugins can link these files, so keep them in place. Some apps cannot load WebP. Convert the saved file manually in that case. The generated files can contain metadata.

## Commands

| Application | Install and use |
|---|---|
| Godot 4 | Merge godot/addons into the project, enable Pixel Media under Project Settings → Plugins. Project → Tools → Generate Pixel Media Image copies to res://. |
| Unity | Put PixelMedia.cs in Assets/Editor. Tools → Pixel Media → Generate Image copies PNG/JPEG to Assets. |
| Tiled 1.11+ | Put pixel-tiled.js in the user extensions folder, reload scripts, open a tile map and use the Map menu to link an image layer. |
| FreeCAD | Run FreeCAD.FCMacro in an open document with Image::ImagePlane support. Creates a 100 mm wide reference plane. |
| SketchUp desktop | Put PixelMedia.rb in the user Plugins folder if unsigned local plugins are allowed. Restart and use Extensions → Generate Pixel Media Image. Places at the origin in the active context. |
| Krita 5 | Copy the contents of krita into pykrita under the resources folder. Enable Pixel Media Generator in Python Plugin Manager, restart and use Tools → Scripts to open a document. |
| GIMP 3 | Copy gimp/pixel-generate into your plug-ins folder. Ensure pixel-generate.py is executable. Restart, open an image and use File → Create for a new layer. |
| Inkscape | Copy both files in inkscape to User extensions, restart, use Extensions → Images and Apply to embed a bitmap. |
| LazPaint | Install layer_generate_pixel.py under scripts and use Layer to add a layer. |
| Scribus | Open a document and run Scribus.py from Script → Execute Script to create a linked image frame. |
| ImageJ / Fiji | Run Pixel_Generate.ijm from Plugins → Macros to open a labeled illustration. Never use generated images as experimental data. |
| darktable | Install generate_pixel.lua under lua/contrib and enable in script_manager. Assign the generate Pixel Media image shortcut. Check the PixelStudio film roll. |
| digiKam | POSIX with Pillow. Batch Queue Manager → Custom Script. Paste digikam.sh, choose PNG and a separate destination album with unique names. Test with one disposable input. One dialog per queue item. The generated image replaces the queue output. |
| RawTherapee | POSIX with rawtherapee on PATH. Configure the absolute executable rawtherapee.sh as an external editor, then send a photo there. The photo is ignored. The generated still opens separately in RawTherapee. |

## Verification

Build with `python3 build.py pixel-desktop.zip`. Preview commands are independent of host vendors. The host APIs, installation paths and packaging vary across versions. Test with a sandbox key first. No store approval or live generation tests are implied.

## Tiled

Use the **v0.1.1** desktop ZIP or later. Open Edit → Preferences → Plugins → Open to locate the extensions folder. Copy pixel-tiled.js into it and follow step 1 for the dialog. Restart Tiled. In an open map choose Map → Generate Pixel Media Image. The action links a new image layer without sending map data to a provider. Move or copy the linked file into your project and adjust the layer source before sharing your map. This command was tested in Tiled 1.12.2 using a local image in place of the generation dialog.
