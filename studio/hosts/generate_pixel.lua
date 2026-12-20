-- SPDX-License-Identifier: GPL-2.0-or-later
local dt = require "darktable"
local module = "generate_pixel"
local function generate()
  local windows = dt.configuration.running_os == "windows"
  local home = os.getenv(windows and "USERPROFILE" or "HOME")
  if not home then return end
  local command = windows and 'python -I "%USERPROFILE%/PixelStudio/generate.py"' or 'python3 -I "$HOME/PixelStudio/generate.py"'
  local handle = io.popen(command, "r")
  if not handle then dt.print("Check Python and Tk") return end
  local path = handle:read("*l")
  local ok = handle:close()
  if not ok then dt.print("Check Python and Tk") return end
  if not path then return end
  path = path:gsub("\\","/"):gsub("\r$","")
  local folder = home:gsub("\\","/") .. "/PixelStudio/"
  local name, ext = path:sub(#folder+1):match("^pixel%-([a-f0-9]+)%.(%w+)$")
  if path:sub(1,#folder) ~= folder or not name or #name ~= 32 or not ({png=true,jpg=true,webp=true})[ext] then
    dt.print("Invalid result path")
    return
  end
  local imported, img = pcall(dt.database.import, path)
  dt.print(imported and img and "Image added to PixelStudio film roll" or "Cannot import image")
end
dt.register_event(module, "shortcut", generate, "generate Pixel Media image")
return {metadata={name="Generate Pixel Media image",purpose="Generate with PixelDojo or PixelRouter",author="Brian Lovett"},
  destroy=function() dt.destroy_event(module,"shortcut") end}
