/* global Process, ImageLayer */
// Tiled 1.11+. Install the companion dialog in ~/PixelStudio first.
const pixelGenerateAction = tiled.registerAction("PixelMediaGenerate", function() {
	const map = tiled.activeAsset;
	if (!map || !map.isTileMap) return tiled.alert("Open a tile map first.");
	const proc = new Process();
	const windows = !!proc.getEnv("USERPROFILE");
	const dir = (proc.getEnv(windows ? "USERPROFILE" : "HOME") || "").replace(/\\/g, "/") + "/PixelStudio";
	if (proc.exec(windows ? "python" : "python3", ["-I", dir + "/generate.py"], false) !== 0)
		return tiled.alert("Check PixelStudio and Python with Tk.");
	const path = proc.readStdOut().trim().replace(/\\/g, "/");
	if (!path) return;
	if (!path.startsWith(dir + "/") || !/^pixel-[a-f0-9]{32}[.](png|jpg|webp)$/.test(path.slice(dir.length+1)))
		return tiled.alert("Invalid result path.");
	const layer = new ImageLayer("Pixel Media");
	layer.imageFileName = path;
	if (!layer.image.width || !layer.image.height)
		return tiled.alert("Tiled could not open the generated image.");
	map.macro("Add generated image", function(){ map.addLayer(layer); });
});
pixelGenerateAction.text = "Generate Pixel Media Image";
if (tiled.menus.includes("Map"))
	tiled.extendMenu("Map", [{action: "PixelMediaGenerate"}]);
