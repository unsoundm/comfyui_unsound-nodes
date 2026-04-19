import { app } from "../../scripts/app.js";

const PREVIEW_TYPES = new Set(["PreviewImage", "SaveImage", "LoadImage"]);

app.registerExtension({
  name: "UnsoundNodes.OpenImagesInTabs",

  beforeRegisterNodeDef(nodeType, nodeData) {
    if (!PREVIEW_TYPES.has(nodeData.name)) return;

    const orig = nodeType.prototype.getExtraMenuOptions;
    nodeType.prototype.getExtraMenuOptions = function (_, options) {
      orig?.call(this, _, options);

      const imgs = this.imgs;
      if (!imgs?.length) return;

      options.push(null);

      if (imgs.length === 1) {
        options.push({
          content: "🖼️ Open image in new tab",
          callback: () => window.open(imgs[0].src, "_blank"),
        });
      } else {
        options.push({
          content: `🖼️ Open all ${imgs.length} images in tabs`,
          callback: () => {
            imgs.forEach((img, i) => {
              console.log("============", img.src);
              //window.open("http://localhost/sample/first.aspx", "1");
              setTimeout(() => window.open(img.src, i), i * 700);
            });
          },
        });

        // imgs.forEach((img, i) => {
        //   options.push({
        //     content: `  ↳ Image ${i + 1}`,
        //     callback: () => window.open(img.src, "_blank"),
        //   });
        // });
      }
    };
  },
});
