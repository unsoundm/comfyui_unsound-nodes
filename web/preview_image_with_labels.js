import { app } from "../../scripts/app.js";

const NODE_CLASS = "PreviewImageWithLabels|uns";

function ensureLabelWidget(node) {
  let w = node.widgets?.find((w) => w.name === "__uns_label");
  if (!w) {
    w = node.addWidget("text", "__uns_label", "", () => {});
  }
  return w;
}

function syncLabel(node) {
  if (!node.__uns_labels) return;
  const idx = node.imageIndex ?? 0;
  const w = ensureLabelWidget(node);
  w.value = node.__uns_labels[idx] ?? "";
}

app.registerExtension({
  name: "UnsoundNodes.PreviewImageWithLabels",

  async setup() {
    app.api.addEventListener("executed", ({ detail }) => {
      if (!detail?.output) return;
      const node = app.graph.getNodeById(detail.node);
      if (!node || node.comfyClass !== NODE_CLASS) return;

      node.__uns_labels = detail.output.labels ?? [];
      node.__uns_lastImageIndex = -1;
      syncLabel(node);
    });
  },

  nodeCreated(node) {
    if (node.comfyClass !== NODE_CLASS) return;

    ensureLabelWidget(node);

    const origDrawFg = node.onDrawForeground?.bind(node);
    node.onDrawForeground = function (ctx) {
      origDrawFg?.(ctx);
      const idx = this.imageIndex ?? 0;
      if (idx !== this.__uns_lastImageIndex) {
        this.__uns_lastImageIndex = idx;
        syncLabel(this);
      }
    };
  },
});
