from nodes import LoraLoader as _ComfyLoraLoader
from ..constants import CATEGORY


class LoraLoader(_ComfyLoraLoader):
    @classmethod
    def INPUT_TYPES(s):
        base = super().INPUT_TYPES()
        return {
            "required": {
                "model":          base["required"]["model"],
                "lora_name":      base["required"]["lora_name"],
                "strength_model": base["required"]["strength_model"],
                "strength_clip":  base["required"]["strength_clip"],
                "enabled":        ("BOOLEAN", {"default": True, "label_on": "ON", "label_off": "OFF"}),
            },
            "optional": {
                "input_string":  ("STRING", {"forceInput": True, "default": ""}),
                "clip":          ("CLIP",),
                "trigger_words": ("STRING", {"default": "", "multiline": False}),
            }
        }

    RETURN_TYPES = ("MODEL", "STRING", "CLIP",)
    RETURN_NAMES = ("model", "string", "clip",)
    FUNCTION = "load"
    CATEGORY = CATEGORY

    def load(self, model, lora_name, strength_model, strength_clip, enabled, input_string=None, clip=None, trigger_words=""):
        if not enabled:
            return (model, input_string, clip,)

        model_out, clip_out = self.load_lora(model, clip, lora_name, strength_model, strength_clip)

        words = trigger_words.strip()
        if input_string is None:
            string_out = words if words else None
        else:
            string_out = input_string + ", " + words if words else input_string

        return (model_out, string_out, clip_out,)