# Layer > Import PixelDojo or PixelRouter image
# SPDX-License-Identifier: MIT
# Paste a finished image link. Only that link is fetched. No keys are needed.
from lazpaint import dialog, image, layer
from pixel_result import fetch_image


def main():
    link = dialog.input_text("PixelDojo or PixelRouter image URL (no API keys):")
    if not link:
        return
    try:
        _, data = fetch_image(link)
        # LazPaint owns this file and deletes it when the script ends.
        path = image.get_temporary_name()
        if not path:
            raise OSError
        with open(path, "wb") as output:
            output.write(data)
        if not layer.add_from_file(path):
            dialog.show_message("LazPaint could not load this image as a layer.")
    except ValueError as error:
        dialog.show_message(str(error))
    except OSError:
        dialog.show_message("Could not create the temporary image.")


if __name__ == "__main__":
    main()
