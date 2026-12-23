from langgraph.graph import MessagesState, StateGraph, START, END
from langgraph.prebuilt import ToolNode, tools_condition

from app.core.llm import llm
from app.tools.calculator import calculator
from app.tools.email_sender import email_sender
from app.governance.permission_engine import check_permission
from app.monitoring.logger import log_execution


class AgentState(MessagesState):
    pass


tools = [calculator, email_sender]
llm_with_tools = llm.bind_tools(tools)


def chatbot(state: AgentState):
    response = llm_with_tools.invoke(state["messages"])
    return {"messages": [response]}


def permission_check(state: AgentState):
    last_message = state["messages"][-1]

    for tool_call in last_message.tool_calls:
        tool_name = tool_call["name"]
        result = check_permission(tool_name)

        if result["permission"] == "deny":
            log_execution(
                state["messages"][0].content,
                tool_name, "deny", "blocked"
            )
            return {"messages": [{
                "role": "assistant",
                "content": f"Access denied: {tool_name} is not authorised."
            }]}

        if result["requires_approval"]:
            log_execution(
                state["messages"][0].content,
                tool_name, "approval_required", "pending_approval"
            )
            return {"messages": [{
                "role": "assistant",
                "content": f"Human approval required before executing {tool_name}."
            }]}

       

    return {"messages": []}


def route_after_permission(state: AgentState):
    last_message = state["messages"][-1]
    return END if last_message.content else "tools"


builder = StateGraph(AgentState)

builder.add_node("chatbot", chatbot)
builder.add_node("permission_check", permission_check)
def execute_tools(state: AgentState):
    result = ToolNode(tools).invoke(state)

    for message in result["messages"]:
        log_execution(
            state["messages"][0].content,
            message.name or "unknown",
            "allow",
            "executed" if not message.status or message.status == "success" else "failed"
        )

    return result


builder.add_node("tools", execute_tools)
builder.add_edge(START, "chatbot")

builder.add_conditional_edges(
    "chatbot",
    tools_condition,
    {"tools": "permission_check", END: END}
)

builder.add_conditional_edges(
    "permission_check",
    route_after_permission,
    {"tools": "tools", END: END}
)

builder.add_edge("tools", "chatbot")

agent = builder.compile()


def run_agent(user_input: str):
    result = agent.invoke({
        "messages": [{"role": "user", "content": user_input}]
    })

    return result["messages"][-1].content