"""Run as an isolated child process. Only the new file path goes to stdout."""
import os
import queue
import threading
import time
import uuid
from pathlib import Path


def create(provider, key, prompt, ratio, receipt, approved, notify, folder):
    router = provider == "PixelRouter"
    if provider not in ("PixelDojo", "PixelRouter") or not key or router != key.startswith("pr_"):
        raise ValueError("Choose a matching provider and API key.")
    if not re.fullmatch(r"[!-~]{1,512}", key) or (router and not re.fullmatch(
            r"pr_(test_[a-f0-9]{48}|live_[a-f0-9]{64})", key)):
        raise ValueError("Check the API key.")
    if receipt:
        row = lookup(key, receipt)
    else:
        if not 1 <= len(prompt.strip()) <= 1800:
            raise ValueError("Enter a description of up to 1800 characters.")
        row = submit(key, prompt, "image", ratio, allow_live=approved)
    ident = row["job_id"]
    notify(ident)
    for _ in range(120):
        if row["status"] == "completed":
            if router and key.startswith("pr_live_"):
                suffix, data = download(row["url"], live_router_image=True)
            else:
                suffix, data = download(row["url"])
            if suffix not in (".jpg", ".png", ".webp"):
                raise ValueError("Expected an image.")
            folder.mkdir(exist_ok=True, mode=0o700)
            path = folder / ("pixel-" + uuid.uuid4().hex + suffix)
            with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f:
                f.write(data)
            return path
        if row["status"] in ("failed", "expired", "cancelled", "canceled"):
            raise ValueError("Job failed. Check your account.")
        time.sleep(3)
        row = lookup(key, ident)
    raise ValueError("Still processing. Resume with this job ID.")


def dialog():
    import tkinter as tk
    from tkinter import messagebox, ttk
    root = tk.Tk()
    root.title("Pixel Media Studio")
    box = ttk.Frame(root, padding=18)
    box.pack(fill="both", expand=True)
    def field(title, choices=None, secret=False):
        ttk.Label(box, text=title).pack(anchor="w", pady=(8,2))
        if choices:
            widget = ttk.Combobox(box, values=choices, state="readonly")
            widget.current(0)
        else:
            widget = ttk.Entry(box, width=46, show="*" if secret else "")
        widget.pack(fill="x")
        return widget
    service = field("Provider", ("PixelDojo", "PixelRouter"))
    key = field("API key for this session", secret=True)
    prompt = field("Image description")
    ratio = field("Aspect ratio", ("1:1", "16:9", "9:16"))
    receipt = field("Job ID for recovery")
    status = tk.StringVar(value="The provider receives your prompt. Files stay in ~/PixelStudio.")
    ttk.Label(box, textvariable=status, wraplength=355).pack(anchor="w", pady=12)
    messages = queue.Queue()
    def worker(args):
        try:
            path = create(*args, lambda ident: messages.put(("job",ident)), Path.home() / "PixelStudio")
            messages.put(("done",path))
        except (RuntimeError, ValueError) as e:
            messages.put(("error",str(e)))
        except Exception:
            messages.put(("error","Unable to finish. Check provider activity and disk space."))
    def check():
        try:
            action, value = messages.get_nowait()
        except queue.Empty:
            root.after(150,check)
            return
        if action == "done":
            print(value, flush=True)
            root.destroy()
            return
        if action == "job":
            receipt.configure(state="normal")
            receipt.delete(0,"end")
            receipt.insert(0,value)
            receipt.configure(state="readonly")
            status.set("Processing. Keep this job ID for recovery.")
            root.after(150,check)
            return
        status.set(value)
        for w in controls:
            w.configure(state="readonly" if w in (ratio,service) else "normal")
    def start(resume):
        token = key.get().strip()
        ident = receipt.get().strip() if resume else ""
        if not token or not (ident if resume else prompt.get().strip()):
            status.set("Enter a key and a job ID to resume or a prompt to generate.")
            return
        if not resume and not token.startswith("pr_test_"):
            cost = "up to USD 0.25" if service.get()=="PixelRouter" else "PixelDojo credits at the P-Image rate"
            if not messagebox.askyesno("Confirm paid image","Generate one image using "+cost+"?",parent=root):
                return
        if not resume:
            receipt.delete(0,"end")
        args=(service.get(), token, prompt.get(), ratio.get(), ident, not resume)
        for w in controls:
            w.configure(state="disabled")
        status.set("Contacting "+service.get()+"…")
        threading.Thread(target=worker,args=(args,),daemon=True).start()
        root.after(150,check)
    submit_button=ttk.Button(box,text="Generate image",command=lambda:start(False))
    resume_button=ttk.Button(box,text="Resume job",command=lambda:start(True))
    controls=(service,key,prompt,ratio,receipt,submit_button,resume_button)
    def reset(event):
        for w in (key,receipt):
            w.delete(0,"end")
    service.bind("<<ComboboxSelected>>",reset)
    submit_button.pack(side="left")
    resume_button.pack(side="right")
    def close():
        if submit_button.instate(["disabled"]) and not messagebox.askyesno("Leave job?","Closing does not cancel a paid job. Save your ID before leaving. Close?",parent=root):
            return
        root.destroy()
    root.protocol("WM_DELETE_WINDOW",close)
    root.mainloop()


if __name__ == "__main__":
    dialog()
