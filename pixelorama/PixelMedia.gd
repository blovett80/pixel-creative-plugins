extends Node

const TITLE := "Generate sprite with Pixel Media…"
const SIZES := [32, 64, 128, 256, 0]
var menu_id := -1
var dialog := ConfirmationDialog.new()
var size_picker := OptionButton.new()
var job := {}
var limit := 64
var folder := ""
@onready var api = get_node("/root/ExtensionsApi")


func _ready() -> void:
	set_process(false)
	menu_id = api.menu.add_menu_item(api.menu.FILE, TITLE, self)
	dialog.title = "Pixel Media"
	dialog.ok_button_text = "Open Pixel Studio"
	dialog.confirmed.connect(_launch)
	add_child(dialog)
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 12)
	var info := Label.new()
	info.text = "Create a new project with PixelDojo or PixelRouter.\nChoose a provider and confirm any charges in Pixel Studio.\nYour current canvas stays local."
	box.add_child(info)
	var label := Label.new()
	label.text = "Longest edge (preserve proportions)"
	box.add_child(label)
	for size in SIZES:
		size_picker.add_item("Original size" if size == 0 else "%d px" % size)
	size_picker.select(1)
	box.add_child(size_picker)
	dialog.add_child(box)


func _exit_tree() -> void:
	if menu_id >= 0 and is_instance_valid(api):
		api.menu.remove_menu_item(api.menu.FILE, menu_id)


func menu_item_clicked() -> void:
	if not job.is_empty():
		api.dialog.show_error("Pixel Studio is already open. Finish or cancel the current request.")
		return
	dialog.popup_centered()


func _launch() -> void:
	if not job.is_empty():
		return
	var windows := OS.get_name() == "Windows"
	var home := OS.get_environment("USERPROFILE" if windows else "HOME")
	folder = home.replace("\\", "/").path_join("PixelStudio")
	var script := folder.path_join("generate.py")
	if not home.is_absolute_path() or not FileAccess.file_exists(script):
		api.dialog.show_error("Install the trusted companion at ~/PixelStudio/generate.py first.")
		return
	limit = SIZES[size_picker.selected]
	job = OS.execute_with_pipe("python" if windows else "python3", ["-I", script], false)
	if job.is_empty():
		api.dialog.show_error("Cannot launch Python. Check Python 3 and Tk on the desktop PATH.")
		return
	set_process(true)


func _process(_delta: float) -> void:
	if job.is_empty() or OS.is_process_running(job.pid):
		return
	set_process(false)
	var status := OS.get_process_exit_code(job.pid)
	var path: String = job.stdio.get_buffer(8192).get_string_from_utf8().strip_edges()
	job = {}
	if status != 0:
		api.dialog.show_error("Pixel Studio exited with an error. Check Python and Tk, then resume any existing job.")
	elif not path.is_empty():
		_import_image(path.replace("\\", "/"))


func _import_image(path: String) -> void:
	var pattern := RegEx.create_from_string("^pixel-[a-f0-9]{32}[.](png|jpg|webp)$")
	var dir := DirAccess.open(folder)
	if path.get_base_dir() != folder or not pattern.search(path.get_file()) or not dir or dir.is_link(path.get_file()):
		api.dialog.show_error("Pixel Studio returned an unexpected file path.")
		return
	var image := Image.load_from_file(path)
	if not image or image.is_empty() or image.get_width() * image.get_height() > 24000000:
		api.dialog.show_error("Could not load this image. Choose a PNG, JPEG or WebP under 24 megapixels.")
		return
	var longest := maxi(image.get_width(), image.get_height())
	if limit > 0 and longest > limit:
		var scale := float(limit) / longest
		image.resize(maxi(1, roundi(image.get_width() * scale)), maxi(1, roundi(image.get_height() * scale)), Image.INTERPOLATE_LANCZOS)
	var global = api.general.get_global()
	var frames: Array[Frame] = []
	var project = api.project.new_project(frames, "Pixel Media sprite", Vector2(image.get_size()))
	global.tabs.current_tab = global.tabs.get_tab_count() - 1
	if global.current_project != project:
		api.dialog.show_error("Could not select the new project. Your original image remains in PixelStudio.")
		return
	api.project.set_pixelcel_image(image, 0, 0)
