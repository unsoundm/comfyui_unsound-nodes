import { app } from "../../scripts/app.js";
import { PREFIX } from "./constants.js";

const LABEL_TYPE = PREFIX + " Label";
const LABEL_TITLE = PREFIX + " Label";
const CATEGORY = "Unsound Nodes";
const EXT_NAME = "UnsoundNodes.Label";

app.registerExtension({
  name: EXT_NAME,
  registerCustomNodes() {
    class LabelNode extends LiteGraph.LGraphNode {
      static category = CATEGORY;
      static title_mode = LiteGraph.NO_TITLE;
      static collapsable = false;
      isVirtualNode = true;

      constructor(title) {
        super(title);
        this.title = LABEL_TITLE;
        this.color = "#fff0";
        this.bgcolor = "#fff0";
        this.resizable = false;
        if (!this.properties) this.properties = {};
        Object.assign(this.properties, {
          fontSize: 12,
          fontFamily: "Arial",
          fontColor: "#ffffff",
          textAlign: "left",
          backgroundColor: "transparent",
          padding: 0,
          borderRadius: 0,
          angle: 0,
        });
      }

      drawLabel(ctx) {
        this.flags = this.flags || {};
        this.flags.allow_interaction = !this.flags.pinned;
        this.color = "#fff0";
        this.bgcolor = "#fff0";

        ctx.save();
        const fontSize = Math.max(Number(this.properties.fontSize) || 1, 1);
        ctx.font = `${fontSize}px ${this.properties.fontFamily || "Arial"}`;

        const padding = Number(this.properties.padding) || 0;
        const lines = (this.title ?? "")
          .replace(/\\n/g, "\n")
          .replace(/\n*$/, "")
          .split("\n");

        this.size[0] =
          Math.max(...lines.map((l) => ctx.measureText(l).width)) + padding * 2;
        this.size[1] = fontSize * lines.length + padding * 2;

        const angle = parseInt(String(this.properties.angle ?? 0)) || 0;
        if (angle) {
          ctx.translate(this.size[0] / 2, this.size[1] / 2);
          ctx.rotate((angle * Math.PI) / 180);
          ctx.translate(-this.size[0] / 2, -this.size[1] / 2);
        }

        const bg = this.properties.backgroundColor;
        if (bg && bg !== "transparent") {
          const r = Number(this.properties.borderRadius) || 0;
          ctx.beginPath();
          if (ctx.roundRect)
            ctx.roundRect(0, 0, this.size[0], this.size[1], [r]);
          else ctx.rect(0, 0, this.size[0], this.size[1]);
          ctx.fillStyle = bg;
          ctx.fill();
        }

        const align = this.properties.textAlign || "left";
        ctx.textAlign = align;
        ctx.textBaseline = "top";
        ctx.fillStyle = this.properties.fontColor || "#ffffff";
        let textX = padding;
        if (align === "center") textX = this.size[0] / 2;
        else if (align === "right") textX = this.size[0] - padding;

        let y = padding;
        for (const line of lines) {
          ctx.fillText(line || " ", textX, y);
          y += fontSize;
        }
        ctx.restore();
      }

      onDblClick(event, pos, canvas) {
        LGraphCanvas.active_canvas.showShowNodePanel(this);
      }

      inResizeCorner() {
        return false;
      }
    }

    // Intercept drawNode for label rendering
    const oldDrawNode = LGraphCanvas.prototype.drawNode;
    LGraphCanvas.prototype.drawNode = function (node, ctx) {
      if (node instanceof LabelNode) {
        node.bgcolor = "transparent";
        node.color = "transparent";
        const v = oldDrawNode.apply(this, arguments);
        node.drawLabel(ctx);
        return v;
      }
      return oldDrawNode.apply(this, arguments);
    };

    // Click-through for pinned labels
    const oldGetNodeOnPos = LGraph.prototype.getNodeOnPos;
    LGraph.prototype.getNodeOnPos = function (x, y, nodes_list) {
      if (nodes_list && app.canvas?.pointer_is_down) {
        const isDoubleClick =
          LiteGraph.getTime() - LGraphCanvas.active_canvas.last_mouseclick <
          300;
        if (!isDoubleClick) {
          nodes_list = [...nodes_list].filter(
            (n) => !(n instanceof LabelNode) || !n.flags?.pinned,
          );
        }
      }
      return oldGetNodeOnPos.apply(this, [x, y, nodes_list]);
    };

    LiteGraph.registerNodeType(LABEL_TYPE, LabelNode);
    LiteGraph.registered_node_types[LABEL_TYPE].title = LABEL_TITLE;
  },
});
