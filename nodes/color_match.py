import os
import logging
import torch
from concurrent.futures import ThreadPoolExecutor
from ..constants import CATEGORY


class ColorMatch:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image_ref":    ("IMAGE",),
                "image_target": ("IMAGE",),
                "method": ([
                    "mkl",
                    "hm",
                    "reinhard",
                    "mvgd",
                    "hm-mvgd-hm",
                    "hm-mkl-hm",
                ], {"default": "mkl"}),
            },
            "optional": {
                "strength":    ("FLOAT", {"default": 1.0, "min": 0.0, "max": 10.0, "step": 0.01}),
                "multithread": ("BOOLEAN", {"default": True}),
            }
        }

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image_ref, image_target, method, strength=1.0, multithread=True):
        if strength == 0:
            return (image_target,)

        try:
            from color_matcher import ColorMatcher
        except ImportError:
            raise Exception("color-matcher not installed. Run: pip install color-matcher")

        image_ref    = image_ref.cpu()
        image_target = image_target.cpu()
        batch_size   = image_target.size(0)

        images_target = image_target.squeeze()
        images_ref    = image_ref.squeeze()

        image_ref_np    = images_ref.numpy()
        images_target_np = images_target.numpy()

        def process(i):
            cm = ColorMatcher()
            target_i = images_target_np if batch_size == 1 else images_target[i].numpy()
            ref_i    = image_ref_np    if image_ref.size(0) == 1 else images_ref[i].numpy()
            try:
                result = cm.transfer(src=target_i, ref=ref_i, method=method)
                if strength != 1:
                    result = target_i + strength * (result - target_i)
                return torch.from_numpy(result)
            except Exception as e:
                logging.warning(f"ColorMatch thread {i} error: {e}")
                return torch.from_numpy(target_i)

        if multithread and batch_size > 1:
            max_threads = min(os.cpu_count() or 1, batch_size)
            with ThreadPoolExecutor(max_workers=max_threads) as executor:
                out = list(executor.map(process, range(batch_size)))
        else:
            out = [process(i) for i in range(batch_size)]

        out = torch.stack(out, dim=0).to(torch.float32).clamp_(0, 1)
        return (out,)