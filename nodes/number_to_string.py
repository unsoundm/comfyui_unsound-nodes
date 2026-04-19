from ..constants import CATEGORY


class AnyType(str):
    def __ne__(self, other):
        return False

any_type = AnyType("*")


class NumberToString:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "value": (any_type,),
        }}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("string",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, value):
        return (str(value),)