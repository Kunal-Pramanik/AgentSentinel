import ast
import operator
from langchain_core.tools import tool

ALLOWED_OPERATORS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def safe_calculate(node):
    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        return node.value

    if isinstance(node, ast.BinOp):
        op = ALLOWED_OPERATORS.get(type(node.op))
        if op is None:
            raise ValueError("Operator not allowed")

        left = safe_calculate(node.left)
        right = safe_calculate(node.right)

        if isinstance(node.op, ast.Pow) and abs(right) > 10:
            raise ValueError("Exponent too large")

        result = op(left, right)

        if abs(result) > 1e100:
            raise ValueError("Result too large")

        return result

    if isinstance(node, ast.UnaryOp):
        op = ALLOWED_OPERATORS.get(type(node.op))
        if op is None:
            raise ValueError("Operator not allowed")
        return op(safe_calculate(node.operand))

    raise ValueError("Invalid mathematical expression")


@tool
def calculator(expression: str) -> str:
    """Evaluate basic mathematical expressions safely."""

    try:
        if len(expression) > 100:
            return "Error: Expression too long"

        tree = ast.parse(expression, mode="eval")
        result = safe_calculate(tree.body)

        return str(result)

    except Exception as error:
        return f"Error: {error}"