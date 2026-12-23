import json
from datetime import datetime, timezone
from pathlib import Path


LOG_FILE = Path("execution_logs.jsonl")


def log_execution(
    user_input: str,
    tool_name: str,
    permission: str,
    status: str
):
    log = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user_input": user_input,
        "tool": tool_name,
        "permission": permission,
        "status": status
    }

    with LOG_FILE.open("a", encoding="utf-8") as file:
        file.write(json.dumps(log) + "\n")