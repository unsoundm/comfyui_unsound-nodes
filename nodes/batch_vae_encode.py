import torch
from ..constants import CATEGORY


class BatchVAEEncode:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "images": ("IMAGE",),
            "vae":    ("VAE",),
        }}

    RETURN_TYPES = ("LATENT",)
    RETURN_NAMES = ("latent",)
    FUNCTION = "encode"
    CATEGORY = CATEGORY

    def encode(self, images, vae):
        latents = []
        for i in range(images.shape[0]):
            frame = images[i].unsqueeze(0)  # (1, H, W, C)
            encoded = vae.encode(frame)     # (1, C, H, W)
            latents.append(encoded)
        samples = torch.cat(latents, dim=0)
        return ({"samples": samples},)