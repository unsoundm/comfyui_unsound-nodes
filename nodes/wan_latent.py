import torch
from ..constants import CATEGORY


class WANLatent:
    RESOLUTIONS = {
        "[Square] 1024 × 1024":              (1024, 1024),
        "[Square Large] 1536 × 1536":        (1536, 1536),
        "[Landscape] 1216 × 832":            (1216,  832),
        "[Landscape 3:2] 2304 × 1536":       (2304, 1536),
        "[Landscape Wide 16:9] 1536 × 864":  (1536,  864),
        "[Landscape SDXL] 1216 × 832":       (1216,  832),
        "[Portrait] 832 × 1216":             ( 832, 1216),
        "[Portrait 2:3] 1360 × 768":         (1360,  768),
        "[Portrait Tall 9:16] 864 × 1536":   ( 864, 1536),
        "[Portrait SDXL] 832 × 1216":        ( 832, 1216),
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

