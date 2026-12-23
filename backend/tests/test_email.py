from app.agents.graph_agent import run_agent

response = run_agent(
    "Send an email to recruiter@example.com "
    "with subject Internship Application and message "
    "I am interested in the internship."
)

print("Agent response:", response)