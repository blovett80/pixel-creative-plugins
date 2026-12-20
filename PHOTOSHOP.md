# PixelDojo and Pixel Router for Photoshop

[Version 1.1 reference image and upscale controls](EDITORS.md#other-editors-and-updates)

The panel generates still images from text. It opens each result in a new document, leaving your current document unchanged. Use Photoshop 24.2 or later. The app is free to install. Live generation is a paid service.

## Getting started

1. Open the panel from Plugins. Choose **Open offline example** to try the image-opening workflow without signing in or spending credits. The included image was generated previously using Pixel Router.
2. Choose Pixel Router or PixelDojo and enter an API key for that service. A website password is not an API key. [Pixel Router test keys](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) use simulated funds and return prerecorded samples. [PixelDojo keys](https://pixeldojo.ai/api-platform/api-keys) require credits.
3. Describe your image and choose landscape, square or portrait. Live Pixel Router requests are limited to USD 0.25 per image. PixelDojo charges [P-Image credits](https://pixeldojo.ai/api/v1/models) separately. Select the paid request checkbox only if you agree to the cost. Choose **Generate image** and save the document when it opens.
4. For interruptions, use the same key and the original job ID with **Resume**. Check your provider activity before retrying. Closing the panel does not cancel a job. If the result exceeds 32 MB or comes from an unsupported hostname, download it from the provider's dashboard.

## Privacy

The offline example requires no request to the provider. When generating, the panel sends your prompt, API key, framing and request settings to the selected provider over HTTPS. Status checks send the key and job ID. The provider may route work to external model operators. The plugin downloads results without sending the API key to the media host. It writes the image to Photoshop's temporary storage and requests deletion after opening. The panel does not upload your document, store your key for reuse, or collect analytics. Do not include sensitive information in prompts.

[PixelDojo privacy policy](https://pixeldojo.ai/privacy) · [Pixel Router privacy policy](https://pixelrouter.ai/privacy)

## Service terms

Use of each service is subject to its applicable terms. Read the [PixelDojo terms](https://pixeldojo.ai/terms) or [Pixel Router terms](https://pixelrouter.ai/terms) before connecting. The plugin source is available under the [MIT license](LICENSE).

## Support

Contact support@pixeldojo.ai or [open an issue](https://github.com/blovett80/pixel-creative-plugins/issues). Include the plugin version and Photoshop version. Never share API keys, personal information or signed result URLs.
