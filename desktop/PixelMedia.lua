-- OBS Studio > Tools > Scripts. No network access or automatic scene changes.
local obs = obslua
local root = (os.getenv("HOME") or os.getenv("USERPROFILE") or "") .. "/PixelStudio/"
function script_description()
  return "Add the latest PixelDojo or PixelRouter result to the current scene. New sources start hidden. Show them when ready."
end
local function add(kind)
  local marker = io.open(root .. "latest-" .. kind .. ".txt", "r")
  if not marker then error("Generate a " .. kind .. " result first.") end
  local name = marker:read("*l")
  marker:close()
  local ext = name and name:match("^[%w%-]+%.(%w+)$")
  local movie = kind == "video"
  if not ((movie and ext == "mp4") or (not movie and (ext == "jpg" or ext == "png" or ext == "webp"))) then error("Invalid media filename") end
  local file = io.open(root .. name,"rb")
  if not file then error("Media file missing") end
  file:close()
  local current = obs.obs_frontend_get_current_scene()
  if not current then error("Select a scene first.") end
  local scene = obs.obs_scene_from_source(current)
  local settings = obs.obs_data_create()
  obs.obs_data_set_string(settings, movie and "local_file" or "file",root .. name)
  if movie then
    obs.obs_data_set_bool(settings,"is_local_file",true)
    obs.obs_data_set_bool(settings,"restart_on_activate",true)
    obs.obs_data_set_bool(settings,"looping",true)
  end
  local source = obs.obs_source_create(movie and "ffmpeg_source" or "image_source","Pixel " .. name,settings,nil)
  obs.obs_data_release(settings)
  local item = nil
  if source then
    if scene then item = obs.obs_scene_add(scene,source) end
    if item then obs.obs_sceneitem_set_visible(item,false) end
    obs.obs_source_release(source)
  end
  obs.obs_source_release(current)
  if not item then error("OBS could not add this source") end
end
function script_properties()
  local props = obs.obs_properties_create()
  for _,kind in ipairs({"image","video"}) do
    obs.obs_properties_add_button(props,kind,"Add latest " .. kind,function()
      if obs.obs_frontend_streaming_active() or obs.obs_frontend_recording_active() then
        obs.script_log(obs.LOG_WARNING,"Stop streaming and recording before adding a source.")
        return false
      end
      local ok,err=pcall(add,kind)
      if not ok then obs.script_log(obs.LOG_WARNING,tostring(err)) end
      return false
    end)
  end
  return props
end
