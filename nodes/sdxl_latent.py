import torch
from ..constants import CATEGORY


class SDXLLatent:
    RESOLUTIONS = {
        "[Square] 1024 × 1024":       (1024, 1024),
        "[Landscape] 1216 × 832":     (1216,  832),
        "[Portrait] 832 × 1216":      ( 832, 1216),
        "[Landscape Wide] 1536 × 640":(1536,  640),
        "[Portrait Tall] 640 × 1536": ( 640, 1536),
    }

    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "resolution": (list(s.RESOLUTIONS.keys()), {"default": "[Square] 1024 × 1024"}),
            "batch_size": ("INT", {"default": 1, "min": 1, "max": 64}),
        }}

    RETURN_TYPES = ("LATENT", "INT", "INT")
    RETURN_NAMES = ("latent", "width", "height")
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, resolution, batch_size):
        width, height = self.RESOLUTIONS[resolution]
        latent = torch.zeros([batch_size, 4, height // 8, width // 8])
        return ({"samples": latent}, width, height)
