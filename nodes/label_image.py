import torch
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from ..constants import CATEGORY

STRIPE_HEIGHT = 24
FONT_SIZE = 14
FONT_PATHS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
]


def _load_font():
    for path in FONT_PATHS:
        try:
            return ImageFont.truetype(path, FONT_SIZE)
        except (IOError, OSError):
            continue
    return ImageFont.load_default()


class LabelImage:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
            "text":  ("STRING", {"default": ""}),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, text):
        font = _load_font()
        out_frames = []

        for i in range(image.shape[0]):
            # Convert tensor frame to PIL
            frame = image[i].cpu().numpy()
            frame_uint8 = (frame * 255).clip(0, 255).astype(np.uint8)
            pil_img = Image.fromarray(frame_uint8, mode="RGB")

            W, H = pil_img.size
            new_img = Image.new("RGB", (W, H + STRIPE_HEIGHT), (0, 0, 0))
            new_img.paste(pil_img, (0, 0))

            draw = ImageDraw.Draw(new_img)

            # Measure and truncate text to fit width
            label = text
            while label:
                bbox = draw.textbbox((0, 0), label, font=font)
                text_w = bbox[2] - bbox[0]
                if text_w <= W - 8:
                    break
                label = label[:-1]

            bbox = draw.textbbox((0, 0), label, font=font)
            text_w = bbox[2] - bbox[0]
            text_h = bbox[3] - bbox[1]
            x = (W - text_w) // 2
            y = H + (STRIPE_HEIGHT - text_h) // 2 - bbox[1]

            draw.text((x, y), label, fill=(255, 255, 255), font=font)

            out_np = np.array(new_img).astype(np.float32) / 255.0
            out_frames.append(torch.from_numpy(out_np).unsqueeze(0))

        return (torch.cat(out_frames, dim=0),)