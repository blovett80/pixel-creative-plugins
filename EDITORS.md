# Pixel Media for creative editors

[Download the editor packages](https://github.com/blovett80/pixel-creative-plugins/releases/tag/editors-v1.1.0). These are independent previews. Use a duplicate project when testing. Marketplace availability depends on each editor’s review.

## Adobe Express

Adobe confirmed the free importer was submitted for review. It requires no API key. The ZIP is an Adobe Express developer package. In the Express add-on development dashboard use your own private development project to test the ZIP. If the marketplace listing is available, open it from Add-ons inside a design.

1. Choose a built-in landscape or a local PNG, JPEG, WebP or MP4 up to 64 MB. For a supported PixelDojo or PixelRouter image, you can also paste the HTTPS result URL or completed job JSON. Never paste credentials.
2. Check the preview and choose **Add to design**. For an image you can also choose **Add palette** to insert a color strip. The panel shows the hex values.
3. If the link expired or blocks browser access, download the original and select the file. Media you insert is shared with Adobe. The panel processes colors locally and makes no generation requests.

## Desktop generator

Extract Pixel-Media-Desktop.zip and keep its files together. Open a terminal there and run `node create.mjs` using Node.js 22 or later. Choose **sample** first to write a test still under PixelStudio in your home folder. Keep this folder in place because projects may reference the originals.

For generation, configure PIXELROUTER_API_KEY or PIXELDOJO_API_KEY in your environment. Choose image, video, edit, animate, upscale or resume. A Router test key can simulate text generation. Edit, animate and upscale send a public HTTPS reference image URL to the chosen provider. Only share media you are authorized to use. Upscale targets 4 megapixels. Live generation requires typing PAY. PixelRouter caps each still at USD 0.25 and each clip at USD 2. PixelDojo charges credits at its own model rate. Save the printed job ID to resume. Check provider activity after timeouts to avoid duplicate charges.

### After Effects

Use File → Scripts → Run Script File and select PixelMedia.jsx, or install it in Scripts/ScriptUI Panels and restart. Import the latest image or video, or pick a saved file. An active composition gets a new layer. Otherwise, the item goes into the project.

### DaVinci Resolve

Install PixelMedia.py under Fusion/Scripts/Utility in your Resolve user support directory. Restart Resolve, open a project and choose Workspace → Scripts → PixelMedia. The script adds the newest marked file to the current media pool. Requires a compatible Python 3 scripting environment.

### OBS Studio

Open Tools → Scripts, add PixelMedia.lua and choose a latest-result button. Stop recording and streaming first. The new source starts hidden. Check its properties and audio before making it visible.

### Final Cut Pro

On macOS install Python 3.9 or newer and ffprobe from FFmpeg. Run `python3 finalcut.py` for the latest result or `python3 finalcut.py "/path/to/clip.mp4"`. Import the printed FCPXML 1.10 file through File → Import → XML. It describes an event containing the saved asset. Use JPEG or PNG for stills. No Final Cut extension is installed.

## Other editors and updates

Use the independent CCX installers for Photoshop and Premiere Pro. Add a public image URL to edit a still or animate it in Premiere. Select still mode and check Upscale for 4 MP. Sketch offers image editing and upscaling in its frame menu. The same reference sharing and billing conditions apply. Sketch checks its appcast. [Blender](BLENDER.md) has an optional repository. For other direct downloads, follow GitHub releases and replace the files manually. Marketplace updates follow their respective approval processes.

[Canva and Figma development setup](DEVELOPMENT.md) · [Report a problem](https://github.com/blovett80/pixel-creative-plugins/issues)

OBS 33.0.3 on Apple silicon created hidden image and video sources in a private scene using the native libraries. The frontend controls were simulated. See tests/obs_native.py. Host calls were simulated for After Effects, Resolve and Express. JPEG, MP4 and a portrait clip with stereo audio all produced XML that passed Apple’s FCPXML 1.10 DTD. Final Cut Pro import still needs in-app verification. Verify imports in your editor before production use. No paid API calls were used in these checks.
