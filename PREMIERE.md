# PixelDojo and Pixel Router Video

[Version 1.1 reference image and upscale controls](EDITORS.md#other-editors-and-updates)

Create a clip or still, save it and import it into a Premiere project. The panel requires Premiere 25.6 or later. Installation is free. Live generation is paid.

## Getting started

Open a project, then open PixelDojo and Pixel Router Video from Plugins. Choose **Import offline sample clip** and select a destination folder. The panel saves and imports a previously generated five-second MP4. This requires no account, network request or payment.

Choose the service and output type. Enter a [Pixel Router sandbox key](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) for simulated results or a [PixelDojo API key](https://pixeldojo.ai/api-platform/api-keys) for paid results. Enter a prompt and select framing. Live Router requests are capped at USD 2 per clip or USD 0.25 per image. PixelDojo bills credits at [published rates](https://pixeldojo.ai/api/v1/models) for P-Image or five seconds of 720p P-Video. Confirm each paid generation.

Choose Generate and import. Pick a permanent folder before submission. Keep the media there so links stay intact. If you change projects before import, look for the saved file in the chosen folder and import it manually.

For interruptions, use the same service, format, API key and job ID with Resume. Check provider activity before retrying a submission. Closing the panel cannot cancel billing. For unsupported media domains or results exceeding 128 MB for MP4 or 32 MB for still images, use the provider dashboard.

## Privacy

The plugin reads the active project and bin for import. It does not upload your project, timeline or footage. The selected service receives the prompt, settings and key over HTTPS and may use downstream model operators. Status checks send the key and job ID. Media downloads do not receive the API key. Files are saved to your chosen folder. The plugin does not retain keys for reuse or collect analytics.

[PixelDojo privacy](https://pixeldojo.ai/privacy) · [Pixel Router privacy](https://pixelrouter.ai/privacy)

## Service terms

Read the terms of the service you use before connecting. [PixelDojo terms](https://pixeldojo.ai/terms) · [Pixel Router terms](https://pixelrouter.ai/terms) · [Plugin license](LICENSE)

## Support

Contact support@pixeldojo.ai or [report an issue](https://github.com/blovett80/pixel-creative-plugins/issues). Include your host and plugin versions. Never include keys or temporary media URLs.
