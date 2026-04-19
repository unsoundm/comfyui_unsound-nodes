import torch
from ..constants import CATEGORY


class FlipImage:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
            "axis":  (["X (horizontal)", "Y (vertical)", "XY (both)"],),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, axis):
        # image shape: (batch, height, width, channels)
        if axis == "X (horizontal)":
            return (torch.flip(image, dims=[2]),)
        elif axis == "Y (vertical)":
            return (torch.flip(image, dims=[1]),)
        else:  # XY
            return (torch.flip(image, dims=[1, 2]),)