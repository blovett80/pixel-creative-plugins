# Pixel Media for Blender

[Download the extension ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/editors-v1.1.0/pixel_media-1.1.0.zip). In Blender 4.2 or newer, open Edit → Preferences → Get Extensions. Choose Install from Disk in the dropdown and select the ZIP without extracting it. Enable Pixel Media if prompted. In the 3D Viewport press N and select the Pixel Media tab.

## Repository updates

For Blender’s update checks, add `https://raw.githubusercontent.com/blovett80/pixel-creative-plugins/main/updates/index.json` as a remote extension repository and install from it. Use one installation method to avoid duplicate panels. Online access is required. The index includes archive size and SHA-256.

## Work offline

Choose **Import Reference or Clip** to open your own PNG, JPEG, WebP or MP4. You can also try **Insert Offline Sample**. Stills appear as reference empties at the 3D cursor and are visible in the viewport. Clips appear in the Movie Clip Editor’s data selector. Keep the source files alongside your project. Pack or save the bundled sample separately if you need it after removing the extension.

## Generate or check a job

1. With Blender online access enabled, choose PixelRouter or PixelDojo. Enter the corresponding API key. [PixelRouter sandbox keys](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) return prerecorded samples using simulated funds. [PixelDojo keys](https://pixeldojo.ai/api-platform/api-keys) use live credits.
2. For an existing job, enter the ID and skip to step 4. For a new image or clip, choose a format and enter a prompt. Live requests require explicit approval each time. PixelRouter quotes twice and limits spend to USD 0.25 per image or USD 2 per clip. PixelDojo uses P-Image or P-Video (5 seconds at 720p), billed separately at the [provider rate](https://pixeldojo.ai/api/v1/models).
3. Choose **Submit Generation** once. Keep the returned job ID. Blender may pause during network requests. If a submission times out, check the provider dashboard before retrying since the job may already be billed.
4. Select an output folder and choose **Check and Import**. If pending, check again later. Each successful import creates a separate local file. Clear the ID before a new generation. Use **Clear Key** after use.

For an edit or image-to-video job, provide a public HTTPS image URL with a live key. Choose Upscale in image mode to target 4 MP without a prompt. The optional URL, prompt and settings or job ID go to the selected provider. Scene contents stay local. Keys are held in session settings. Downloads use separate requests without API keys, restricted to pixelrouter.ai, pixeldojo.ai, cdn.pixeldojo.ai and temp.pixeldojo.ai. Other hosts, redirects and files over 32 MiB for stills or 256 MiB for video require manual retrieval. [PixelDojo privacy](https://pixeldojo.ai/privacy) · [PixelRouter privacy](https://pixelrouter.ai/privacy).

## Verification and licensing

Blender 5.3.1 validated the package. A separate Blender profile synchronized the public index and installed version 1.1.0. Background tests registered the packaged code, imported real image and movie files, checked offline behavior and simulated provider calls. The graphical installation flow, other Blender versions and paid generation remain unverified. This independent release is distributed under GPL-3.0-or-later with an MIT-licensed client. See the bundled license files.

Run the checks from the repository root with Blender on PATH and the ZIP path as the last argument.

```sh
blender -b --factory-startup --command extension validate pixel_media-1.0.0.zip
blender -b --factory-startup --offline-mode --python-exit-code 1 --python tests/blender.py -- pixel_media-1.0.0.zip
blender -b --factory-startup --online-mode --python-exit-code 1 --python tests/blender.py -- pixel_media-1.0.0.zip
```
