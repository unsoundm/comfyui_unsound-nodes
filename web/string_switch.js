import { app } from "../../scripts/app.js";

function setupStringSwitch(node) {
  if (node._ssPatched) return;
  node._ssPatched = true;

  const getEnableWidgets = () =>
    (node.widgets ?? []).filter((w) => w.name.startsWith("enable_"));

  const origWidgetChanged = node.onWidgetChanged;
  node.onWidgetChanged = function (name, value, old_value, widget) {
    origWidgetChanged?.call(this, name, value, old_value, widget);
    if (name.startsWith("enable_") && value === true) {
      for (const other of getEnableWidgets()) {
        if (other !== widget && other.value === true) {
          other.value = false;
        }
      }
      node.setDirtyCanvas(true, false);
    }
  };

  const origDrawFg = node.onDrawForeground;
  node.onDrawForeground = function (ctx) {
    origDrawFg?.call(this, ctx);

    const enableWidgets = getEnableWidgets();
    const activeIdx = enableWidgets.findIndex((w) => w.value === true);
    if (activeIdx === -1) return;

    const inputName = `text_${activeIdx + 1}`;
    const inputIdx = (this.inputs ?? []).findIndex(
      (inp) => inp.name === inputName,
    );
    if (inputIdx === -1) return;

    const abs = this.getConnectionPos(true, inputIdx);
    const lx = abs[0] - this.pos[0];
    const ly = abs[1] - this.pos[1];

    ctx.save();
    ctx.strokeStyle = "#7eb8f7";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
}

app.registerExtension({
  name: "UnsoundNodes.StringSwitch",
  nodeCreated(node) {
    if (node.comfyClass !== "StringSwitch|uns") return;
    setTimeout(() => setupStringSwitch(node), 0);
  },
  loadedGraphNode(node) {
    if (node.comfyClass !== "StringSwitch|uns") return;
    setTimeout(() => setupStringSwitch(node), 0);
  },
});
