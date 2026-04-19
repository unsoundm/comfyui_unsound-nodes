import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { PREFIX } from "./constants.js";

const NODE_NAME = PREFIX + " Image Comparer";
const EXT_NAME = "UnsoundNodes.ImageComparer";

function toUrl(data) {
  return api.apiURL(
    `/view?filename=${encodeURIComponent(data.filename)}&type=${data.type}` +
      `&subfolder=${data.subfolder}${app.getPreviewFormatParam()}${app.getRandParam()}`,
  );
}

app.registerExtension({
  name: EXT_NAME,
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_NAME) return;

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      onNodeCreated?.apply(this, arguments);
      if (!this.properties) this.properties = {};
      this.properties.comparer_mode ??= "Slide";
      this._imgEls = [null, null];
      this._ptrOver = false;
      this._ptrDown = false;
      this._ptrX = 0;
      this.serialize_widgets = true;

      const self = this;
      this.addCustomWidget({
        name: "comparer_canvas",
        type: "custom",
        options: {},
        value: null,
        computeSize(width) {
          return [width, Math.max(200, self.size[1] - 50)];
        },
        draw(ctx, node, width, posY, height) {
          self._drawComparer(ctx, width, posY, height);
        },
        mouse(event, pos) {
          if (event.type === "pointerenter") {
            self._ptrOver = true;
            self.setDirtyCanvas(true, false);
          } else if (event.type === "pointerleave") {
            self._ptrOver = false;
            self._ptrDown = false;
            self.setDirtyCanvas(true, false);
          } else if (event.type === "pointerdown") {
            self._ptrDown = true;
            self._ptrX = pos[0];
            self.setDirtyCanvas(true, false);
          } else if (event.type === "pointerup") {
            self._ptrDown = false;
            self.setDirtyCanvas(true, false);
          } else if (event.type === "pointermove") {
            self._ptrX = pos[0];
            self.setDirtyCanvas(true, false);
          }
          return true;
        },
      });
      this.setSize(this.computeSize());
    };

    nodeType.prototype._loadImage = function (idx, url) {
      const img = new Image();
      img.onload = () => {
        this._imgEls[idx] = img;
        this.setDirtyCanvas(true, false);
      };
      img.src = url;
      this._imgEls[idx] = null;
    };

    nodeType.prototype._drawOne = function (ctx, imgEl, x, y, w, h, cropX) {
      if (!imgEl?.naturalWidth) return;
      const aspect = imgEl.naturalWidth / imgEl.naturalHeight;
      const wAsp = w / h;
      let dw, dh;
      if (aspect > wAsp) {
        dw = w;
        dh = w / aspect;
      } else {
        dh = h;
        dw = h * aspect;
      }
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) / 2;
      const wMult = imgEl.naturalWidth / dw;
      const srcW =
        cropX != null ? (cropX - (dx - x)) * wMult : imgEl.naturalWidth;
      const dstW = cropX != null ? cropX - (dx - x) : dw;

      ctx.save();
      if (cropX != null) {
        ctx.beginPath();
        ctx.rect(dx, dy, dstW, dh);
        ctx.clip();
      }
      ctx.drawImage(imgEl, 0, 0, srcW, imgEl.naturalHeight, dx, dy, dstW, dh);
      if (cropX != null && cropX >= dx && cropX <= dx + dw) {
        ctx.beginPath();
        ctx.moveTo(cropX, dy);
        ctx.lineTo(cropX, dy + dh);
        ctx.globalCompositeOperation = "difference";
        ctx.strokeStyle = "rgba(255,255,255,1)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    };

    nodeType.prototype._drawComparer = function (ctx, width, posY, height) {
      const [a, b] = this._imgEls;
      if (this.properties?.comparer_mode === "Click") {
        this._drawOne(ctx, this._ptrDown ? b : a, 0, posY, width, height, null);
      } else {
        this._drawOne(ctx, a, 0, posY, width, height, null);
        if (this._ptrOver && b)
          this._drawOne(ctx, b, 0, posY, width, height, this._ptrX);
      }
    };

    const onExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function (output) {
      onExecuted?.apply(this, arguments);
      if (output.a_images?.[0]) this._loadImage(0, toUrl(output.a_images[0]));
      if (output.b_images?.[0]) this._loadImage(1, toUrl(output.b_images[0]));
    };
  },
});
