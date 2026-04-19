import torch
from ..constants import CATEGORY


class FloatSlider:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "number":    ("FLOAT", {"default": 0.0,  "min": -10000.0, "max": 10000.0, "step": 0.001, "display": "slider"}),
            "min_value": ("FLOAT", {"default": 0.0,  "min": -10000.0, "max": 10000.0, "step": 0.001, "display": "number",
                                    "tooltip": "Output will never go below this value."}),
            "max_value": ("FLOAT", {"default": 1.0,  "min": -10000.0, "max": 10000.0, "step": 0.001, "display": "number",
                                    "tooltip": "Output will never go above this value."}),
            "step":      ("FLOAT", {"default": 0.01, "min": 0.0001,   "max": 100.0,   "step": 0.001, "display": "number",
                                    "tooltip": "Drag step size for the slider."}),
        }}

    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("float",)
    FUNCTION = "run"
    CATEGORY = CATEGORY
    INPUT_IS_LIST = False
    OUTPUT_IS_LIST = (False,)

    def run(self, number, min_value, max_value, step):
        number = max(min_value, min(max_value, number))
        return (number,)