# WordPress and WooCommerce
[Download the plugin ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/commerce-v0.2.1/pixel-media.zip)

Install once in **Plugins → Add Plugin → Upload Plugin**, then activate. Use HTTPS and PHP 7.4 or newer. Users need upload permission and their own provider key. No WooCommerce dependency for standalone WordPress.

## WordPress
Open **Media → Generate image**. Pick PixelDojo or PixelRouter, paste your matching API key, enter a prompt and choose the aspect ratio. Generate one image and review the Media Library preview. Use Edit to set alt text. Insert through the usual media picker.

## WooCommerce
Open a product in the classic product editor and expand **Generate product image**. Use the same controls, then select **Set product image**. Check the preview before saving the product. Use **Add to product gallery** to append the generated image without replacing earlier entries. Existing files are retained. For other product editors, generate under Media first.

## Privacy and costs
Your trusted WordPress server handles the key, prompt, aspect ratio and job ID and sends them to the selected service when you generate or resume. This plugin does not persist the key. Keep debug and request-body logging off. Images in uploads may be public even before publishing the product. Use only content you can share.

- [PixelDojo](https://pixeldojo.ai) uses P-Image at the current credit rate.
- [PixelRouter](https://pixelrouter.ai) uses automatic routing, with a $0.25 ceiling per image. A pr_test_ key returns sample media.
- Keep your job ID. Resume checks the selected account and imports the finished file again without a new generation. If no ID returns, check account activity before retrying. Supported downloads are PNG, JPEG and WebP from the providers' supported hosts up to 32 MB, the site's upload limit and 32 megapixels.

## Local smoke test
Tested with PHP 8.3, WordPress 7.2 and WooCommerce 11.4.1 using simulated provider responses. On an isolated local WordPress Playground at http://127.0.0.1:9483 with auto-login, activate both plugins. Copy tests/mock.php to wp-content/mu-plugins and blender/sample.jpg from this repo alongside it as test.jpg. With Chrome and playwright-core installed run node tests/test.cjs. Never install the test fixture on a real site. Only pixel-media/ ships.
