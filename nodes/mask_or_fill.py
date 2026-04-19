import torch
from ..constants import CATEGORY


class MaskOrFill:
    @classmethod
    def INPUT_TYPES(s):
        return {
            "required": {
                "image": ("IMAGE",),
            },
            "optional": {
                "mask": ("MASK",),
            }
        }

    RETURN_TYPES = ("MASK",)
    RETURN_NAMES = ("mask",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, mask=None):
        if mask is None or not mask.any():
            batch, height, width, _ = image.shape
            mask = torch.ones((batch, height, width), dtype=torch.float32)
        return (mask,)