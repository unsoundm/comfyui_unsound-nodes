import math
import re
from ..constants import CATEGORY


class AnyType(str):
    def __ne__(self, other):
        return False

any_type = AnyType("*")

class MathEval:
    @classmethod
    def INPUT_TYPES(s):
        return {
            "required": {
                "equation": ("STRING", {"default": "a + b", "multiline": True}),
            },
            "optional": {
                "a": (any_type,),
                "b": (any_type,),
                "c": (any_type,),
                "d": (any_type,),
                "e": (any_type,),
            }
        }

    RETURN_TYPES = ("FLOAT", "INT",)
    RETURN_NAMES = ("float", "int",)
    FUNCTION = "evaluate"
    CATEGORY = CATEGORY

    def evaluate(self, equation, a=None, b=None, c=None, d=None, e=None):
        vars_map = {"a": a, "b": b, "c": c, "d": d, "e": e}

        # Check for variables used in equation but not connected
        used = set(re.findall(r'\b([abcde])\b', equation))
        for var in used:
            if vars_map[var] is None:
                raise Exception(
                    f"MathEval: '{var}' is used in the equation but input '{var.upper()}' is not connected."
                )

        # Convert connected values to float
        num_vars = {}
        for var, val in vars_map.items():
            if val is not None:
                try:
                    num_vars[var] = float(val)
                except (ValueError, TypeError):
                    raise Exception(
                        f"MathEval: input '{var.upper()}' value '{val}' cannot be converted to a number."
                    )

        # Math context — all math module functions available
        math_ctx = {k: getattr(math, k) for k in dir(math) if not k.startswith('_')}

        eq = equation.strip()

        # Multi-line or contains return → use as function body as-is
        # Single-line expression → wrap with return
        if '\n' in eq or 'return' in eq:
            body = eq
        else:
            body = f"return ({eq})"

        indented = '\n'.join('    ' + line for line in body.split('\n'))
        params = ', '.join(num_vars.keys())
        func_code = f"def _fn({params}):\n{indented}"

        local_ns = {}
        try:
            exec(func_code, math_ctx, local_ns)
            result = local_ns['_fn'](**num_vars)
        except Exception as ex:
            raise Exception(f"MathEval equation error: {ex}")

        result = float(result)
        return (result, round(result),)