from ..constants import CATEGORY


class StringArrayConcat:
    @classmethod
    def INPUT_TYPES(s):
        return {"optional": {
            f"array_{i}": ("STRING",) for i in range(1, 11)
        }}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("array",)
    INPUT_IS_LIST = True
    OUTPUT_IS_LIST = (True,)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, **kwargs):
        result = []
        for i in range(1, 11):
            val = kwargs.get(f"array_{i}")
            if val is not None:
                result.extend(val)
        return (result,)