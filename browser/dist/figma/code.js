(() => {
  // figma.ts
  figma.showUI(__html__, { width: 340, height: 620 });
  figma.ui.onmessage = async ({ bytes }) => {
    try {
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
