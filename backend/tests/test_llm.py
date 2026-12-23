from app.core.llm import llm

response = llm.invoke(
    "What is an AI agent? Explain in two sentences."
)

print(response.content)