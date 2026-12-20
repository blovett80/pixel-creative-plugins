using UnityEditor;
using UnityEngine;
using System;
using System.IO;
using System.Text.RegularExpressions;
using System.Diagnostics;

internal static class PixelMedia {
    [MenuItem("Tools/Pixel Media/Generate Image")]
    static void Generate() {
        try {
            var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "PixelStudio");
            var python = Application.platform == RuntimePlatform.WindowsEditor ? "python" : "python3";
            var info = new ProcessStartInfo(python, "-I generate.py") {
                WorkingDirectory = dir, RedirectStandardOutput = true,
                UseShellExecute = false, CreateNoWindow = true
            };
            using (var proc = Process.Start(info)) {
                var path = proc.StandardOutput.ReadToEnd().Trim();
                proc.WaitForExit();
                if (proc.ExitCode != 0) throw new Exception("Check Python and Tk.");
                if (path.Length == 0) return;
                var name = Path.GetFileName(path);
                if (Path.GetDirectoryName(path) != dir || !Regex.IsMatch(name, @"^pixel-[a-f0-9]{32}\.(jpg|png|webp)$"))
                    throw new Exception("Invalid result path.");
                if (path.EndsWith(".webp")) throw new Exception("Convert the saved WebP in PixelStudio to PNG for Unity.");
                var dest = "Assets/" + name;
                File.Copy(path, dest, false);
                AssetDatabase.ImportAsset(dest);
                EditorGUIUtility.PingObject(AssetDatabase.LoadAssetAtPath<Texture2D>(dest));
            }
        } catch (Exception e) {
            EditorUtility.DisplayDialog("Pixel Media", e.Message, "OK");
        }
    }
}
