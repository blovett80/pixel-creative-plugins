using Pinta.Core;

namespace PixelMedia;

[Mono.Addins.Extension]
public sealed class PixelMediaExtension : IExtension
{
    // Pinta 3.1's RemoveMenuItem throws. Register once and hide the inactive action.
    private static Command? command;
    private static bool busy;
    private static PixelMediaExtension? active;

    public void Initialize()
    {
        if (command == null) {
            command = new Command("PixelMediaGenerate", "Generate Image with Pixel Media…", null, null);
            command.Activated += (_, _) => active?.Generate();
            PintaCore.Chrome.Application.AddCommand(command);
            var menu = command.CreateMenuItem();
            menu.SetAttributeValue("hidden-when", GLib.Variant.NewString("action-disabled"));
            PintaCore.Actions.Addins.AddMenuItem(menu);
        }
        active = this;
        command.Sensitive = !busy;
    }

    public void Uninitialize()
    {
        if (active != this) return;
        active = null;
        if (command != null) command.Sensitive = false;
    }

    private async void Generate()
    {
        if (busy || command == null || active != this) return;
        busy = true;
        command.Sensitive = false;
        try {
            var python = Environment.GetEnvironmentVariable("PIXELSTUDIO_PYTHON");
            if (string.IsNullOrEmpty(python))
                python = OperatingSystem.IsWindows() ? "python" : "python3";
            else if (!Path.IsPathFullyQualified(python))
                throw new InvalidDataException();
            var path = await Companion.RunAsync(
                Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), python);
            if (path != null && active == this)
                PintaCore.Workspace.OpenFile(Gio.FileHelper.NewForPath(path));
        } catch (Exception) {
            if (active == this)
                await PintaCore.Chrome.ShowErrorDialog(PintaCore.Chrome.MainWindow,
                    "Pixel Media could not import the image",
                    "Check ~/PixelStudio/generate.py and Python with Tk. Resume an existing job before creating another.", "");
        } finally {
            busy = false;
            command.Sensitive = active != null;
        }
    }
}
