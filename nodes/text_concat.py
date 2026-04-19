from ..constants import CATEGORY


class _FlexStringInput(dict):
    def __missing__(self, key):
        return ("STRING", {"forceInput": True})


class TextConcat:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "separator": ("STRING", {"default": "", "multiline": False}),
            },
            "optional": _FlexStringInput(),
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION     = "run"
    CATEGORY     = CATEGORY

    def run(self, separator="", **kwargs):
        parts = [
            v for k, v in sorted(kwargs.items())
            if k.startswith("text_") and v
        ]
        return (separator.join(parts),)