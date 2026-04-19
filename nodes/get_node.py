from ..constants import CATEGORY
from .set_node import ANY, _store


class GetNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "name": ("STRING", {"default": "my_value"}),
            }
        }

    RETURN_TYPES = (ANY,)
    RETURN_NAMES = ("value",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, name):
        if name not in _store:
            raise KeyError(f"GetNode: no value stored under '{name}'")
        return (_store[name],)

    @classmethod
    def IS_CHANGED(cls, **_):
        return float("nan")