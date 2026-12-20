# Pixel Media
[Directus and Strapi plugins](cms/README.md) · [Activepieces automation](https://github.com/blovett80/activepieces-pixeldojo#readme)

[Generate in desktop editors](studio/README.md) · [Chrome side panel](webstudio/README.md)

[WordPress and WooCommerce generation plugin](wordpress/README.md)


[Import a finished image into GIMP 3, Krita, Inkscape, LazPaint, darktable, Scribus or ImageJ](raster/README.md) · [Download independent preview plugins](https://github.com/blovett80/pixel-creative-plugins/releases/tag/raster-v0.1.0)

[After Effects, DaVinci Resolve, Final Cut Pro, OBS Studio and Adobe Express](EDITORS.md) · [Editor downloads](https://github.com/blovett80/pixel-creative-plugins/releases/tag/editors-v1.1.0)

Generate, edit or upscale images with PixelDojo or Pixel Router. Supported video tools also create clips from text or animate a still. Use your own provider account for generation or try the bundled samples. These are independent community integrations.

## Blender

[Download Pixel Media for Blender](https://github.com/blovett80/pixel-creative-plugins/releases/download/editors-v1.1.0/pixel_media-1.1.0.zip) · [Installation, costs and tests](BLENDER.md)

Import local references and clips offline or submit and retrieve image and video jobs from either provider in the 3D Viewport sidebar.

## Photoshop and Premiere

[Download the independent Adobe preview installers](https://github.com/blovett80/pixel-creative-plugins/releases/tag/editors-v1.1.0). Download the CCX for your editor and double-click it with Creative Cloud Desktop installed. Use the Plugins menu to find the panel labeled Preview. Open the included offline example first. These builds have separate IDs from the pending Adobe Marketplace submissions. Remove the Preview if you later install a Marketplace edition.

- [Photoshop 24.2+](PHOTOSHOP.md) opens a generated image in a new document.
- [Premiere 25.6+](PREMIERE.md) saves a clip or still to your selected folder and imports it into the project.

Both use provider keys and require separate authorization for paid generation. Tests used simulated host and provider calls. Actual host installation and live generation have not been verified. The included screenshots show the panels in offline browser preview. The preview releases are independent of Adobe review.

## Sketch for macOS

[Download the Sketch plugin](https://github.com/blovett80/pixel-creative-plugins/releases/download/editors-v1.1.0/PixelMedia.sketchplugin.zip). Unzip it, double-click PixelMedia.sketchplugin, and open a Sketch document.

1. Choose **Plugins → Pixel Media → Generate Image**. Select a service and frame. Enter a prompt and your API key.
2. Start with a [Pixel Router sandbox key](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) for simulated results. Live keys spend real funds. Auto routing quotes the chosen model twice and caps each image at USD 0.25 or the first quote, whichever is lower. [PixelDojo](https://pixeldojo.ai/api-platform/api-keys) uses P-Image at the [current credit rate](https://pixeldojo.ai/api/v1/models). The Router cap applies only to Router.
3. Click Generate to submit once. The result becomes an image layer on the original page. Select a top-level layer before generating to place the new layer alongside it.
4. **Resume Last Image** checks a saved receipt without starting a new job. Enter the same key. Check your account before retrying after a lost network response.

The plugin sends the prompt, optional public reference image URL and settings directly to the chosen service. It never uploads the document. Only the last service name and job ID are saved in Sketch settings. Keys are entered in a password field each run. The download uses a separate request without the API key. See [PixelDojo privacy](https://pixeldojo.ai/privacy) and [Pixel Router privacy](https://pixelrouter.ai/privacy).

## Development

Run `node build.mjs` to refresh the bundled client and `node --test tests/*.test.cjs` to test. The Sketch tests simulate the native host and provider APIs. This preview has not been tested inside Sketch or with paid generation. Report issues without keys or signed media URLs at https://github.com/blovett80/pixel-creative-plugins/issues.

## Import existing results into Canva, Figma and FigJam

[Standalone preview downloads](https://github.com/blovett80/pixel-creative-plugins/releases/tag/import-v0.2.0) · [Setup and privacy](IMPORT.md)

Import an image from either service and extract up to five colors without a local helper or API key. Canva inserts a palette strip. Figma and FigJam create editable swatches. These are development builds for existing results.

## Generation previews for Figma, FigJam and Canva

[Development downloads](https://github.com/blovett80/pixel-creative-plugins/releases/tag/editors-v1.1.0) · [Setup, permissions and limitations](DEVELOPMENT.md)

Figma, FigJam and Canva use a local Node.js helper that keeps provider credentials outside the editor. Video insertion depends on host capabilities and account permissions. These independent developer builds need host validation. The Canva marketplace submission covers the separate image importer.

From the repository root run `node build.mjs` then `node --test tests/*.test.cjs`. In browser run `npm ci`, `npm test`, `npm run build` and `node --test *.test.mjs`. The helper test temporarily binds loopback port 4819.
