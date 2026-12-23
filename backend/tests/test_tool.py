from app.tools.calculator import calculator

result = calculator.invoke({"expression": "25 * (10 + 5)"})

print("Calculator result:", result)