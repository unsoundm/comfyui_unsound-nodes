import { app } from "../../scripts/app.js";
import { ComfyWidgets } from "../../scripts/widgets.js";
import { PREFIX } from "./constants.js";

const NODE_NAME = PREFIX + "Display Any";

app.registerExtension({
  name: "UnsoundNodes.DisplayAny",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_NAME) return;

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      onNodeCreated?.apply(this, []);
      this.showValueWidget = ComfyWidgets["STRING"](
        this,
        "output",
        ["STRING", { multiline: true }],
        app,
      ).widget;
      this.showValueWidget.inputEl.readOnly = true;
      this.showValueWidget.serializeValue = async () => "";
    };

    const onExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function (message) {
      onExecuted?.apply(this, [message]);
      this.showValueWidget.value = message.text[0];
    };
  },
});
