import random

from ..constants import CATEGORY


class RandomPickFromArray:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "text":      ("STRING", {"multiline": True, "default": ""}),
                "delimiter": ("STRING", {"default": ","}),
                "picks":     ("INT",    {"default": 1, "min": 1, "max": 256}),
                "seed":      ("INT",    {"default": 0, "min": 0, "max": 0xFFFFFFFFFFFFFFFF}),
            }
        }

    RETURN_TYPES  = ("STRING",)
    RETURN_NAMES  = ("text",)
    FUNCTION      = "run"
    CATEGORY      = CATEGORY

    def run(self, text, delimiter, picks, seed):
        parts = [p.strip() for p in text.split(delimiter) if p.strip()]

        if not parts:
            return ("",)

        # Clamp picks to available entries so we never error on small arrays
        n = min(picks, len(parts))

        rng = random.Random(seed)
        chosen = rng.sample(parts, n)

        sep = delimiter.rstrip() + " "
        return (sep.join(chosen),)
