from ..constants import CATEGORY


class KeywordReplace:
    @classmethod
    def INPUT_TYPES(s):
        return {"required": {
            "keywords":    ("STRING", {"default": "word1, word2, word3", "multiline": False}),
            "replacement": ("STRING", {"default": "", "multiline": False}),
            "text":        ("STRING", {"default": "", "multiline": True}),
        }}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)
    FUNCTION = "run"
    CATEGORY = CATEGORY

    def run(self, keywords, replacement, text):
        terms = [k.strip() for k in keywords.split(",") if k.strip()]
        for term in terms:
            text = text.replace(term, replacement)
        return (text,)
