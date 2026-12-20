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

[Download for LazPaint](https://github.com/blovett80/pixel-creative-plugins/releases/download/raster-v0.1.0/lazpaint-pixel-import.zip). With Python scripting enabled, place layer_import_pixel.py in the scripts directory alongside the bundled scripts and restart. Run the layer import script on an open image, then paste the image URL. Wait for the download to finish. The temporary file is removed after import.

## Verification

Run `python -m unittest test_pixel_result` in this folder. For the SVG test install inkex and run `python -m unittest test_svg`. Rebuild the ZIPs with `python build.py /path/to/output`. The download code was checked with public images. The SVG path was tested using inkex, and LazPaint scripting was tested with simulated editor replies. Full desktop UI verification remains pending.

[Help and contact](https://pixeldojo.ai/integrations/support)
