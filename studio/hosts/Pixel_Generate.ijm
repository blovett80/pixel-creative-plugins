python = "python3";
if (startsWith(getInfo("os.name"), "Windows")) python = "python";
folder = getDirectory("home") + "PixelStudio" + File.separator;
result = replace(exec(python, "-I", folder + "generate.py"), "[\\r\\n]+$", "");
if (result == "") exit();
if (!startsWith(result, folder) || !matches(File.getName(result), "pixel-[a-f0-9]{32}[.](jpg|png|webp)") || !File.exists(result)) exit("Check the Python installation and saved file.");
open(result);
rename("Illustration - " + File.getName(result));
