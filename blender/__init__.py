# SPDX-License-Identifier: GPL-3.0-or-later
import re
from pathlib import Path
from uuid import uuid4

import bpy
from bpy.props import BoolProperty, EnumProperty, PointerProperty, StringProperty
from bpy_extras.io_utils import ImportHelper
from . import media


class PixelSettings(bpy.types.PropertyGroup):
    def reset_provider(self, context):
        self.secret = ""
        self.paid = False

    service: EnumProperty(
        update=reset_provider,
        name="Provider",
        items=[("router", "PixelRouter", ""), ("dojo", "PixelDojo", "")],
        options={"SKIP_SAVE"},
    )
    secret: StringProperty(name="API key", subtype="PASSWORD", options={"SKIP_SAVE"})
    reference: StringProperty(
        name="Public image URL supplied to provider", maxlen=2048, options={"SKIP_SAVE"}
    )
    upscale: BoolProperty(name="Upscale image to 4 MP", options={"SKIP_SAVE"})
    prompt: StringProperty(name="Prompt", maxlen=3000, options={"SKIP_SAVE"})
    kind: EnumProperty(
        name="Media",
        items=[("image", "Image", ""), ("video", "Video", "")],
        options={"SKIP_SAVE"},
    )
    ratio: EnumProperty(
        name="Format",
        items=[(x, x, "") for x in ("16:9", "9:16", "1:1")],
        options={"SKIP_SAVE"},
    )
    paid: BoolProperty(name="Approve one paid generation", options={"SKIP_SAVE"})
    job: StringProperty(name="Job ID", maxlen=161, options={"SKIP_SAVE"})
    folder: StringProperty(
        name="Output",
        subtype="DIR_PATH",
        default=str(Path.home() / "PixelStudio"),
        options={"SKIP_SAVE"},
    )


def place(context, path):
    if path.suffix.lower() == ".mp4":
        block = bpy.data.movieclips.load(str(path))
        block.use_fake_user = True
        return "Movie Clip Editor"
    image = bpy.data.images.load(str(path), check_existing=True)
    obj = bpy.data.objects.new("Pixel reference", None)
    obj.empty_display_type = "IMAGE"
    obj.data = image
    obj.location = context.scene.cursor.location
    context.collection.objects.link(obj)
    return "3D cursor"


class PIXELMEDIA_OT_local(bpy.types.Operator, ImportHelper):
    bl_idname = "pixel_media.local"
    bl_label = "Import Reference or Clip"
    filter_glob: StringProperty(
        default="*.png;*.jpg;*.jpeg;*.webp;*.mp4", options={"HIDDEN"}
    )

    def execute(self, context):
        path = Path(bpy.path.abspath(self.filepath))
        if not path.is_file() or path.suffix.lower() not in {
            ".png",
            ".jpg",
            ".jpeg",
            ".webp",
            ".mp4",
        }:
            self.report({"ERROR"}, "Choose a PNG, JPEG, WebP or MP4 file.")
            return {"CANCELLED"}
        target = place(context, path)
        self.report({"INFO"}, f"Imported {path.name} at {target}")
        return {"FINISHED"}


class PIXELMEDIA_OT_action(bpy.types.Operator):
    bl_idname = "pixel_media.action"
    bl_label = "Pixel Media"
    bl_options = {"INTERNAL"}
    action: EnumProperty(
        items=[(s, s, "") for s in ("Sample", "Submit", "Check", "Clear")]
    )

    def execute(self, context):
        p = context.window_manager.pixel_media
        if self.action == "Clear":
            p.secret = ""
            p.paid = False
            return {"FINISHED"}
        if self.action == "Sample":
            place(context, Path(__file__).with_name("sample.jpg"))
            return {"FINISHED"}
        approved = p.paid
        p.paid = False
        try:
            if not bpy.app.online_access:
                raise ValueError("Blender online access is disabled.")
            key = p.secret.strip()
            router = p.service == "router"
            if (
                not key
                or router != key.startswith("pr_")
                or (
                    router
                    and not re.fullmatch(
                        r"pr_(test_[a-f0-9]{48}|live_[a-f0-9]{64})", key
                    )
                )
            ):
                raise ValueError("Enter the correct key for this provider.")
            if self.action == "Submit":
                if p.job.strip():
                    raise ValueError(
                        "Check the existing job or clear its ID before starting another."
                    )
                row = media.submit(
                    key,
                    p.prompt,
                    p.kind,
                    p.ratio,
                    approved,
                    2 if p.kind == "video" else 0.25,
                    p.reference.strip(),
                    p.kind == "image" and p.upscale,
                )
                p.job = row["job_id"]
                self.report(
                    {"INFO"}, "Job received. Use Check and Import to load the result."
                )
            else:
                row = media.lookup(key, p.job.strip())
                if row["status"] != "completed":
                    self.report({"WARNING"}, "Job status: " + str(row["status"])[:24])
                    return {"FINISHED"}
                if not p.folder:
                    raise ValueError("Choose an output folder.")
                folder = Path(bpy.path.abspath(p.folder)).expanduser()
                if not folder.is_absolute():
                    raise ValueError("Choose an absolute output folder.")
                ext, data = media.download(row["url"])
                folder.mkdir(parents=True, exist_ok=True)
                dest = folder / ("pixel-" + uuid4().hex + ext)
                with dest.open("xb") as f:
                    f.write(data)
                target = place(context, dest)
                self.report({"INFO"}, f"Imported {dest.name} at {target}")
            return {"FINISHED"}
        except ValueError as exc:
            self.report(
                {"ERROR"},
                str(exc) if type(exc) is ValueError else "Invalid provider response.",
            )
        except Exception:
            self.report(
                {"ERROR"},
                "Request or import failed. Check the provider and output folder before retrying.",
            )
        return {"CANCELLED"}


class PIXELMEDIA_PT_panel(bpy.types.Panel):
    bl_label = "Pixel Media"
    bl_space_type = "VIEW_3D"
    bl_region_type = "UI"
    bl_category = "Pixel Media"

    def draw(self, context):
        p = context.window_manager.pixel_media
        ui = self.layout
        ui.operator("pixel_media.local", icon="FILE_FOLDER")
        ui.operator("pixel_media.action", text="Insert Offline Sample").action = (
            "Sample"
        )
        ui.prop(p, "service")
        ui.prop(p, "secret")
        ui.operator("pixel_media.action", text="Clear Key").action = "Clear"
        ui.prop(p, "kind")
        ui.prop(p, "ratio")
        ui.prop(p, "prompt")
        ui.prop(p, "reference")
        if p.kind == "image":
            ui.prop(p, "upscale")
        sandbox = p.service == "router" and p.secret.startswith("pr_test_")
        ui.label(
            text=(
                (
                    "Sandbox sample"
                    if sandbox
                    else (
                        "Router limit: $2 / clip"
                        if p.kind == "video"
                        else "Router limit: $0.25 / image"
                    )
                )
                if p.service == "router"
                else "PixelDojo credits apply"
            )
        )
        if not sandbox:
            ui.prop(p, "paid")
        if not bpy.app.online_access:
            ui.label(text="Online access disabled", icon="INFO")
        row = ui.row()
        row.enabled = bpy.app.online_access and bool(
            (
                p.prompt.strip()
                or (p.kind == "image" and p.upscale and p.reference.strip())
            )
            and p.secret
            and not p.job.strip()
            and (sandbox or p.paid)
        )
        row.operator("pixel_media.action", text="Submit Generation").action = "Submit"
        ui.separator()
        ui.prop(p, "job")
        ui.prop(p, "folder")
        row = ui.row()
        row.enabled = bpy.app.online_access and bool(p.job.strip() and p.secret)
        row.operator("pixel_media.action", text="Check and Import").action = "Check"


classes = (
    PixelSettings,
    PIXELMEDIA_OT_local,
    PIXELMEDIA_OT_action,
    PIXELMEDIA_PT_panel,
)


def register():
    for cls in classes:
        bpy.utils.register_class(cls)
    bpy.types.WindowManager.pixel_media = PointerProperty(
        type=PixelSettings, options={"SKIP_SAVE"}
    )


def unregister():
    del bpy.types.WindowManager.pixel_media
    for cls in reversed(classes):
        bpy.utils.unregister_class(cls)
