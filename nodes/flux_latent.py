import torch
from ..constants import CATEGORY


class FluxLatent:
    RESOLUTIONS = {
        "[Square] 1024 × 1024":                  (1024, 1024),
        "[Square Large] 1414 × 1414":            (1414, 1414),
        "[Landscape] 1216 × 832":                (1216,  832),
        "[Landscape 16:9] 1360 × 768":           (1360,  768),
        "[Portrait] 832 × 1216":                 ( 832, 1216),
        "[Portrait 9:16] 768 × 1360":            ( 768, 1360),
        "[Classic Landscape 4:3] 1184 × 880":    (1184,  880),
        "[Classic Landscape 3:2] 1280 × 852":    (1280,  852),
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
