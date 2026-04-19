from ..constants import CATEGORY


class StringSwitch:
    @classmethod
    def INPUT_TYPES(s):
        required = {}
        optional = {}
        for i in range(1, 11):
            required[f"enable_{i}"] = ("BOOLEAN", {
                "default": False,
                "label_on":  "✓ selected",
                "label_off": "—",
                "tooltip": "Rename this label to identify the input. Only one can be selected at a time.",
            })
            optional[f"text_{i}"] = ("STRING", {"forceInput": True})
        return {"required": required, "optional": optional}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, **kwargs):
        for i in range(1, 11):
            if kwargs.get(f"enable_{i}", False):
                text = kwargs.get(f"text_{i}", None)
                return (text if text is not None else "",)
        return ("",)
