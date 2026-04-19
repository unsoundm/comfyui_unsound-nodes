import { app } from "../../scripts/app.js";

function roundToStep(v, lo, st) {
  if (st <= 0) return v;
  return lo + Math.round((v - lo) / st) * st;
}

function setupFloatSlider(node) {
  const widgets = node.widgets;
  if (!widgets) return;

  const numberW = widgets.find((w) => w.name === "number");
  const minW = widgets.find((w) => w.name === "min_value");
  const maxW = widgets.find((w) => w.name === "max_value");
  const stepW = widgets.find((w) => w.name === "step");
  if (!numberW || !minW || !maxW || !stepW) return;
  if (numberW._sparkyPatched) return;
  numberW._sparkyPatched = true;

  function updateBounds(lo, hi, st) {
    numberW.options.min = lo;
    numberW.options.max = hi;
    numberW.options.step = st;
    const snapped = roundToStep(numberW.value, lo, st);
    numberW.value = Math.max(lo, Math.min(hi, snapped));
    node.setDirtyCanvas(true, false);
  }

  // Snap number value on every change (drag, type, arrows)
  const origNumberCb = numberW.callback;
  numberW.callback = function (v, ...rest) {
    const lo = minW.value;
    const hi = maxW.value;
    const st = stepW.value;
    const snapped = Math.max(lo, Math.min(hi, roundToStep(v, lo, st)));
    this.value = snapped; // overwrite before serialization
    origNumberCb?.call(this, snapped, ...rest);
    node.setDirtyCanvas(true, false);
  };

  const origMinCb = minW.callback;
  minW.callback = function (v, ...rest) {
    origMinCb?.call(this, v, ...rest);
    updateBounds(v, maxW.value, stepW.value);
  };

  const origMaxCb = maxW.callback;
  maxW.callback = function (v, ...rest) {
    origMaxCb?.call(this, v, ...rest);
    updateBounds(minW.value, v, stepW.value);
  };

  const origStepCb = stepW.callback;
  stepW.callback = function (v, ...rest) {
    origStepCb?.call(this, v, ...rest);
    updateBounds(minW.value, maxW.value, v);
  };

  updateBounds(minW.value, maxW.value, stepW.value);
}

app.registerExtension({
  name: "UnsoundNodes.FloatSlider",
  nodeCreated(node) {
    setTimeout(() => setupFloatSlider(node), 0);
  },
  loadedGraphNode(node) {
    setTimeout(() => setupFloatSlider(node), 0);
  },
});
