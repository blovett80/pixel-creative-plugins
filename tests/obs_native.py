"""macOS smoke test using the installed OBS libraries and an isolated scene.

Install lupa in a test environment. Set DYLD_FALLBACK_LIBRARY_PATH to the
OBS.app/Contents/Frameworks directory for the test process only, then run
python tests/obs_native.py /path/to/OBS.app. Use a trusted OBS build.
No streaming, recording or GUI session is started.
"""

import sys

from pathlib import Path
from tempfile import TemporaryDirectory
from lupa import LuaRuntime
import ctypes as C, shutil

base = Path(__file__).resolve().parents[1]
root = Path(sys.argv[1]).resolve() / "Contents"
if not root.is_dir():
    raise FileNotFoundError(root)
fw = root / "Frameworks"
lib = C.CDLL(str(fw / "libobs.framework/libobs"), mode=C.RTLD_GLOBAL)
p, s, i, b = C.c_void_p, C.c_char_p, C.c_int, C.c_bool


def fn(name, r, *args):
    f = getattr(lib, "obs_" + name)
    f.argtypes = args
    f.restype = r
    return lambda *vs: f(*(v.encode() if isinstance(v, str) else v for v in vs))


lua = LuaRuntime()
obs = lua.table()
lua.globals().obslua = obs
with TemporaryDirectory() as tmp:
    assert fn("startup", b, s, s, p)("en-US", tmp, None)
    fn("add_data_path", None, s)(str(fw / "libobs.framework/Resources"))

    class Video(C.Structure):
        _fields_ = [("driver", s), ("fields", i * 12)]

    video = Video(
        str(fw / "libobs-metal.dylib").encode(),
        (i * 12)(30, 1, 640, 360, 640, 360, 2, 0, 0, 0, 0, 0),
    )
    assert fn("reset_video", i, p)(C.byref(video)) == 0
    audio = (i * 2)(48000, 2)
    assert fn("reset_audio", b, p)(audio)
    for name in ("image-source", "obs-ffmpeg"):
        module = p()
        plugin = root / "PlugIns" / (name + ".plugin") / "Contents"
        assert (
            fn("open_module", i, p, s, s)(
                C.byref(module), str(plugin / "MacOS" / name), str(plugin / "Resources")
            )
            == 0
        )
        assert fn("init_module", b, p)(module)
    scene = fn("scene_create_private", p, s)("Pixel test")
    assert scene
    source = fn("scene_get_source", p, p)(scene)
    for name, r, args in [
        ("scene_from_source", p, [p]),
        ("data_create", p, []),
        ("data_release", None, [p]),
        ("data_set_string", None, [p, s, s]),
        ("data_set_bool", None, [p, s, b]),
        ("source_create", p, [s, s, p, p]),
        ("source_release", None, [p]),
        ("scene_add", p, [p, p]),
        ("sceneitem_set_visible", b, [p, b]),
    ]:
        obs["obs_" + name] = fn(name, r, *args)
    obs.obs_frontend_get_current_scene = lambda: fn("source_get_ref", p, p)(source)
    lua.globals().home = tmp
    lua.execute("""os.getenv=function()return home end
 buttons={}; obslua.obs_properties_create=function()return {}end
 obslua.obs_properties_add_button=function(_,kind,_,fn)buttons[kind]=fn end
 obslua.obs_frontend_streaming_active=function()return false end
 obslua.obs_frontend_recording_active=function()return false end
 obslua.script_log=function(_,e)error(e)end""")
    lua.execute((base / "desktop/PixelMedia.lua").read_text())
    lua.globals().script_properties()
    folder = Path(tmp) / "PixelStudio"
    folder.mkdir()
    for kind, path in [
        ("image", "desktop/sample.jpg"),
        ("video", "premiere/example.mp4"),
    ]:
        name = Path(path).name
        shutil.copyfile(base / path, folder / name)
        (folder / ("latest-" + kind + ".txt")).write_text(name)
        lua.globals().buttons[kind]()
        item = fn("scene_find_source", p, p, s)(scene, "Pixel " + name)
        assert item and not fn("sceneitem_visible", b, p)(item)
        media = fn("sceneitem_get_source", p, p)(item)
        assert media
        settings = fn("source_get_settings", p, p)(media)
        assert fn("data_get_string", s, p, s)(
            settings, "file" if kind == "image" else "local_file"
        ).decode() == str(folder / name)
        fn("data_release", None, p)(settings)
        assert fn("source_get_id", s, p)(media) == (
            b"image_source" if kind == "image" else b"ffmpeg_source"
        )
        print("PASS", kind, fn("source_get_id", s, p)(media), "hidden")
    fn("scene_release", None, p)(scene)
    fn("shutdown", None)()
