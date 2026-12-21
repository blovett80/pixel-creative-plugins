using System.Diagnostics;
using System.Text;
using System.Text.RegularExpressions;

namespace PixelMedia;

public static class Companion
{
    public static async Task<string?> RunAsync(string home, string python)
    {
        var folder = Path.Combine(home, "PixelStudio");
        var script = Path.Combine(folder, "generate.py");
        if (!Path.IsPathFullyQualified(home) || !File.Exists(script))
            throw new FileNotFoundException("Install Pixel Studio in your home folder.");
        var start = new ProcessStartInfo(python) {
            UseShellExecute = false, RedirectStandardOutput = true,
            StandardOutputEncoding = Encoding.UTF8, CreateNoWindow = true,
            WorkingDirectory = folder, ArgumentList = { "-I", "-X", "utf8", script }
        };
        using var child = Process.Start(start) ?? throw new IOException();
        var output = await child.StandardOutput.ReadToEndAsync();
        await child.WaitForExitAsync();
        if (child.ExitCode != 0) throw new IOException();
        var path = output.Trim();
        if (path.Length == 0) return null;
        if (!Regex.IsMatch(Path.GetFileName(path), @"\Apixel-[a-f0-9]{32}\.(png|jpg|webp)\z") ||
            !string.Equals(Path.GetDirectoryName(path), folder,
                OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal) ||
            !File.Exists(path) || new FileInfo(path).LinkTarget != null)
            throw new InvalidDataException();
        return path;
    }
}
