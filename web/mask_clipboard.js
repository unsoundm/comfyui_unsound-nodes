import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

let maskClipboard = null;

function parseWidgetValue(val) {
  if (!val || typeof val !== "string") return null;
  let type = "input";
  const typeMatch = val.match(/^(.*)\s+\[(\w+)\]$/);
  let path = val;
  if (typeMatch) {
    path = typeMatch[1];
    type = typeMatch[2];
  }
  const lastSlash = path.lastIndexOf("/");
  if (lastSlash >= 0) {
    return {
      filename: path.slice(lastSlash + 1),
      subfolder: path.slice(0, lastSlash),
      type,
    };
  }
  return { filename: path, subfolder: "", type };
}

function viewUrl({ filename, subfolder, type }) {
  return api.apiURL(
    `/view?filename=${encodeURIComponent(filename)}` +
      `&subfolder=${encodeURIComponent(subfolder || "")}` +
      `&type=${encodeURIComponent(type || "input")}` +
      `&t=${Date.now()}`,
  );
}

function loadImg(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load: " + url));
    img.src = url;
  });
}

function toast(severity, summary, life = 3000) {
  app.extensionManager?.toast?.add?.({ severity, summary, life });
}

function getImageWidget(node) {
  return node.widgets?.find((w) => w.name === "image");
}

function copyMask(node) {
  const widget = getImageWidget(node);
  if (!widget?.value) {
    toast("warn", "No image loaded in this node");
    return;
  }
  maskClipboard = { widgetValue: widget.value };
  console.log("[UnsoundNodes] Mask copied from:", widget.value);
  toast("success", "Mask copied");
}

async function pasteMask(node) {
  if (!maskClipboard) {
    toast("warn", "No mask in clipboard — copy a mask first");
    return;
  }

  const currentWidget = getImageWidget(node);
  if (!currentWidget?.value) {
    toast("warn", "No image loaded in this node");
    return;
  }

  const maskRef = parseWidgetValue(maskClipboard.widgetValue);
  const currentRef = parseWidgetValue(currentWidget.value);
  if (!maskRef || !currentRef) {
    toast("error", "Could not parse image references");
    return;
  }

  try {
    const [maskImg, currentImg] = await Promise.all([
      loadImg(viewUrl(maskRef)),
      loadImg(viewUrl(currentRef)),
    ]);

    const w = currentImg.naturalWidth;
    const h = currentImg.naturalHeight;

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(currentImg, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(maskImg, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";

    await new Promise((r) => setTimeout(r, 0));

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error("toBlob returned null"));
      }, "image/png");
    });

    const fname = "uns_mask_" + Date.now() + ".png";
    const fd = new FormData();
    fd.append("image", blob, fname);
    fd.append("subfolder", "clipspace");
    fd.append("type", "input");
    fd.append("overwrite", "false");

    const resp = await api.fetchApi("/upload/image", {
      method: "POST",
      body: fd,
    });
    if (!resp.ok) throw new Error("Upload failed: " + resp.status);

    const data = await resp.json();
    if (!data.name) throw new Error("Server returned no filename");

    const newValue =
      (data.subfolder ? data.subfolder + "/" : "") +
      data.name +
      (data.type ? " [" + data.type + "]" : "");

    currentWidget.value = newValue;

    const preview = new Image();
    preview.crossOrigin = "anonymous";
    preview.onload = () => {
      node.imgs = [preview];
      node.imageIndex = 0;
      app.graph?.setDirtyCanvas(true, false);
    };
    preview.onerror = () => {
      node.imgs = null;
      app.graph?.setDirtyCanvas(true, false);
    };
    preview.src = viewUrl(parseWidgetValue(newValue));

    toast("success", "Mask applied");
  } catch (err) {
    console.error("[UnsoundNodes] pasteMask error:", err);
    toast("error", "Failed to apply mask: " + err.message, 6000);
  }
}

app.registerExtension({
  name: "UnsoundNodes.MaskClipboard",

  beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== "LoadImage") return;

    const orig = nodeType.prototype.getExtraMenuOptions;
    nodeType.prototype.getExtraMenuOptions = function (_, options) {
      orig?.call(this, _, options);

      const node = this;
      options.push(null);
      options.push({
        content: "🎭 Copy mask (Clipspace)",
        callback: () => copyMask(node),
      });
      options.push({
        content: "🎭 Paste mask (Clipspace)",
        callback: () => pasteMask(node),
      });
    };
  },
});
