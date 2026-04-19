import { app } from "../../scripts/app.js";

const TOOLTIP_LINES = [
  "Evaluates a Python math expression.",
  "Inputs A–E accept numbers or numeric strings.",
  "",
  "Simple expression:   a * b + c",
  "Ternary:             x if a > b else y",
  "Multi-line:",
  "  if a > 0:",
  "    return sqrt(a)",
  "  else:",
  "    return 0",
  "",
  "Math functions: sqrt, sin, cos, tan, ceil,",
  "  floor, log, log2, log10, exp, pi, e ...",
  "",
  "Unconnected inputs used in equation = error.",
];

const BADGE_R = 7;
const TIP_W = 260;
const TIP_LINE_H = 16;
const TIP_PAD = 10;

function setupMathEval(node) {
  if (node._mathEvalPatched) return;
  node._mathEvalPatched = true;

  let hovering = false;

  const origDrawFg = node.onDrawForeground;
  node.onDrawForeground = function (ctx) {
    origDrawFg?.call(this, ctx);

    const titleH = LiteGraph.NODE_TITLE_HEIGHT ?? 30;
    const bx = this.size[0] - BADGE_R - 6;
    const by = -(titleH / 2);

    ctx.save();

    // Badge circle
    ctx.beginPath();
    ctx.arc(bx, by, BADGE_R, 0, Math.PI * 2);
    ctx.fillStyle = hovering ? "#5599ff" : "#555";
    ctx.strokeStyle = "#888";
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();

    // "?" glyph
    ctx.fillStyle = "#fff";
    ctx.font = `bold ${BADGE_R * 1.3}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", bx, by);

    // Tooltip
    if (hovering) {
      const tipH = TOOLTIP_LINES.length * TIP_LINE_H + TIP_PAD * 2;
      let tx = bx - TIP_W - BADGE_R - 4;
      let ty = by - tipH / 2;

      // Keep inside left edge
      if (tx < 0) tx = 0;

      ctx.fillStyle = "rgba(20,20,20,0.96)";
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tx, ty, TIP_W, tipH, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ddd";
      ctx.font = "11px monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      for (let i = 0; i < TOOLTIP_LINES.length; i++) {
        ctx.fillText(
          TOOLTIP_LINES[i],
          tx + TIP_PAD,
          ty + TIP_PAD + i * TIP_LINE_H,
        );
      }
    }

    ctx.restore();
  };

  const origMouseMove = node.onMouseMove;
  node.onMouseMove = function (e, pos) {
    const titleH = LiteGraph.NODE_TITLE_HEIGHT ?? 30;
    const bx = this.size[0] - BADGE_R - 6;
    const by = -(titleH / 2);
    const dx = pos[0] - bx;
    const dy = pos[1] - by;
    const was = hovering;
    hovering = dx * dx + dy * dy <= BADGE_R * BADGE_R;
    if (hovering !== was) node.setDirtyCanvas(true, false);
    return origMouseMove?.call(this, e, pos);
  };

  const origMouseLeave = node.onMouseLeave;
  node.onMouseLeave = function (e) {
    hovering = false;
    node.setDirtyCanvas(true, false);
    return origMouseLeave?.call(this, e);
  };
}

app.registerExtension({
  name: "UnsoundNodes.MathEval",
  nodeCreated(node) {
    if (node.comfyClass !== "MathEval|uns") return;
    setTimeout(() => setupMathEval(node), 0);
  },
  loadedGraphNode(node) {
    if (node.comfyClass !== "MathEval|uns") return;
    setTimeout(() => setupMathEval(node), 0);
  },
});
