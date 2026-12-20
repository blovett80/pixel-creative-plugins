# CMS image generation
[Download the CMS ZIP](https://github.com/blovett80/pixel-creative-plugins/releases/download/cms-v0.1.1/pixel-cms.zip)


Independent source previews for self-hosted Directus 11 and Strapi 5. Use a development install first. Node 22 and HTTPS are recommended. No hosted tenant was changed.

## Directus
Copy both folders inside directus into the server's extensions directory. Restart Directus, enable both local extensions and show **Pixel Media** in the module bar. A signed-in app user is required. Grant create permission on files only to roles that should upload. Previews are requested through the endpoint extension. Saving uses the current session and the Directus files API.

## Strapi
Copy strapi/pixel-media into src/plugins/pixel-media. Merge the following entry into the object returned from config/plugins.js or config/plugins.ts. Rebuild the admin and restart the server. Open **Pixel Media** in the sidebar. The image route requires a signed-in administrator. Saving uses the administrator's Upload plugin permissions.

```js
'pixel-media': {enabled: true, resolve: './src/plugins/pixel-media'}
```

## Using either module
Choose the provider, paste your matching key and enter a description. Generate one image. Review the preview before saving it to the media library. Your CMS forwards the prompt, selected ratio and key to the provider and downloads the result. Only install on a trusted server with request logging of secrets and bodies disabled. Your key is never written to the plugin database. PixelDojo uses credits at P-Image rates. PixelRouter enforces USD 0.25 maximum per image. Its test keys return samples. Use only prompts and media you have rights to share.

Save the job ID before leaving. Resume uses the existing job without a new generation. Check account activity if submission times out. Results are limited to 12 MB JPEG, PNG or WebP from supported provider hosts. Live PixelRouter jobs may download images directly from Runware, Pruna, WaveSpeed or a designated CloudFront distribution. Downloads omit API keys and reject redirects. Saved assets may be public.

## Build and validation
Run `python3 build.py /path/to/output` from this folder. Extract pixel-cms.zip and run `node --test test.cjs` with PIXEL_CMS_DIR set to the extracted folder. Tests cover backend guards, submission, retrieval and the cost ceiling with fixtures. Validate on the target CMS version before deploying. These are local packages outside the official marketplaces.
