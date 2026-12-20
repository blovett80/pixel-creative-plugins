# Pixel Media editor previews

Choose image, edit, upscale, video or animate in the browser panels. Edit, upscale and animate send a public HTTPS image URL to the provider. Video placement depends on editor support, account permissions and browser access to the clip. They are development packages for testing, with no store approvals or assigned store IDs. They do not require a Pixel Studio desktop installation. The design itself stays with the editor. Your prompt and format are sent to the selected service. Image bytes are delivered to your editor and may sync with its cloud.

## Photoshop

Open the photoshop folder in Adobe UXP Developer Tool by adding manifest.json. Load the panel in Photoshop 24.2 or later with developer mode enabled. The manifest ID is for local development. The panel uses the provider APIs directly. Select a service, enter an API key, type a prompt, choose a frame and click Generate. Live requests need the checkbox. The result opens as a new document. Save it separately. Resume checks the displayed receipt instead of starting another generation. Re-enter the key each time.

## Figma, FigJam and Canva

These previews use Node.js 20 or later on the same computer. Only the helper receives API keys. Do not enter an API key in the session-code field.

1. Set PIXELROUTER_API_KEY or PIXELDOJO_API_KEY in your terminal environment using your normal secret manager. Start with a [Pixel Router sandbox key](https://pixelrouter.ai/dashboard?mode=sandbox&tab=keys) for sample media and simulated billing.
2. From the folder containing helper.mjs run `node helper.mjs`. Keep the terminal open. The helper listens only on 127.0.0.1 port 4819. Keep the session code private. Anyone with that code and local access may use the configured provider accounts. Ctrl+C ends the session. Job IDs are printed locally for recovery.
3. In Figma desktop create a local development plugin and preserve the assigned id when merging the fields in figma/manifest.json. Copy code.js and ui.html alongside the manifest. Run from Plugins → Development. The image is inserted as a rectangle with an image fill.
4. For Canva, create an app in the Developer Portal with design editing and asset upload permissions. Load canva/dev.js (canva/app.js in v0.1.0) as the development bundle. Use a fixed-layout design in Preview. The app uploads the generated image to the Canva asset library, marks it as AI-generated and inserts the resulting reference.
5. Enter the helper's session code, choose the provider, and generate. Local network access must be available to the development iframe. Host policies, browser restrictions or image limits may block local previews. Use the job ID to resume after fixing a connection problem. Do not resubmit blindly.

## Costs and restrictions

Live generation through the helper requires both PIXEL_ALLOW_LIVE=yes when starting it and approval for each generation in the editor. Pixel Router Auto uses two quotes and caps each still at USD 0.25 and each video at USD 2. PixelDojo P-Image bills credits at the [published rate](https://pixeldojo.ai/api/v1/models), independently of the Router cap. A live job can incur charges even if the editor fails to import it. The Photoshop panel and helper accept downloads only from pixelrouter.ai, pixeldojo.ai, temp.pixeldojo.ai and cdn.pixeldojo.ai. If a result uses a different supplier hostname, retrieve it through the provider dashboard. The helper accepts up to 32 MiB for a still or 128 MiB for a clip.

SDK type checks and simulated editor tests passed. Native app sessions, live API calls, and marketplace packaging remain unverified. The localhost workflow is for development. Public web editor distribution needs a production connection and vendor review.

[Source and support](https://github.com/blovett80/pixel-creative-plugins) · [PixelDojo privacy](https://pixeldojo.ai/privacy) · [Pixel Router privacy](https://pixelrouter.ai/privacy)
