from ..constants import CATEGORY


class StringToArray:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "text":      ("STRING", {"default": ""}),
            "delimiter": ("STRING", {"default": ","}),
            "repeat":    ("INT",    {"default": 1, "min": 1, "max": 256}),
        }}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("array",)
    OUTPUT_IS_LIST = (True,)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, text, delimiter, repeat):
        parts = [p.strip() for p in text.split(delimiter)]
        return (parts * repeat,)