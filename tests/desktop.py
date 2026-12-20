import sys, tempfile, shutil
from pathlib import Path
from unittest.mock import MagicMock
from xml.etree import ElementTree as ET
from lupa import LuaRuntime

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "desktop"))
from PixelMedia import latest, import_latest
from finalcut import export

with tempfile.TemporaryDirectory() as tmp:
    d = Path(tmp) / "PixelStudio"
    d.mkdir()
    marker = d / "latest-video.txt"
    marker.write_text("../unrelated.mp4")
    try:
        latest(d)
    except RuntimeError:
        pass
    else:
        raise AssertionError()
    clip = d / "test-clip.mp4"
    shutil.copy(root / "premiere/example.mp4", clip)
    marker.write_text(clip.name)
    host = MagicMock()
    import_latest(host, d)
    host.GetProjectManager().GetCurrentProject().GetMediaPool().ImportMedia.assert_called_once_with(
        [str(clip)]
    )
    for i, src in enumerate([clip, root / "desktop/sample.jpg"]):
        target = d / ("Lake & forest" + src.suffix)
        shutil.copy(src, target)
        doc = ET.parse(export(target, d / (str(i) + ".fcpxml")))
        assert doc.find(".//media-rep").get("src") == target.resolve().as_uri()
        assert doc.find(".//asset-clip").get("ref") == doc.find(".//asset").get("id")
        assert doc.find(".//asset-clip").get("duration") != "0s"
        assert bool(doc.find(".//format").get("frameDuration")) == (i == 0)
    lua = LuaRuntime()
    lua.globals().tmp = tmp
    lua.execute("""
    os.getenv=function()return tmp end
    buttons={};sources={};active=true
    local function noop()end
    obslua={obs_properties_create=function()return {}end,obs_properties_add_button=function(_,kind,_,fn)buttons[kind]=fn end,
      obs_frontend_streaming_active=function()return active end,obs_frontend_recording_active=function()return false end,
      obs_frontend_get_current_scene=function()return {}end,obs_scene_from_source=function(x)return x end,
      obs_data_create=function()return {}end,obs_data_set_string=function(d,k,v)d[k]=v end,obs_data_set_bool=noop,
      obs_source_create=function(kind,name,settings)table.insert(sources,{kind=kind,settings=settings});return {}end,
      obs_scene_add=function()return {}end,obs_sceneitem_set_visible=function(_,value)hidden=not value end,
      obs_source_release=noop,obs_data_release=noop,script_log=noop}
    """)
    lua.execute((root / "desktop/PixelMedia.lua").read_text())
    lua.execute(
        """script_properties();buttons.video();assert(#sources==0);active=false;buttons.video()
    assert(#sources==1 and sources[1].kind=="ffmpeg_source" and hidden)"""
    )
    assert lua.globals().sources[1].settings.local_file == str(clip)
print(
    "Passed: Resolve media pool, unsafe marker rejection, FCPXML video and still, OBS streaming guard and hidden source"
)
