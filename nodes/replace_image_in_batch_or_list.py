import torch
from ..constants import CATEGORY


class ReplaceImageInBatchOrList:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "images": ("IMAGE",),
            "inject": ("IMAGE",),
            "index":  ("INT", {"default": 0, "min": 0}),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("images",)
    FUNCTION = "run"
    CATEGORY = CATEGORY
    INPUT_IS_LIST = True

    def run(self, images, inject, index):
        idx = index[0]

        # Flatten source into individual frames
        frames = []
        for img in images:
            for i in range(img.shape[0]):
                frames.append(img[i].unsqueeze(0))

        count = len(frames)
        if idx >= count:
            raise Exception(
                f"ReplaceImageInBatchOrList: index {idx} is out of range — "
                f"batch/list has {count} image(s). Valid range: 0–{count - 1}."
            )

        # Take first frame of inject image
        inject_img = inject[0][0].unsqueeze(0)  # (1, H, W, C)

        frames[idx] = inject_img

        out = torch.cat(frames, dim=0)
        return (out,)