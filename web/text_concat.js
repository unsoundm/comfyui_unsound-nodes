import { app } from "../../scripts/app.js";

const NODE_TYPE = "TextConcat|uns";
const STR_TYPE = "STRING";
const MIN_SLOTS = 1;
const INIT_SLOTS = 2;

function addTextInput(node) {
  const idx = node.inputs.length + 1;
  node.addInput(`text_${String(idx).padStart(2, "0")}`, STR_TYPE);
}

function stabilize(node) {
  while (node.inputs.length > MIN_SLOTS) {
    const last = node.inputs[node.inputs.length - 1];
    if (last.link != null) break;
    node.removeInput(node.inputs.length - 1);
  }
  addTextInput(node);
  app.canvas?.setDirty(true, true);
}

app.registerExtension({
  name: "UnsoundNodes.TextConcat",

  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_TYPE) return;

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      onNodeCreated?.apply(this, arguments);
      if (!app.configuringGraph) {
        for (let i = 0; i < INIT_SLOTS; i++) addTextInput(this);
      }
    };

    const onConnectionsChange = nodeType.prototype.onConnectionsChange;
    nodeType.prototype.onConnectionsChange = function (type) {
      onConnectionsChange?.apply(this, arguments);
      if (type === LiteGraph.INPUT) {
        clearTimeout(this._stabilizeTimer);
        this._stabilizeTimer = setTimeout(() => stabilize(this), 64);
      }
    };
  },

  loadedGraphNode(node) {
    if (node.comfyClass !== NODE_TYPE) return;
    setTimeout(() => stabilize(node), 100);
  },
});
