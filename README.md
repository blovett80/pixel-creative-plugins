# Pixel Media

Generate still images with PixelDojo or Pixel Router inside your design tool. Bring your own provider account. These are independent community integrations.

## Sketch for macOS

[Download the Sketch plugin](https://github.com/blovett80/pixel-creative-plugins/releases/latest/download/PixelMedia.sketchplugin.zip). Unzip it, double-click PixelMedia.sketchplugin, and open a Sketch document.

1. Choose **Plugins → Pixel Media → Generate Image**. Select a service and frame. Enter a prompt and your API key.
2. Start with a [Pixel Router sandbox key](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) for simulated results. Live keys spend real funds. Auto routing quotes the chosen model twice and caps each image at USD 0.25 or the first quote, whichever is lower. [PixelDojo](https://pixeldojo.ai/api-platform/api-keys) uses P-Image at the [current credit rate](https://pixeldojo.ai/api/v1/models). The Router cap applies only to Router.
3. Click Generate to submit once. The result becomes an image layer on the original page. Select a top-level layer before generating to place the new layer alongside it.
4. **Resume Last Image** checks a saved receipt without starting a new job. Enter the same key. Check your account before retrying after a lost network response.

The plugin sends the prompt and settings directly to the chosen service. It never uploads the document. Only the last service name and job ID are saved in Sketch settings. Keys are entered in a password field each run. The download uses a separate request without the API key. See [PixelDojo privacy](https://pixeldojo.ai/privacy) and [Pixel Router privacy](https://pixelrouter.ai/privacy).

## Development

Run `node build.mjs` to refresh the bundled client and `node --test tests/*.test.cjs` to test. The Sketch tests simulate the native host and provider APIs. This preview has not been tested inside Sketch or with paid generation. Report issues without keys or signed media URLs at https://github.com/blovett80/pixel-creative-plugins/issues.
