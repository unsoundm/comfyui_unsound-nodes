import os
import uuid
import numpy as np
from PIL import Image
import folder_paths
from ..constants import CATEGORY


class PreviewImageWithLabels:
    def __init__(self):
        self.output_dir = folder_paths.get_temp_directory()
        self.type = "temp"

    @classmethod
    def INPUT_TYPES(s):
        return {
            "required": {"images": ("IMAGE",)},
            "optional": {"labels": ("STRING",)},
        }

    RETURN_TYPES = ()
    FUNCTION = "run"
    OUTPUT_NODE = True
    INPUT_IS_LIST = True
    CATEGORY = CATEGORY

    def run(self, images, labels=None):
        frames = []
        for img in images:
            for i in range(img.shape[0]):
                frames.append(img[i])

        label_list = labels or []
        results = []

        for idx, frame in enumerate(frames):
            frame_np = (frame.cpu().numpy() * 255).clip(0, 255).astype(np.uint8)
            pil_img = Image.fromarray(frame_np, "RGB")
            filename = f"uns_preview_{uuid.uuid4().hex[:12]}.png"
            pil_img.save(os.path.join(self.output_dir, filename), compress_level=4)
            results.append({"filename": filename, "subfolder": "", "type": self.type})

        return {"ui": {"images": results, "labels": label_list}}