# PixelDojo and PixelRouter result importer

[Watch the illustrated walkthrough](https://github.com/blovett80/pixel-creative-plugins/blob/main/browser/Walkthrough.mp4)

Use an existing result without giving the editor an API key. Pick a sample or choose a downloaded PNG, JPEG or WebP (16 MB maximum). To load a hosted result, paste a direct image link or the completed job JSON from PixelDojo (output.images[0]) or PixelRouter (output). An image URL may grant access to private media. Only use your own results. Never paste credentials or share private links. A browser may block downloads from the provider. In that case use a local file. Processing resizes the image to a maximum of 2048 pixels on the long side. Canva also limits the encoded image to 10 MB.

## Canva

[Download the Canva developer build (0.2.3)](https://github.com/blovett80/pixel-creative-plugins/releases/download/canva-import-v0.2.3/Canva-Pixel-Import.zip). This build includes updated panel spacing, inline validation and an accessible list of colors.

The Canva app is called Pixel Dojo Palette. The developer preview is available while marketplace approval is pending. The published source bundle and UI strings are under browser/dist/canva. Developers can upload app.js and strings.json in their own Developer Portal app with the Design Editor intent and write permissions for design content and private assets. In a fixed-size design, select a sample, then add the image or a separate color strip. The standalone build does not run paid models or use the optional local development helper.

## Figma and FigJam

Unzip the preview. In Figma desktop use Plugins → Development → Import plugin from manifest and select manifest.json. If Figma requires an assigned ID, create a development plugin first and retain its generated id when copying the manifest fields and two build files into its folder. Run PixelDojo + PixelRouter from the Development menu. Select a sample, file or result. Insert the image or add individual, editable color swatches. Figma and FigJam have simulated host coverage only. No Community listing yet.

## Privacy and support

The app extracts colors in memory. Local files and samples need no external provider request. Loading a URL requests the image from pixelrouter.ai, pixeldojo.ai, temp.pixeldojo.ai or cdn.pixeldojo.ai with browser credentials omitted. The provider receives ordinary request metadata such as your IP and the requested URL. Inserting artwork shares it with the editor under its storage and sharing policies. Canva uploads to your library. Use only content you can share. Contact support@pixeldojo.ai without including secrets or private media.

[PixelDojo privacy](https://pixeldojo.ai/privacy) · [PixelRouter privacy](https://pixelrouter.ai/privacy) · [PixelDojo terms](https://pixeldojo.ai/terms) · [PixelRouter terms](https://pixelrouter.ai/terms)
