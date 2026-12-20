# Pixel Media Studio for Chrome

[Download the extension ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/cms-v0.1.0/pixel-web.zip)

1. Unzip into a folder you will keep. In Chrome 116+ open chrome://extensions, enable Developer mode and choose Load unpacked. Select the folder containing manifest.json. This preview is distributed independently.
2. Open an HTTPS destination, click the extension icon on that tab, choose a workflow and select PixelDojo or PixelRouter and enter your matching key. Generate and review the image in the side panel. Save the job ID to recover it if you close the panel.
3. Optionally add a file label or SKU. This changes the file name locally. Open the destination's upload form. Choose **Find upload fields**, verify the origin and field, then confirm sharing. Some sites immediately publish or submit selected files. Check the destination before proceeding. If the site uses an iframe, custom uploader or drag-only control, use **Save image** and upload manually.

The selected provider receives the prompt, aspect ratio and key. PixelDojo uses P-Image credits. PixelRouter is capped at USD 0.25 per image and supports test keys for sample images. Image bytes are fetched from supported provider domains. Keys remain in the extension's memory. Scanning reads labels of empty compatible file inputs on the active tab. Only the selected image file is transferred to that page after confirmation.

Workflow presets choose an aspect ratio and explain where to attach a file. **Append visual direction** adds optional editable text to the prompt. It does not read the current page. Always check the result against the real product or listing and verify resolution and print quality. Presets do not crop or upscale.

For Strapi or Directus you can also install the [local CMS extensions](../cms/README.md). This Chrome extension is a browser upload tool. Shopify product media, Akeneo and Pimcore assets, Strapi, Directus, Ghost, Postiz, Mixpost, Printful, Printify, Mautic, property listings and other web apps require testing against each site's current upload form. There are no marketplace approvals or platform-specific APIs in this ZIP.

Build from the repository root with `zip -j pixel-web.zip client.js webstudio/*.js webstudio/*.html webstudio/manifest.json`. Chrome for Testing ran both provider flows with fixtures and file-field selection on a local page.

Run `node webstudio/test.cjs /path/to/unpacked-extension` with playwright-core and Chromium installed. Set BIN to a Chrome for Testing executable if needed.
