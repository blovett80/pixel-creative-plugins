=== Pixel Media for PixelDojo and PixelRouter ===
Tags: image generation, media library, product images, woocommerce
Requires at least: 6.2
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 0.2.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Generate images with your own PixelDojo or PixelRouter account in the Media Library or the classic WooCommerce product editor.

== Description ==

Choose a provider, enter a description and aspect ratio, confirm the cost and review the resulting Media Library attachment. Set a product image or add a gallery entry, then save the product separately. WooCommerce is optional.

= External services =

On Generate, your site sends the selected service your API key, prompt and ratio to create one image. PixelRouter also receives quote requests. Status checks and Resume send the key and job ID to the same service. Your site downloads the resulting image from provider storage, including Runware, Pruna or WaveSpeed delivery URLs for live PixelRouter jobs. Downloads do not include the API key. This plugin does not store API keys. Use HTTPS, avoid request body logging and remember that files saved to uploads can be public.

* PixelDojo requires a key and charges credits for P-Image. [Terms](https://pixeldojo.ai/terms) and [privacy](https://pixeldojo.ai/privacy-policy).
* PixelRouter uses automatic routing and a maximum of USD 0.25 per image. Test keys return samples. [Terms](https://pixelrouter.ai/terms) and [privacy](https://pixelrouter.ai/privacy).

== Installation ==

1. Install the plugin ZIP and activate it.
2. Open Media > Generate image or edit a product in the classic editor. Upload permission is required.
3. Select the provider and use your own key. Keep the job ID for recovery. Check provider activity before submitting again after a connection error.

== Changelog ==

= 0.2.2 =
* Accept supported supplier image links for live PixelRouter jobs and keep sandbox downloads separate.

= 0.2.1 =
* Sanitize generation and resume fields directly after verifying the request nonce.

= 0.2.0 =
* Add generated images to the product gallery and guard against duplicate selection.

= 0.1.0 =
* Create attachments, resume jobs and set a product image.
