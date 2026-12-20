from lazpaint import dialog, layer

try:
    result = generate()
    if result and not layer.add_from_file(str(result)):
        dialog.show_message("Open the saved file from ~/PixelStudio.")
except Exception as error:
    dialog.show_message(str(error))
