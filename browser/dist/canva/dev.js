(() => {
  // node_modules/@canva/asset/lib/esm/sdk/asset/version.js
  var LATEST_VERSION = "2.4.0";

  // node_modules/@canva/asset/lib/esm/sdk/asset/public.js
  var upload = canva_sdk.asset.v2.content.upload;
  var getTemporaryUrl = canva_sdk.asset.v2.content.getTemporaryUrl;
  var findFonts = canva_sdk.asset.v2.content.findFonts;
  var searchFonts = canva_sdk.asset.v2.content.searchFonts;
  var requestFontSelection = canva_sdk.asset.v2.content.requestFontSelection;
  var openColorSelector = canva_sdk.asset.v2.content.openColorSelector;

  // node_modules/@canva/asset/lib/esm/sdk/asset/index.js
  var _a, _b;
  (_b = (_a = window.__canva__) == null ? void 0 : _a.sdkRegistration) == null ? void 0 : _b.registerPackageVersion("asset", LATEST_VERSION, "ga");

  // node_modules/@canva/design/lib/esm/sdk/design/version.js
  var LATEST_VERSION2 = "3.0.0";

  // node_modules/@canva/design/lib/esm/sdk/design/public.js
  var selection = canva_sdk.design.v2.designInteraction.selection;
  var overlay = canva_sdk.design.v2.designInteraction.overlay;
  var addPage = canva_sdk.design.v2.designInteraction.addPage;
  var resizeDesign = canva_sdk.design.v2.designInteraction.resizeDesign;
  var searchResizePreset = canva_sdk.design.v2.designInteraction.searchResizePreset;
  var setCurrentPageBackground = canva_sdk.design.v2.designInteraction.setCurrentPageBackground;
  var requestExport = canva_sdk.design.v2.export.requestExport;
  var ui = canva_sdk.design.v2.dragAndDrop;
  var addElementAtPoint = canva_sdk.design.v2.designInteraction.addElementAtPoint;
  var addElementAtCursor = canva_sdk.design.v2.designInteraction.addElementAtCursor;
  var addAudioTrack = canva_sdk.design.v2.designInteraction.addAudioTrack;
  var getCurrentPageContext = canva_sdk.design.v2.designInteraction.getCurrentPageContext;
  var initAppElement = canva_sdk.design.v2.designInteraction.initAppElement;
  var getDesignToken = canva_sdk.design.v2.designInteraction.getDesignToken;
  var getDesignMetadata = canva_sdk.design.v2.designInteraction.getDesignMetadata;
  var getCurrentPageMetadata = canva_sdk.design.v2.designInteraction.getCurrentPageMetadata;
  var getDesignTemplateMetadata = canva_sdk.design.v2.templates.getDesignTemplateMetadata;
  var createRichtextRange = canva_sdk.design.v2.designInteraction.createRichtextRange;
  var editContent = canva_sdk.design.v2.designInteraction.editContent;
  var openDesign = canva_sdk.design.v2.designInteraction.openDesign;
  var publish = canva_sdk.design.v2.designInteraction.publish;
  var bulkCreate = canva_sdk.design.v2.designInteraction.bulkCreate;
  var getDesignColors = canva_sdk.design.v2.designInteraction.getDesignColors;
  var getBrandKitColors = canva_sdk.design.v2.designInteraction.getBrandKitColors;
  var autofillDesign = canva_sdk.design.v2.autofill.autofillDesign;
  var requestDataFieldMatching = canva_sdk.design.v2.autofill.requestDataFieldMatching;
  var setDataFieldLabelVisibility = canva_sdk.design.v2.autofill.setDataFieldLabelVisibility;
  var requestApplyPublicTemplate = canva_sdk.design.v2.templates.requestApplyPublicTemplate;
  var requestBrandTemplates = canva_sdk.design.v2.templates.requestBrandTemplates;
  var getBrandTemplateMetadata = canva_sdk.design.v2.templates.getBrandTemplateMetadata;
  var applyTemplate = canva_sdk.design.v2.templates.applyTemplate;

  // node_modules/@canva/design/lib/esm/sdk/design/index.js
  var _a2, _b2;
  (_b2 = (_a2 = window.__canva__) == null ? void 0 : _a2.sdkRegistration) == null ? void 0 : _b2.registerPackageVersion("design", LATEST_VERSION2, "ga");

  // panel.ts
  function mount(place) {
    document.body.innerHTML = `<main style="font:14px/1.45 system-ui;padding:14px;color:#15212b;background:white">
 <h2 style="margin:0 0 12px">Pixel Media</h2>
 <label>Session code<input id="session" type="password" autocomplete="off"></label>
 <label>Service<select id="service"><option>Pixel Router</option><option>PixelDojo</option></select></label>
 <label>Operation<select id="mode"><option value="image">Generate image</option><option value="edit">Edit image</option><option value="upscale">Upscale to 4 MP</option><option value="video">Generate video</option><option value="animate">Animate image</option></select></label>
 <label>Public image URL for edits, upscales or animation<input type="url" id="reference" autocomplete="off"></label>
 <label>Prompt<textarea rows="3" id="prompt" maxlength="4000" placeholder="Describe an image"></textarea></label>
 <label>Frame<select id="ratio"><option>16:9</option><option>1:1</option><option>9:16</option></select></label>
 <p>Prompts and reference URLs go to your provider. Use only images you can share. Pixel Router caps stills at $0.25 and clips at $2. PixelDojo bills credits. Generated media is added to this design.</p>
 <label><input type="checkbox" id="approved"> Allow one paid request</label>
 <button id="generate">Generate and insert</button>
 <label>Job ID<input id="receipt"></label><button id="resume">Resume and insert</button>
 <p role="status" id="status">Start the local Pixel Media helper first.</p></main>`;
    const style = document.createElement("style");
    style.textContent = "body{margin:0}input:not([type=checkbox]),select,textarea,button{box-sizing:border-box;width:100%;display:block;padding:8px;margin:4px 0 10px;font:inherit;border:1px solid #bec9d2;border-radius:6px}button{background:#153e39;color:#fff;cursor:pointer}button:disabled{opacity:.5}p{font-size:13px;overflow-wrap:anywhere}";
    document.head.appendChild(style);
    const field = (name) => document.getElementById(name);
    const status = field("status");
    const controls = ["generate", "resume", "service", "receipt", "approved", "mode", "reference", "prompt", "ratio"];
    field("mode").onchange = field("service").onchange = () => {
      field("receipt").value = "";
      field("approved").checked = false;
    };
    async function run(resume) {
      const receipt = resume ? field("receipt").value.trim() : "";
      const prompt = field("prompt").value.trim();
      const mode = field("mode").value;
      const kind = ["video", "animate"].includes(mode) ? "video" : "image";
      const upscale = mode === "upscale";
      const needsRef = ["animate", "edit", "upscale"].includes(mode);
      const reference = needsRef ? field("reference").value.trim() : "";
      if (!resume && needsRef && !reference) {
        status.textContent = "Enter a public HTTPS image URL.";
        return;
      }
      if (resume && !receipt || !resume && !upscale && !prompt) {
        status.textContent = resume ? "Enter a job ID." : "Enter a prompt.";
        return;
      }
      controls.forEach((k) => field(k).disabled = true);
      const body = JSON.stringify({ kind, reference, upscale, service: field("service").value, prompt, ratio: field("ratio").value, approved: field("approved").checked, receipt });
      field("approved").checked = false;
      status.textContent = "Waiting for the provider\u2026";
      try {
        const response = await fetch("http://127.0.0.1:4819/image", { method: "POST", headers: { "Content-Type": "application/json", "X-Pixel-Session": field("session").value.trim() }, body, credentials: "omit", redirect: "error" });
        const row = await response.json();
        if (!response.ok) {
          status.textContent = row.error;
          return;
        }
        field("receipt").value = row.id;
        status.textContent = "Inserting media\u2026";
        await place(row);
        status.textContent = row.sandbox ? "Sample inserted." : "Media inserted.";
      } catch (e) {
        status.textContent = "Check the helper and editor permissions. Resume an existing job before retrying.";
      } finally {
        controls.forEach((k) => field(k).disabled = false);
      }
    }
    field("generate").onclick = () => run(false);
    field("resume").onclick = () => run(true);
  }

  // canva-dev.ts
  mount(async (data) => {
    if (data.mime === "video/mp4") {
      if (!data.url) throw Error("Missing video URL");
      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      const bytes = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
      const src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
      try {
        await new Promise((resolve, reject) => {
          video.onloadeddata = () => resolve();
          video.onerror = () => reject();
          video.src = src;
        });
        const thumbnail = document.createElement("canvas");
        thumbnail.width = 320;
        thumbnail.height = Math.max(1, Math.round(320 * video.videoHeight / video.videoWidth));
        thumbnail.getContext("2d").drawImage(video, 0, 0, 320, thumbnail.height);
        const asset2 = await upload({ type: "video", name: "Pixel Media", url: data.url, mimeType: "video/mp4", thumbnailImageUrl: thumbnail.toDataURL("image/jpeg"), aiDisclosure: "app_generated" });
        await asset2.whenUploaded();
        await addElementAtPoint({ type: "video", ref: asset2.ref, altText: void 0 });
      } finally {
        URL.revokeObjectURL(src);
      }
      return;
    }
    const url = "data:" + data.mime + ";base64," + data.base64;
    const asset = await upload({ type: "image", name: "Pixel Media", url, thumbnailUrl: url, mimeType: data.mime, aiDisclosure: "app_generated" });
    await asset.whenUploaded();
    await addElementAtPoint({ type: "image", ref: asset.ref, altText: void 0 });
  });
})();
