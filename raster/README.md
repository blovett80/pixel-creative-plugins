# Pixel Image Import

Download a finished PixelDojo or PixelRouter image into your editor. These independent preview extensions do not generate images, spend credits, upload your canvas or require a key. Keep private result links and job files private. Only use results you have permission to download.

Choose a direct image link for GIMP or LazPaint. Krita also accepts a completed job copied as JSON. Inkscape takes the saved JSON file. A completed job uses the first entry in `output.images` for PixelDojo or the `output` string for PixelRouter. A sample for testing with a public photo is below.

```json
{"status":"completed","type":"image","output":"/media/character.jpg"}
```

The equivalent direct link is [a public JPEG](https://pixelrouter.ai/media/character.jpg). The provider receives an HTTPS request for the image, including any query string. The extension sends no cookies, account credentials or other job fields. It accepts PNG, JPEG and WebP up to 32 MiB from pixeldojo.ai, cdn.pixeldojo.ai, temp.pixeldojo.ai or pixelrouter.ai. Redirects and other hosts are declined. If an image has expired, uses another host or cannot be decoded, download it from your account and open it locally.

## GIMP 3

[Download for GIMP 3](https://github.com/blovett80/pixel-creative-plugins/releases/download/raster-v0.1.0/gimp-3-pixel-import.zip). Extract the pixel-import folder into the user plug-ins directory listed in Preferences → Folders → Plug-ins. Keep the Python files together. On Linux and macOS ensure pixel-import.py is executable. Restart GIMP with Python plug-in support. Open a document, then use File → Create → Import PixelDojo or PixelRouter Image. Paste the image URL and choose Import. The image becomes a new layer at its original size.

## Krita

[Download for Krita](https://github.com/blovett80/pixel-creative-plugins/releases/download/raster-v0.1.0/krita-pixel-import.zip). In Krita 5 with Python and PyQt5, use Tools → Scripts → Import Python Plugin from File and select the ZIP. Enable Pixel Image Import in the Python Plugin Manager and restart. Use Tools → Scripts → Import PixelDojo or PixelRouter Image. Paste the image link or completed result. Save the new document to keep it.

## Inkscape

[Download for Inkscape](https://github.com/blovett80/pixel-creative-plugins/releases/download/raster-v0.1.0/inkscape-pixel-import.zip). Extract the INX and both Python files together into a folder under User extensions shown in Preferences → System. Restart Inkscape. Select a layer and use Extensions → Images → Import PixelDojo or PixelRouter Image. Choose the completed .json file and click Apply. The image is embedded inside a 300 × 300 box with proportions preserved. Resize and position it with the selector.

## LazPaint

[Download for LazPaint](https://github.com/blovett80/pixel-creative-plugins/releases/download/lazpaint-v0.1.1/lazpaint-pixel-import.zip). With Python scripting enabled, place layer_import_pixel.py in the scripts directory alongside the bundled scripts and restart. Run the layer import script on an open image. Keep script checks enabled. LazPaint may ask for permission to use the Python HTTP and URL modules. If you trust the script, confirm and paste the image URL. LazPaint removes the temporary file after import.

## Verification

Run `python -m unittest test_pixel_result` in this folder. For the SVG test install inkex and run `python -m unittest test_svg`. Rebuild the ZIPs with `python build.py /path/to/output`. The download code was checked with public images. The SVG path was tested using inkex, and LazPaint was tested on macOS using the desktop app with script checks enabled.

[Help and contact](https://pixeldojo.ai/integrations/support)

## Saving a local result

The next three tools use a shared local folder so the editor never needs network access. Download the appropriate ZIP below and unzip it. Install Python 3, open a terminal in the extracted directory, and save a completed image job as result.json there. Run this command in Terminal or Windows Command Prompt.

```sh
python3 save_result.py < result.json
```

Use `py` in place of `python3` on Windows if needed. For a free test, copy the sample JSON at the top of this page. The helper downloads the finished image and writes a new file in PixelStudio under your home folder. It updates latest-image.txt with just the filename. Existing files stay on disk. The scripts also work with images saved there by Pixel Studio. Keep that folder private and use only trusted files. Importing an image can include any metadata present in the downloaded file.

## darktable

[Download the darktable handoff](https://github.com/blovett80/pixel-creative-plugins/releases/download/handoff-v0.1.0/darktable-pixel-handoff.zip). With darktable Lua scripts installed, copy import_pixel_result.lua into the contrib folder, enable it in script_manager and assign a key to **import latest Pixel Studio image**. Save a result as above, then use the shortcut. Look in the PixelStudio film roll if your current collection hides it. Keep the original file in place. The Lua script uses GPL-2.0-or-later. The helper uses MIT. Tested with a real Lua runtime, simulated darktable API and two public images.

## Scribus

[Download the Scribus handoff](https://github.com/blovett80/pixel-creative-plugins/releases/download/handoff-v0.1.0/scribus-pixel-handoff.zip). Save a JPEG or PNG with the helper. In an open document, choose Script → Execute Script and select place_scribus.py. The script creates a new proportional image frame on the current page. Keep the downloaded file with the project when archiving it. The script has been checked with simulated Scribus commands. Desktop verification is pending.

## ImageJ

[Download the ImageJ handoff](https://github.com/blovett80/pixel-creative-plugins/releases/download/handoff-v0.1.0/imagej-pixel-handoff.zip). Save a JPEG or PNG with the helper, then use Plugins → Macros → Run and choose Pixel_Result.ijm. The image title starts with “Illustration” to distinguish it from experimental data. Use generated illustrations only for explanatory graphics. Tested with the ImageJ 1.54p batch runner.
