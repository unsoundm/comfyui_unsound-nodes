import torch
from ..constants import CATEGORY


class RepeatImageBatch:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
            "count": ("INT", {"default": 2, "min": 2, "max": 256}),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, count):
        if image.dtype != torch.float32:
            image = image.to(torch.float32) / 255.0
        return (torch.cat([image] * count, dim=0),)

    @classmethod
    def IS_CHANGED(cls, **kwargs):
        return float("nan")