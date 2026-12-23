import pytest
from app.governance.permission_engine import (
    check_permission,
    update_permission
)


def test_allow_permission():
    update_permission("calculator", "allow")
    result = check_permission("calculator")
    assert result["allowed"] is True


def test_deny_permission():
    update_permission("calculator", "deny")
    result = check_permission("calculator")
    assert result["permission"] == "deny"


def test_approval_required():
    update_permission("email_sender", "approval_required")
    result = check_permission("email_sender")
    assert result["requires_approval"] is True


def test_invalid_permission():
    with pytest.raises(ValueError):
        update_permission("calculator", "invalid")


def test_unknown_tool():
    with pytest.raises(ValueError):
        update_permission("unknown_tool", "allow")