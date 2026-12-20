#!/usr/bin/env python3
"""GIMP 3 interactive image generation."""

import sys
from pathlib import Path

import gi

gi.require_version("Gimp", "3.0")
gi.require_version("GimpUi", "3.0")
gi.require_version("Gtk", "3.0")
from gi.repository import Gimp, GimpUi, Gio, Gtk, GLib


ID = "plug-in-pixel-generate"


class PixelGenerate(Gimp.PlugIn):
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
        proc.set_menu_label("Generate PixelDojo or PixelRouter Image…")
        proc.add_menu_path("<Image>/File/Create")
        proc.set_documentation(
            "Generate an image as a new layer",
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
        try:
            path = generate()
            if not path:
                return procedure.new_return_values(Gimp.PDBStatusType.CANCEL, None)
            layer = Gimp.file_load_layer(
                Gimp.RunMode.NONINTERACTIVE, image, Gio.File.new_for_path(str(path))
            )
            if not layer or not image.insert_layer(layer, None, 0):
                raise ValueError("Could not add layer")
            Gimp.displays_flush()
        except Exception as error:
            return procedure.new_return_values(
                Gimp.PDBStatusType.EXECUTION_ERROR, GLib.Error(str(error))
            )
        return procedure.new_return_values(Gimp.PDBStatusType.SUCCESS, None)


Gimp.main(PixelGenerate.__gtype__, sys.argv)
