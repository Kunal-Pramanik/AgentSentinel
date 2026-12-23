from app.core.llm import llm
from app.tools.calculator import calculator

tools = [calculator]

llm_with_tools = llm.bind_tools(tools)


def run_agent(user_input: str):
    messages = [
        {"role": "user", "content": user_input}
    ]

    # Ask the LLM what to do
    response = llm_with_tools.invoke(messages)

    # Execute requested tools
    if response.tool_calls:
        for tool_call in response.tool_calls:
            if tool_call["name"] == "calculator":
                result = calculator.invoke(tool_call["args"])

                messages.append(response)
                messages.append({
                    "role": "tool",
                    "content": str(result),
                    "tool_call_id": tool_call["id"]
                })

        # Ask LLM to generate the final answer
        final_response = llm_with_tools.invoke(messages)
        return final_response.content

    return response.content