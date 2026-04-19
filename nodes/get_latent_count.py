from ..constants import CATEGORY


class GetLatentCount:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "latent": ("LATENT",),
            }
        }

    RETURN_TYPES = ("INT",)
    RETURN_NAMES = ("count",)
    FUNCTION     = "run"
    CATEGORY     = CATEGORY

    def run(self, latent):
        return (latent["samples"].shape[0],)