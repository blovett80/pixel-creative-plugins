// ImageJ 1.x / Fiji. This opens an illustration, not experimental data.
folder = getDirectory("home") + "PixelStudio" + File.separator;
marker = folder + "latest-image.txt";
if (!File.exists(marker)) exit("Save a Pixel Studio result first.");
name = replace(File.openAsString(marker), "\\s+$", "");
if (!matches(name, "[a-zA-Z0-9_-]+[.](jpg|jpeg|png)"))
    exit("Expected a local JPEG or PNG from Pixel Studio.");
if (!File.exists(folder + name)) exit("The saved image is missing.");
open(folder + name);
rename("Illustration - " + name);
