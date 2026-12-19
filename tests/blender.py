"""Blender background smoke test. Pass the built ZIP after --."""

import bpy
import sys, tempfile, zipfile, importlib
from pathlib import Path
from unittest.mock import patch

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    folder = Path(temp)
    with zipfile.ZipFile(sys.argv[-1]) as z:
        z.extractall(folder / "pixel_media")
    sys.path.insert(0, temp)
    addon = importlib.import_module("pixel_media")
    addon.register()
    p = bpy.context.window_manager.pixel_media
    call = bpy.ops.pixel_media.action
    assert call(action="Sample") == {"FINISHED"}
    assert any(
        obj.empty_display_type == "IMAGE" and obj.data.size[0] > 0
        for obj in bpy.context.scene.objects
        if obj.type == "EMPTY"
    )
    assert bpy.ops.pixel_media.local(filepath=str(root / "premiere/example.mp4")) == {
        "FINISHED"
    }
    assert len(bpy.data.movieclips) == 1
    bpy.data.movieclips.remove(bpy.data.movieclips[0])
    p.folder = temp
    p.secret = "pr_test_" + "a" * 48
    p.prompt = "A lake"

    def denied(act, reason):
        try:
            call(action=act)
        except RuntimeError as exc:
            assert reason in str(exc), str(exc)
        else:
            raise AssertionError("Unexpected success")

    if not bpy.app.online_access:
        denied("Submit", "online access is disabled")
    else:
        requests = []

        def respond(key, path, body=None, token=None):
            requests.append(path)
            if path == "quotes":
                return dict(type="image", model="sample/demo", cost_usd=0.15)
            if path == "generations":
                return dict(id="gen_123", status="pending")
            if path == "generations/gen_123":
                return dict(
                    id="gen_123", status="completed", output="/media/sample.jpg"
                )
            if path == "models/p-video/run":
                assert body["duration"] == 5
                return dict(jobId="clip_1", status="processing")
            if path == "jobs/clip_1":
                return dict(
                    jobId="clip_1",
                    status="completed",
                    output=dict(video="https://cdn.pixeldojo.ai/clip.mp4"),
                )
            raise AssertionError(path)

        class Connection:
            status = 200

            def __init__(self, host, timeout):
                self.host = host

            def request(self, method, path):
                assert method == "GET"
                import io

                self.read = io.BytesIO(
                    (
                        (root / "premiere/example.mp4")
                        if self.host == "cdn.pixeldojo.ai"
                        else (folder / "pixel_media/sample.jpg")
                    ).read_bytes()
                ).read

            def getresponse(self):
                return self

            def close(self):
                pass

        with patch.object(addon.media, "request", respond), patch.object(
            addon.media, "HTTPSConnection", Connection
        ):
            assert call(action="Submit") == {"FINISHED"} and p.job == "gen_123"
            denied("Submit", "existing job")
            assert (
                call(action="Check") == {"FINISHED"}
                and len(list(folder.glob("*.jpg"))) == 1
            )
            p.job = ""
            p.service = "dojo"
            assert not p.secret
            p.kind = "video"
            p.secret = "fake-dojo-secret-for-tests"
            denied("Submit", "paid requests")
            p.paid = True
            assert call(action="Submit") == {"FINISHED"} and not p.paid
            assert (
                call(action="Check") == {"FINISHED"} and len(bpy.data.movieclips) == 1
            )
            assert requests == [
                "quotes",
                "quotes",
                "generations",
                "generations/gen_123",
                "models/p-video/run",
                "jobs/clip_1",
            ]
            file = folder / "saved.blend"
            bpy.ops.wm.save_as_mainfile(filepath=str(file), compress=False)
            assert b"fake-dojo-secret-for-tests" not in file.read_bytes()
            try:
                addon.media.download("https://example.com/content.jpg")
            except ValueError:
                pass
            else:
                raise AssertionError("Unexpected host allowed")
    assert call(action="Clear") == {"FINISHED"} and not p.secret
    addon.unregister()
    print("BLENDER TEST OK")
