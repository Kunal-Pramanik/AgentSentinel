import json
from pathlib import Path

PERMISSION_FILE = Path(__file__).resolve().parents[2] / "permissions.json"

DEFAULT_PERMISSIONS = {
    "calculator": "allow",
    "file_reader": "allow",
    "email_sender": "approval_required",
    "file_deleter": "approval_required",
}


def load_permissions():
    if PERMISSION_FILE.exists():
        with PERMISSION_FILE.open("r", encoding="utf-8") as file:
            return json.load(file)

    return DEFAULT_PERMISSIONS.copy()


TOOL_PERMISSIONS = load_permissions()


def save_permissions():
    with PERMISSION_FILE.open("w", encoding="utf-8") as file:
        json.dump(TOOL_PERMISSIONS, file, indent=4)


def update_permission(tool_name: str, permission: str):
    if tool_name not in TOOL_PERMISSIONS:
        raise ValueError("Unknown tool")

    if permission not in ["allow", "approval_required", "deny"]:
        raise ValueError("Invalid permission")

    TOOL_PERMISSIONS[tool_name] = permission
    save_permissions()

    return TOOL_PERMISSIONS

def check_permission(tool_name: str):
    permission = TOOL_PERMISSIONS.get(tool_name, "deny")

    return {
        "tool": tool_name,
        "permission": permission,
        "allowed": permission == "allow",
        "requires_approval": permission == "approval_required"
    }