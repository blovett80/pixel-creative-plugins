extends SceneTree

func _init() -> void:
	var pack := PCKPacker.new()
	var args := OS.get_cmdline_user_args()
	if pack.pck_start(args[1]) != OK:
		quit(1)
		return
	for file in ["extension.json", "PixelMedia.tscn", "PixelMedia.gd"]:
		if pack.add_file("res://src/Extensions/PixelMedia/" + file, args[0].path_join(file)) != OK:
			quit(1)
			return
	quit(pack.flush())
