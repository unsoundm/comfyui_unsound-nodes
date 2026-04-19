import torch
from comfy.utils import common_upscale
from ..constants import CATEGORY

MAX_RESOLUTION = 16384
UPSCALE_METHODS = ["nearest-exact", "bilinear", "area", "bicubic", "lanczos"]
KEEP_PROPORTION = ["stretch", "resize", "crop", "pad"]


class ImageResize:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image":            ("IMAGE",),
                "width":            ("INT",  {"default": 512, "min": 0, "max": MAX_RESOLUTION, "step": 1}),
                "height":           ("INT",  {"default": 512, "min": 0, "max": MAX_RESOLUTION, "step": 1}),
                "upscale_method":   (UPSCALE_METHODS,),
                "keep_proportion":  (KEEP_PROPORTION, {"default": "stretch"}),
                "divisible_by":     ("INT",  {"default": 8, "min": 0, "max": 512, "step": 1}),
            },
            "optional": {
                "mask": ("MASK",),
            },
        }

    RETURN_TYPES = ("IMAGE", "INT", "INT", "MASK")
    RETURN_NAMES = ("image", "width", "height", "mask")
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, width, height, upscale_method, keep_proportion, divisible_by, mask=None):
        B, H, W, C = image.shape

        if width == 0:
            width = W
        if height == 0:
            height = H

        if keep_proportion == "resize":
            ratio = min(width / W, height / H)
            width  = round(W * ratio)
            height = round(H * ratio)
        elif keep_proportion == "crop":
            ratio = max(width / W, height / H)
            width  = round(W * ratio)
            height = round(H * ratio)

        if divisible_by > 1:
            width  = max(divisible_by, width  - width  % divisible_by)
            height = max(divisible_by, height - height % divisible_by)

        crop = "center" if keep_proportion == "crop" else "disabled"

        image = image.movedim(-1, 1)
        image = common_upscale(image, width, height, upscale_method, crop)
        image = image.movedim(1, -1)

        if mask is not None:
            mask = mask.unsqueeze(1)
            mask = torch.nn.functional.interpolate(mask, size=(height, width), mode="nearest")
            mask = mask.squeeze(1)
        else:
            mask = torch.zeros((B, height, width), dtype=torch.float32)

        return (image, image.shape[2], image.shape[1], mask)