import { app } from "../../scripts/app.js";
import { PREFIX } from "./constants.js";

const LGraphNode = LiteGraph.LGraphNode;

const SET_TYPE = PREFIX + " SetNode";
const GET_TYPE = PREFIX + " GetNode";
const SET_TITLE = PREFIX + " Set Node";
const GET_TITLE = PREFIX + " Get Node";
const CATEGORY = "Unsound Nodes";
const SEP = " | ";
const ANY = "*";
const PROP_SR = "Node name for S&R";
const PROP_PREV = "previousName";
const EXT_SET = "UnsoundNodes.SetNode";
const EXT_GET = "UnsoundNodes.GetNode";

const TYPE_COLORS = {
  STRING: { color: "#1a3a1a", bgcolor: "#2a5a2a" },
  INT: { color: "#3a1a1a", bgcolor: "#5a2a2a" },
  FLOAT: { color: "#3a1a1a", bgcolor: "#5a2a2a" },
  IMAGE: { color: "#1a1a3a", bgcolor: "#2a2a6a" },
  MASK: { color: "#2a2a2a", bgcolor: "#4a4a4a" },
  LATENT: { color: "#1a2a3a", bgcolor: "#2a4a5a" },
  MODEL: { color: "#1a1a2a", bgcolor: "#2a3a5a" },
  VAE: { color: "#3a1a3a", bgcolor: "#5a2a5a" },
  CLIP: { color: "#3a3a1a", bgcolor: "#5a5a2a" },
};

function applyTypeColor(node, type) {
  const colors = TYPE_COLORS[type?.toUpperCase()];
  if (colors) {
    node.color = colors.color;
    node.bgcolor = colors.bgcolor;
  } else {
    delete node.color;
    delete node.bgcolor;
  }
  app.canvas?.setDirty(true, true);
}

function getLink(graph, linkId) {
  if (linkId == null) return null;
  if (graph.getLink) return graph.getLink(linkId);
  return graph._links instanceof Map
    ? graph._links.get(linkId)
    : (graph._links?.[linkId] ?? null);
}

// region SetNode
app.registerExtension({
  name: EXT_SET,
  registerCustomNodes() {
    class SetNode extends LGraphNode {
      static category = CATEGORY;
      serialize_widgets = true;
      isVirtualNode = true;

      constructor(title) {
        super(title);
        this.title = SET_TITLE;
        if (!this.properties) this.properties = {};
        this.properties[PROP_PREV] = "";
        this.properties[PROP_SR] = SET_TYPE;

        this.addWidget("text", "name", "", () => {
          if (!this.graph || app.configuringGraph) return;
          this.validateName(this.graph);
          if (this.widgets[0].value !== "") {
            this.title = SET_TITLE + SEP + this.widgets[0].value;
          }
          this.update();
          this.properties[PROP_PREV] = this.widgets[0].value;
        });

        this.addInput(ANY, ANY);
        this.addOutput(ANY, ANY);
      }

      onConnectionsChange(slotType, slot, isConnect, link_info) {
        if (app.configuringGraph) return;

        if (slotType === LiteGraph.INPUT && !isConnect) {
          this.inputs[slot].type = ANY;
          this.inputs[slot].name = ANY;
          this.outputs[0].type = ANY;
          this.outputs[0].name = ANY;
          applyTypeColor(this, null);
          this.update();
          return;
        }

        if (link_info && slotType === LiteGraph.INPUT && isConnect) {
          const link = getLink(this.graph, this.inputs[0]?.link);
          const sourceNode = link
            ? this.graph.getNodeById(link.origin_id)
            : null;
          const type = sourceNode?.outputs?.[link?.origin_slot]?.type;
          if (type) {
            this.inputs[0].type = type;
            this.inputs[0].name = type;
            this.outputs[0].type = type;
            this.outputs[0].name = type;
            if (this.title === SET_TITLE) {
              this.title = SET_TITLE + SEP + type;
            }
            applyTypeColor(this, type);
          }
          this.update();
        }
      }

      validateName(graph) {
        let name = this.widgets[0].value;
        if (!name) return;
        const existing = new Set(
          graph._nodes
            .filter((n) => n.type === SET_TYPE && n !== this)
            .map((n) => n.widgets[0].value),
        );
        const base = name;
        let i = 0;
        while (existing.has(name)) name = base + "_" + i++;
        this.widgets[0].value = name;
        this.title = SET_TITLE + SEP + name;
      }

      update() {
        if (!this.graph) return;
        const name = this.widgets[0].value;
        if (!name) return;
        for (const node of this.graph._nodes) {
          if (node.type === GET_TYPE && node.widgets[0].value === name) {
            node.setType(this.inputs[0].type);
          }
        }
        app.canvas?.setDirty(true, true);
      }
    }

    LiteGraph.registerNodeType(SET_TYPE, SetNode);
    LiteGraph.registered_node_types[SET_TYPE].title = SET_TITLE;
  },
});

// region GetNode
app.registerExtension({
  name: EXT_GET,
  registerCustomNodes() {
    class GetNode extends LGraphNode {
      static category = CATEGORY;
      serialize_widgets = true;
      isVirtualNode = true;

      constructor(title) {
        super(title);
        this.title = GET_TITLE;
        if (!this.properties) this.properties = {};
        this.properties[PROP_SR] = GET_TYPE;

        const comboOptions = {};
        Object.defineProperty(comboOptions, "values", {
          get: () => {
            if (!this.graph) return [""];
            const names = this.graph._nodes
              .filter((n) => n.type === SET_TYPE && n.widgets[0].value)
              .map((n) => n.widgets[0].value)
              .sort();
            return names.length ? names : [""];
          },
          enumerable: true,
          configurable: true,
        });

        this.addWidget(
          "combo",
          "name",
          "",
          () => {
            if (!app.configuringGraph) this.onRename();
          },
          comboOptions,
        );

        this.addOutput(ANY, ANY);
      }

      setType(type) {
        this.outputs[0].type = type;
        this.outputs[0].name = type;
        applyTypeColor(this, type === ANY ? null : type);
        app.canvas?.setDirty(true, true);
      }

      onRename() {
        const setter = this.findSetter();
        if (setter) {
          this.setType(setter.inputs[0].type);
          this.title = GET_TITLE + SEP + setter.widgets[0].value;
        } else {
          this.setType(ANY);
          const name = this.widgets[0].value;
          this.title = name ? GET_TITLE + SEP + name : GET_TITLE;
        }
        app.canvas?.setDirty(true, true);
      }

      findSetter() {
        const name = this.widgets[0].value;
        if (!name || !this.graph) return null;
        return (
          this.graph._nodes.find(
            (n) => n.type === SET_TYPE && n.widgets[0].value === name,
          ) ?? null
        );
      }

      getInputLink(slot) {
        const setter = this.findSetter();
        if (!setter) return null;
        const slotInfo = setter.inputs[slot];
        if (!slotInfo || slotInfo.link == null) return null;
        return getLink(this.graph, slotInfo.link);
      }
    }

    LiteGraph.registerNodeType(GET_TYPE, GetNode);
    LiteGraph.registered_node_types[GET_TYPE].title = GET_TITLE;
  },
});

// import { app } from "../../scripts/app.js";
// import { PREFIX } from "./constants.js";

// const LGraphNode = LiteGraph.LGraphNode;

// const SET_TYPE = PREFIX + " SetNode";
// const GET_TYPE = PREFIX + " GetNode";
// const SET_TITLE = PREFIX + " Set Node";
// const GET_TITLE = PREFIX + " Get Node";
// const CATEGORY = "Unsound Nodes";
// const SEP = " | ";
// const ANY = "*";
// const PROP_SR = "Node name for S&R";
// const PROP_PREV = "previousName";
// const EXT_SET = "UnsoundNodes.SetNode";
// const EXT_GET = "UnsoundNodes.GetNode";

// function getLink(graph, linkId) {
//   if (linkId == null) return null;
//   if (graph.getLink) return graph.getLink(linkId);
//   return graph._links instanceof Map
//     ? graph._links.get(linkId)
//     : (graph._links?.[linkId] ?? null);
// }

// // region SetNode
// app.registerExtension({
//   name: EXT_SET,
//   registerCustomNodes() {
//     class SetNode extends LGraphNode {
//       static category = CATEGORY;
//       serialize_widgets = true;
//       isVirtualNode = true;

//       constructor(title) {
//         super(title);
//         this.title = SET_TITLE;
//         if (!this.properties) this.properties = {};
//         this.properties[PROP_PREV] = "";
//         this.properties[PROP_SR] = SET_TYPE;

//         this.addWidget("text", "name", "", () => {
//           if (!this.graph || app.configuringGraph) return;
//           this.validateName(this.graph);
//           if (this.widgets[0].value !== "") {
//             this.title = SET_TITLE + SEP + this.widgets[0].value;
//           }
//           this.update();
//           this.properties[PROP_PREV] = this.widgets[0].value;
//         });

//         this.addInput(ANY, ANY);
//         this.addOutput(ANY, ANY);
//       }

//       onConnectionsChange(slotType, slot, isConnect, link_info) {
//         if (app.configuringGraph) return;

//         if (slotType === LiteGraph.INPUT && !isConnect) {
//           this.inputs[slot].type = ANY;
//           this.inputs[slot].name = ANY;
//           this.outputs[0].type = ANY;
//           this.outputs[0].name = ANY;
//           this.update();
//           return;
//         }

//         if (link_info && slotType === LiteGraph.INPUT && isConnect) {
//           const link = getLink(this.graph, this.inputs[0]?.link);
//           const sourceNode = link
//             ? this.graph.getNodeById(link.origin_id)
//             : null;
//           const type = sourceNode?.outputs?.[link?.origin_slot]?.type;
//           if (type) {
//             this.inputs[0].type = type;
//             this.inputs[0].name = type;
//             this.outputs[0].type = type;
//             this.outputs[0].name = type;
//             if (this.title === SET_TITLE) {
//               this.title = SET_TITLE + SEP + type;
//             }
//           }
//           this.update();
//         }
//       }

//       validateName(graph) {
//         let name = this.widgets[0].value;
//         if (!name) return;
//         const existing = new Set(
//           graph._nodes
//             .filter((n) => n.type === SET_TYPE && n !== this)
//             .map((n) => n.widgets[0].value),
//         );
//         const base = name;
//         let i = 0;
//         while (existing.has(name)) name = base + "_" + i++;
//         this.widgets[0].value = name;
//         this.title = SET_TITLE + SEP + name;
//       }

//       update() {
//         if (!this.graph) return;
//         const name = this.widgets[0].value;
//         if (!name) return;
//         for (const node of this.graph._nodes) {
//           if (node.type === GET_TYPE && node.widgets[0].value === name) {
//             node.setType(this.inputs[0].type);
//           }
//         }
//         app.canvas?.setDirty(true, true);
//       }
//     }

//     LiteGraph.registerNodeType(SET_TYPE, SetNode);
//     LiteGraph.registered_node_types[SET_TYPE].title = SET_TITLE;
//   },
// });

// // region GetNode
// app.registerExtension({
//   name: EXT_GET,
//   registerCustomNodes() {
//     class GetNode extends LGraphNode {
//       static category = CATEGORY;
//       serialize_widgets = true;
//       isVirtualNode = true;

//       constructor(title) {
//         super(title);
//         this.title = GET_TITLE;
//         if (!this.properties) this.properties = {};
//         this.properties[PROP_SR] = GET_TYPE;

//         const comboOptions = {};
//         Object.defineProperty(comboOptions, "values", {
//           get: () => {
//             if (!this.graph) return [""];
//             const names = this.graph._nodes
//               .filter((n) => n.type === SET_TYPE && n.widgets[0].value)
//               .map((n) => n.widgets[0].value)
//               .sort();
//             return names.length ? names : [""];
//           },
//           enumerable: true,
//           configurable: true,
//         });

//         this.addWidget(
//           "combo",
//           "name",
//           "",
//           () => {
//             if (!app.configuringGraph) this.onRename();
//           },
//           comboOptions,
//         );

//         this.addOutput(ANY, ANY);
//       }

//       setType(type) {
//         this.outputs[0].type = type;
//         this.outputs[0].name = type;
//         app.canvas?.setDirty(true, true);
//       }

//       onRename() {
//         const setter = this.findSetter();
//         if (setter) {
//           this.setType(setter.inputs[0].type);
//           this.title = GET_TITLE + SEP + setter.widgets[0].value;
//         } else {
//           this.setType(ANY);
//           const name = this.widgets[0].value;
//           this.title = name ? GET_TITLE + SEP + name : GET_TITLE;
//         }
//         app.canvas?.setDirty(true, true);
//       }

//       findSetter() {
//         const name = this.widgets[0].value;
//         if (!name || !this.graph) return null;
//         return (
//           this.graph._nodes.find(
//             (n) => n.type === SET_TYPE && n.widgets[0].value === name,
//           ) ?? null
//         );
//       }

//       getInputLink(slot) {
//         const setter = this.findSetter();
//         if (!setter) return null;
//         const slotInfo = setter.inputs[slot];
//         if (!slotInfo || slotInfo.link == null) return null;
//         return getLink(this.graph, slotInfo.link);
//       }
//     }

//     LiteGraph.registerNodeType(GET_TYPE, GetNode);
//     LiteGraph.registered_node_types[GET_TYPE].title = GET_TITLE;
//   },
// });
