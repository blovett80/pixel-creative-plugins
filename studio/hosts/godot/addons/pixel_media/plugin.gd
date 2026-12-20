@tool
extends EditorPlugin

const LABEL = "Generate Pixel Media Image"

func _enter_tree() -> void:
    add_tool_menu_item(LABEL, generate)

func _exit_tree() -> void:
    remove_tool_menu_item(LABEL)

func generate() -> void:
    var windows := OS.get_name() == "Windows"
    var folder := OS.get_environment("USERPROFILE" if windows else "HOME").path_join("PixelStudio")
    var output := []
    var result := OS.execute("python" if windows else "python3", ["-I", folder.path_join("generate.py")], output)
    if result != 0 or output.is_empty():
        push_error("Check your PixelStudio folder and Python with Tk.")
        return
    var path := str(output[0]).strip_edges().replace("\\", "/")
    if path.is_empty():
        return
    var regex := RegEx.new()
    regex.compile("^pixel-[a-f0-9]{32}[.](jpg|png|webp)$")
    if path.get_base_dir() != folder.replace("\\", "/") or regex.search(path.get_file()) == null:
        push_error("Invalid result path.")
        return
    var dest := "res://".path_join(path.get_file())
    if FileAccess.file_exists(dest) or DirAccess.copy_absolute(path, ProjectSettings.globalize_path(dest)) != OK:
        push_error("Cannot copy image to project.")
        return
    get_editor_interface().get_resource_filesystem().scan()
    print("Pixel Media added ", dest)
