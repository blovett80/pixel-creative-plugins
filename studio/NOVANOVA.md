# PixelRouter in NovaNova Studio

1. Install [NovaNova Studio from source](https://github.com/Swayingleaves/novanova-studio/blob/master/README.en.md) with the [Pixel Router channel](https://github.com/Swayingleaves/novanova-studio/pull/126) included.
2. In admin settings, add the Pixel Router channel. Use the official base URL `https://pixelrouter.ai/v1` and a test key first. Load a text-to-image or text-to-video model.
3. Set the model’s custom request body parameters to include a numeric dollar limit such as `{"max_cost":0.10}`. Defaults are USD 0.10 for an image and USD 0.80 for a clip.
4. Send a single text prompt. Test keys return sample media. A Live key can incur charges. Save the task ID for recovery and use the same environment to resume an interrupted task.

Reference inputs and batch jobs are unsupported by this channel.
