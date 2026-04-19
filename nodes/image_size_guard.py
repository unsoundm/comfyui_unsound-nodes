from ..constants import CATEGORY


class ImageSizeGuard:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image":             ("IMAGE",),
            "constraint_width":  ("INT", {"default": 1024, "min": 1, "max": 8192, "step": 8}),
            "constraint_height": ("INT", {"default": 1024, "min": 1, "max": 8192, "step": 8}),
            "enabled":           ("BOOLEAN", {"default": True,
                                              "label_on":  "checking enabled",
                                              "label_off": "checking disabled"}),
            "mode":              ("BOOLEAN", {"default": False,
                                              "label_on":  "no larger than",
                                              "label_off": "exact match"}),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, constraint_width, constraint_height, enabled, mode):
        if not enabled:
            return (image,)

        # image tensor shape: (batch, height, width, channels)
        img_h, img_w = image.shape[1], image.shape[2]

        if mode:  # no larger than
            if img_w > constraint_width or img_h > constraint_height:
                raise Exception(
                    f"Image too large: got {img_w}×{img_h}, "
                    f"constraint is {constraint_width}×{constraint_height}. "
                    f"Image must not exceed the constraint in any dimension."
                )
        else:  # exact match
            if img_w != constraint_width or img_h != constraint_height:
                raise Exception(
                    f"Image size mismatch: got {img_w}×{img_h}, "
                    f"expected exactly {constraint_width}×{constraint_height}."
                )

        return (image,)

