from ..constants import CATEGORY


class GetImageCount:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
        }}

    RETURN_TYPES = ("IMAGE", "INT",)
    RETURN_NAMES = ("image", "count",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image):
        return (image, image.shape[0],)