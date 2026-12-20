(() => {
  // figma.ts
  figma.showUI(__html__, { width: 340, height: 690 });
  figma.ui.onmessage = async ({ bytes, colors, video }) => {
    try {
      if (colors) {
        if (!Array.isArray(colors) || colors.length < 1 || colors.length > 5 || colors.some((c) => !/^#[0-9a-f]{6}$/.test(c))) throw Error();
        const chips = colors.map((hex, i) => {
          const chip = figma.createRectangle();
          chip.resize(96, 96);
          chip.name = hex;
          chip.x = figma.viewport.center.x - 48 * colors.length + i * 96;
          chip.y = figma.viewport.center.y - 48;
          const [r, g, b] = [1, 3, 5].map((pos) => parseInt(hex.slice(pos, pos + 2), 16) / 255);
          chip.fills = [{ type: "SOLID", color: { r, g, b } }];
          return chip;
        });
        figma.currentPage.selection = chips;
        figma.viewport.scrollAndZoomIntoView(chips);
        figma.ui.postMessage({ inserted: true });
        return;
      }
      if (video) {
        const clip = await figma.createVideoAsync(new Uint8Array(bytes));
        const layer2 = figma.createRectangle();
        layer2.name = "Pixel Media clip";
        layer2.resize(960, 540);
        layer2.x = figma.viewport.center.x - 480;
        layer2.y = figma.viewport.center.y - 270;
        layer2.fills = [{ type: "VIDEO", videoHash: clip.hash, scaleMode: "FIT" }];
        figma.currentPage.selection = [layer2];
        figma.viewport.scrollAndZoomIntoView([layer2]);
        figma.ui.postMessage({ inserted: true });
        return;
      }
      const image = figma.createImage(new Uint8Array(bytes));
      const { width, height } = await image.getSizeAsync();
      const layer = figma.createRectangle();
      layer.name = "Pixel Media";
      layer.resize(width, height);
      layer.x = figma.viewport.center.x - width / 2;
      layer.y = figma.viewport.center.y - height / 2;
      layer.fills = [{ type: "IMAGE", imageHash: image.hash, scaleMode: "FIT" }];
      figma.currentPage.selection = [layer];
      figma.viewport.scrollAndZoomIntoView([layer]);
      figma.ui.postMessage({ inserted: true });
    } catch (e) {
      figma.ui.postMessage({ inserted: false });
    }
  };
})();
