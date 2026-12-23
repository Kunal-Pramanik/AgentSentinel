
import json
from pathlib import Path
import secrets
from fastapi import FastAPI, Header, HTTPException, Depends
from app.core.config import ADMIN_API_KEY

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.agents.graph_agent import run_agent

from app.governance.permission_engine import TOOL_PERMISSIONS, update_permission

def verify_admin_key(x_admin_key: str = Header(...)):
    if not secrets.compare_digest(x_admin_key, ADMIN_API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Invalid admin API key"
        )
app = FastAPI(
    title="AgentSentinel API",
    description="AI Agent Governance and Control Plane",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AgentRequest(BaseModel):
    message: str

class ApprovalDecision(BaseModel):
    timestamp: str
    decision: str

@app.get("/")
def home():
    return {
        "message": "AgentSentinel API is running",
        "status": "healthy"
    }


@app.post("/agent/run")
def execute_agent(request: AgentRequest):
    response = run_agent(request.message)

    return {
        "user_input": request.message,
        "agent_response": response
    }


@app.get("/logs")
def get_execution_logs():
    log_file = Path("execution_logs.jsonl")
    decision_file = Path("approval_decisions.jsonl")

    if not log_file.exists():
        return {"logs": []}

    with log_file.open("r", encoding="utf-8") as file:
        logs = [
            json.loads(line)
            for line in file
            if line.strip()
        ]

    decisions = {}

    if decision_file.exists():
        with decision_file.open("r", encoding="utf-8") as file:
            for line in file:
                if line.strip():
                    item = json.loads(line)
                    decisions[item["timestamp"]] = item["decision"]

    for log in logs:
        if log["timestamp"] in decisions:
            log["status"] = decisions[log["timestamp"]]

    return {"logs": logs[::-1]}

@app.get("/metrics")
def get_metrics():
    log_file = Path("execution_logs.jsonl")
    decision_file = Path("approval_decisions.jsonl")

    if not log_file.exists():
        logs = []
    else:
        with log_file.open("r", encoding="utf-8") as file:
            logs = [
                json.loads(line)
                for line in file
                if line.strip()
            ]

    decided = set()

    if decision_file.exists():
        with decision_file.open("r", encoding="utf-8") as file:
            decisions = [
                json.loads(line)
                for line in file
                if line.strip()
            ]
            decided = {item["timestamp"] for item in decisions}

    return {
        "total_executions": len(logs),
        "allowed_actions": sum(
            log["permission"] == "allow" for log in logs
        ),
        "pending_approvals": sum(
            log["status"] == "pending_approval"
            and log["timestamp"] not in decided
            for log in logs
        ),
        "blocked_actions": sum(
            log["permission"] == "deny" for log in logs
        )
    }

@app.get("/approvals")
def get_approvals():
    log_file = Path("execution_logs.jsonl")
    decision_file = Path("approval_decisions.jsonl")

    if not log_file.exists():
        return {"approvals": []}

    with log_file.open("r", encoding="utf-8") as file:
        logs = [json.loads(line) for line in file if line.strip()]

    decisions = []
    if decision_file.exists():
        with decision_file.open("r", encoding="utf-8") as file:
            decisions = [json.loads(line) for line in file if line.strip()]

    decided = {item["timestamp"] for item in decisions}

    pending = [
        log for log in logs
        if log["status"] == "pending_approval"
        and log["timestamp"] not in decided
    ]

    return {"approvals": pending}


@app.post("/approvals/decision")
def decide_approval(
    request: ApprovalDecision,
    _: None = Depends(verify_admin_key)
):
    if request.decision not in ["approved", "rejected"]:
        return {"error": "Invalid decision"}

    decision_file = Path("approval_decisions.jsonl")

    with decision_file.open("a", encoding="utf-8") as file:
        file.write(json.dumps({
            "timestamp": request.timestamp,
            "decision": request.decision
        }) + "\n")

    return {"message": f"Request {request.decision} successfully"}

@app.get("/permissions")
def get_permissions():
    return {"permissions": TOOL_PERMISSIONS}

class PermissionUpdate(BaseModel):
    permission: str

@app.put("/permissions/{tool_name}")
def update_permission_endpoint(
    tool_name: str,
    request: PermissionUpdate,
    x_admin_key: str = Header(...)
):
    if not secrets.compare_digest(x_admin_key, ADMIN_API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Invalid admin API key"
        )

    try:
        update_permission(tool_name, request.permission)

        return {
            "message": "Permission updated successfully",
            "tool": tool_name,
            "permission": request.permission
        }
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))