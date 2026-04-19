import torch
from ..constants import CATEGORY


class FractionSlider:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "value": ("FLOAT", {"default": 0.5, "min": 0.0, "max": 1.0, "step": 0.01, "display": "slider"}),
        }}

    RETURN_TYPES = ("FLOAT", "INT")
    RETURN_NAMES = ("float", "int")
    FUNCTION = "run"
    CATEGORY = CATEGORY
    INPUT_IS_LIST = False
    OUTPUT_IS_LIST = (False, False)

    def run(self, value):
        f = round(value, 2)
        i = round(f * 100)
        return (f, i)
