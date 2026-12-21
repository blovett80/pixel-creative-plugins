# Pixel Media for Pinta

[Download the independent preview](https://github.com/blovett80/pixel-creative-plugins/releases/download/desktop-paint-v0.1.0/pinta-pixel-media.zip)

1. Use desktop Pinta 3.1.2 with add-in support and Python 3.11 with Tk. Sandboxed installations may block launching the companion. Verify that running `python3 -m tkinter` opens a window (use `python` on Windows). If Pinta cannot find Python, set `PIXELSTUDIO_PYTHON` to the absolute path of a trusted interpreter before launching Pinta.
2. Extract the ZIP and copy the PixelStudio folder into your home directory. The script must be at `~/PixelStudio/generate.py`. If you already use Pixel Studio, back up your script first and keep any generated files.
3. In Pinta open Add-ins → Add-in Manager and install PixelMedia.0.1.0.mpack from file. Enable Pixel Media and restart if prompted.
4. Choose Add-ins → Generate Image with Pixel Media… and follow the dialog. The command is hidden while busy. The result opens as a new document. Use Save As for edits.

Choose PixelDojo (P-Image at the current credit rate) or PixelRouter (auto, USD 0.25 maximum per image). Enter the matching key, describe the image, select the ratio and confirm. A PixelRouter pr_test_ key uses sandbox samples. The selected provider receives your key, prompt and ratio. No source document or selected image is uploaded. Keys are in memory only.
Keep your job ID to resume an interrupted request. Check account activity before trying again.

## Building

From this directory run `dotnet build -c Release -p:PintaDir=/absolute/path/to/PintaAssemblies` with .NET 8 and Pinta 3.1.2, then `mautil pack bin/Release/net8.0/PixelMedia.dll` with Mono.Addins 1.4.2-alpha.4. Concatenate ../blender/media.py and ../studio/generate.py in that order into PixelStudio/generate.py. Disable or uninstall through Add-in Manager.
