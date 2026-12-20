#!/usr/bin/env python3
"""GIMP 3 interactive layer import."""

import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import gi

gi.require_version("Gimp", "3.0")
gi.require_version("GimpUi", "3.0")
gi.require_version("Gtk", "3.0")
from gi.repository import Gimp, GimpUi, Gio, Gtk, GLib
from pixel_result import fetch_image

ID = "plug-in-pixel-import"


class PixelImport(Gimp.PlugIn):
    def do_query_procedures(self):
        return [ID]

    def do_create_procedure(self, name):
        if name != ID:
            return None
        proc = Gimp.ImageProcedure.new(
            self, name, Gimp.PDBProcType.PLUGIN, self.run, None
        )
        proc.set_image_types("*")
        proc.set_sensitivity_mask(
            Gimp.ProcedureSensitivityMask.DRAWABLE
            | Gimp.ProcedureSensitivityMask.DRAWABLES
            | Gimp.ProcedureSensitivityMask.NO_DRAWABLES
        )
        proc.set_menu_label("Import PixelDojo or PixelRouter Image…")
        proc.add_menu_path("<Image>/File/Create")
        proc.set_documentation(
            "Load a finished image as a new layer",
            "Downloads one PNG, JPEG or WebP. Requires an open image.",
            name,
        )
        proc.set_attribution("Brian Lovett", "Brian Lovett", "2026")
        return proc

    def run(self, procedure, run_mode, image, drawables, config, run_data):
        if run_mode != Gimp.RunMode.INTERACTIVE or image is None:
            return procedure.new_return_values(
                Gimp.PDBStatusType.CALLING_ERROR,
                GLib.Error("Open an image and run interactively."),
            )
        GimpUi.init(ID)
        dialog = Gtk.Dialog(title="Pixel Image Import")
        dialog.add_button("_Cancel", Gtk.ResponseType.CANCEL)
        dialog.add_button("_Import", Gtk.ResponseType.OK)
        box = dialog.get_content_area()
        box.set_border_width(12)
        box.set_spacing(8)
        entry = Gtk.Entry()
        box.add(
            Gtk.Label(
                label="Paste a finished PixelDojo or PixelRouter image URL. Never paste a key."
            )
        )
        box.add(entry)
        dialog.show_all()
        response = dialog.run()
        raw = entry.get_text()
        dialog.destroy()
        if response != Gtk.ResponseType.OK or not raw.strip():
            return procedure.new_return_values(Gimp.PDBStatusType.CANCEL, None)
        try:
            suffix, data = fetch_image(raw)
            with TemporaryDirectory() as folder:
                path = Path(folder) / ("result" + suffix)
                path.write_bytes(data)
                layer = Gimp.file_load_layer(
                    Gimp.RunMode.NONINTERACTIVE, image, Gio.File.new_for_path(str(path))
                )
                if not layer or not image.insert_layer(layer, None, 0):
                    raise ValueError("GIMP could not add the layer.")
            Gimp.displays_flush()
        except (GLib.Error, ValueError, OSError):
            return procedure.new_return_values(
                Gimp.PDBStatusType.EXECUTION_ERROR,
                GLib.Error("Cannot import. Check the link and image format."),
            )
        return procedure.new_return_values(Gimp.PDBStatusType.SUCCESS, None)


Gimp.main(PixelImport.__gtype__, sys.argv)
