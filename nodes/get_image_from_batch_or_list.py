import torch
from ..constants import CATEGORY


class GetImageFromBatchOrList:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
            "index": ("INT", {"default": 0, "min": 0}),
        }}

    RETURN_TYPES = ("IMAGE", "MASK",)
    RETURN_NAMES = ("image", "mask",)
    FUNCTION = "run"
    CATEGORY = CATEGORY
    INPUT_IS_LIST = True

    def run(self, image, index):
        # With INPUT_IS_LIST=True all inputs arrive as lists
        idx = index[0]

        # Flatten all tensors into individual frames
        frames = []
        for img in image:
            for i in range(img.shape[0]):
                frames.append(img[i].unsqueeze(0))

        count = len(frames)
        if idx >= count:
            raise Exception(
                f"GetImageFromBatchOrList: index {idx} is out of range — "
                f"batch/list has {count} image(s). Valid range: 0–{count - 1}."
            )

        img = frames[idx]  # (1, H, W, C)

        if img.shape[3] == 4:
            mask = img[:, :, :, 3]
        else:
            mask = torch.ones((1, img.shape[1], img.shape[2]), dtype=torch.float32)

        return (img, mask,)