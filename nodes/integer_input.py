import sys
from ..constants import CATEGORY

class IntInput:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "value": ("FLOAT", {
                "default": 1.0,
                "min": float(-sys.maxsize),
                "max": float(sys.maxsize),
                "step": 1.0,
            }),
        }}

    RETURN_TYPES = ("INT",)
    RETURN_NAMES = ("int",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, value: float):
        return (int(value),)