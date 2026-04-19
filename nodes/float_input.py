import sys
from ..constants import CATEGORY

class FloatInput:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "value": ("FLOAT", {
                "default": 1.0,
                "min": -sys.float_info.max,
                "max": sys.float_info.max,
                "step": 0.01,
            }),
        }}

    RETURN_TYPES = ("FLOAT",)
    RETURN_NAMES = ("float",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, value):
        return (value,)