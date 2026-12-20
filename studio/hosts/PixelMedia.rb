require 'sketchup.rb'
require 'open3'
module PixelMediaStudio
  def self.generate
    dir = File.join(Dir.home, 'PixelStudio')
    python = Sketchup.platform == :platform_win ? 'python' : 'python3'
    stdout, _, status = Open3.capture3(python, '-I', File.join(dir, 'generate.py'), chdir: dir)
    raise 'Check Python and Tk.' unless status.success?
    return if stdout.strip.empty?
    path = File.expand_path(stdout.strip)
    raise 'Invalid result' unless File.dirname(path) == dir && File.basename(path).match?(/\Apixel-[a-f0-9]{32}\.(png|jpg|webp)\z/) && !File.symlink?(path)
    model = Sketchup.active_model
    model.start_operation('Place Pixel Media image', true)
    begin
      raise 'Unsupported format. See PixelStudio folder.' unless model.active_entities.add_image(path, ORIGIN, 1.m)
      model.commit_operation
    rescue StandardError
      model.abort_operation
      raise
    end
  rescue StandardError => e
    UI.messagebox(e.message)
  end
  unless file_loaded?(__FILE__)
    UI.menu('Extensions').add_item('Generate Pixel Media Image') { generate }
    file_loaded(__FILE__)
  end
end
