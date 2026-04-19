from ..constants import CATEGORY


class CreateImageList:
    CATEGORY = CATEGORY
    FUNCTION = "run"
    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("images",)
    OUTPUT_IS_LIST = (True,)

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image_1": ("IMAGE",),
            },
            "optional": {
                "image_2":  ("IMAGE",),
                "image_3":  ("IMAGE",),
                "image_4":  ("IMAGE",),
                "image_5":  ("IMAGE",),
                "image_6":  ("IMAGE",),
                "image_7":  ("IMAGE",),
                "image_8":  ("IMAGE",),
                "image_9":  ("IMAGE",),
                "image_10": ("IMAGE",),
            },
        }

    def run(self, image_1, image_2=None, image_3=None, image_4=None,
            image_5=None, image_6=None, image_7=None, image_8=None,
            image_9=None, image_10=None):

        images = [image_1, image_2, image_3, image_4, image_5,
                  image_6, image_7, image_8, image_9, image_10]

        return ([img for img in images if img is not None],)
