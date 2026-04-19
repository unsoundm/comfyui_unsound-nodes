import torch
import torchvision.transforms.functional as TF
from ..constants import CATEGORY


def _tensor2mask(t: torch.Tensor) -> torch.Tensor:
    if len(t.size()) < 4:
        return t
    if t.size()[3] == 1:
        return t[:, :, :, 0]
    elif t.size()[3] == 4:
        if torch.min(t[:, :, :, 3]).item() != 1.0:
            return t[:, :, :, 3]
    return TF.rgb_to_grayscale(
        _tensor2rgb(t).permute(0, 3, 1, 2), num_output_channels=1
    )[:, 0, :, :]


def _tensor2rgb(t: torch.Tensor) -> torch.Tensor:
    if len(t.size()) < 4:
        return t.unsqueeze(3).repeat(1, 1, 1, 3)
    if t.size()[3] == 1:
        return t.repeat(1, 1, 1, 3)
    elif t.size()[3] == 4:
        return t[:, :, :, :3]
    return t


def _tensor2rgba(t: torch.Tensor) -> torch.Tensor:
    if len(t.size()) < 4:
        return t.unsqueeze(3).repeat(1, 1, 1, 4)
    if t.size()[3] == 1:
        return t.repeat(1, 1, 1, 4)
    elif t.size()[3] == 3:
        alpha = torch.ones((t.size()[0], t.size()[1], t.size()[2], 1))
        return torch.cat((t, alpha), dim=3)
    return t


class ChangeChannelCount:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "image": ("IMAGE",),
            "kind":  (["mask", "RGB", "RGBA"],),
        }}

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, image, kind):
        if kind == "mask":
            return (_tensor2mask(image),)
        elif kind == "RGBA":
            return (_tensor2rgba(image),)
        else:  # RGB
            return (_tensor2rgb(image),)