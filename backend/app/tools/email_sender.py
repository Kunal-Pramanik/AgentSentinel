from langchain_core.tools import tool


@tool
def email_sender(recipient: str, subject: str, message: str) -> str:
    """Simulate sending an email. Does not send a real email."""

    return (
        f"SIMULATED EMAIL\n"
        f"To: {recipient}\n"
        f"Subject: {subject}\n"
        f"Message: {message}"
    )