import torch
from nodes import MAX_RESOLUTION
from ..constants import CATEGORY

class ImageCropByMask:
    @classmethod
    def INPUT_TYPES(s):
        return {
            "required": {
                "image": ("IMAGE", ),
                "mask": ("MASK", ),
            },
        }

    RETURN_TYPES = ("IMAGE", )
    RETURN_NAMES = ("image", )
    FUNCTION = "crop"
    CATEGORY = CATEGORY
    DESCRIPTION = "Crops the input images based on the provided mask."

    def crop(self, image, mask):
        B, H, W, C = image.shape
        mask = mask.round()

        # Find bounding box for each batch
        crops = []

        for b in range(B):
            # Get coordinates of non-zero elements
            rows = torch.any(mask[min(b, mask.shape[0]-1)] > 0, dim=1)
            cols = torch.any(mask[min(b, mask.shape[0]-1)] > 0, dim=0)

            # Find boundaries
            y_min, y_max = torch.where(rows)[0][[0, -1]]
            x_min, x_max = torch.where(cols)[0][[0, -1]]

            # Crop image and mask
            crop = image[b:b+1, y_min:y_max+1, x_min:x_max+1, :]
            crops.append(crop)

        # Stack results back together
        cropped_images = torch.cat(crops, dim=0)

        return (cropped_images, )