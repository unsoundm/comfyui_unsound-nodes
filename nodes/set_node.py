from ..constants import CATEGORY


class AnyType(str):
    def __ne__(self, other):
        return False


ANY = AnyType("*")

_store = {}


class SetNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "name":  ("STRING", {"default": "my_value"}),
                "value": (ANY,),
            }
        }

    RETURN_TYPES = (ANY,)
    RETURN_NAMES = ("value",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, name, value):
        _store[name] = value
        return (value,)

    @classmethod
    def IS_CHANGED(cls, **_):
        return float("nan")