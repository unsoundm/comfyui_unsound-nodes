import torch
import math
from ..constants import CATEGORY


class Tiles:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image":                  ("IMAGE",),
            "tile_size":              ("INT", {"default": 512, "min": 64,  "max": 8192, "step": 64}),
            "minimum_overlap_pixels": ("INT", {"default": 64,  "min": 0,   "max": 4096, "step": 8,
                                               "tooltip": "Minimum pixels neighbouring tiles share on each edge. Actual overlap will be >= this value."}),
        }}

    RETURN_TYPES = ("IMAGE", "INT", "INT", "INT", "INT",)
    RETURN_NAMES = ("image_tiles", "tile_size", "tile_stride_h", "tile_stride_w", "minimum_overlap_pixels",)
    FUNCTION = "tile"
    CATEGORY = CATEGORY

    def tile(self, image, tile_size, minimum_overlap_pixels):
        def _even_positions(dim, tile_size, min_overlap):
            if dim <= tile_size:
                return [0]
            max_stride = tile_size - min_overlap
            n = math.ceil((dim - tile_size) / max_stride) + 1
            positions = [round((dim - tile_size) * i / (n - 1)) for i in range(n)]
            return positions

        image = image.permute(0, 3, 1, 2)
        _, _, h, w = image.shape

        h_positions = _even_positions(h, tile_size, minimum_overlap_pixels)
        w_positions = _even_positions(w, tile_size, minimum_overlap_pixels)

        actual_stride_h = (h_positions[1] - h_positions[0]) if len(h_positions) > 1 else tile_size
        actual_stride_w = (w_positions[1] - w_positions[0]) if len(w_positions) > 1 else tile_size

        tiles = []
        for hi in h_positions:
            for wi in w_positions:
                tiles.append(image[:, :, hi:hi + tile_size, wi:wi + tile_size])

        out = torch.cat(tiles, dim=0).to(torch.float32).permute(0, 2, 3, 1)
        return (out, tile_size, actual_stride_h, actual_stride_w, minimum_overlap_pixels,)