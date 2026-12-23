# 🛡️ AgentSentinel — An Agent Control Plane

**Govern, Monitor, and Control AI Agent Execution.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://agentsentinel-kunal.vercel.app/)
[![Backend](https://img.shields.io/badge/Backend-Render-purple?style=for-the-badge)](https://agentsentinel-w1ua.onrender.com/)
[![Python](https://img.shields.io/badge/Python-3.11-blue?style=for-the-badge&logo=python)](https://www.python.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)

## 📌 Overview

AgentSentinel is an AI Agent Governance and Control Plane designed to provide visibility, security, and control over AI agent operations.

As AI agents become increasingly autonomous, they can interact with external tools and perform actions that may have significant consequences. Simply deploying an AI agent is not enough — its actions must also be monitored, controlled, and governed.

AgentSentinel addresses this challenge by introducing a permission-based execution layer between AI agents and their tools.

It allows administrators to:
- Control which tools an AI agent can access.
- Block unauthorised tool execution.
- Require human approval for sensitive operations.
- Monitor agent activities through execution logs.
- Track execution metrics and pending approvals.
- Manage tool permissions through a centralized dashboard.

The project combines **LangGraph, LangChain, FastAPI, and Next.js** to demonstrate how AI agents can operate within a controlled execution environment.

## 🚀 Live Application

| Component | URL |
|---|---|
| Frontend Dashboard | https://agentsentinel-kunal.vercel.app/ |
| Backend API | https://agentsentinel-w1ua.onrender.com/ |
| API Documentation | https://agentsentinel-w1ua.onrender.com/docs |

## ✨ Key Features

### 1. Permission-Based Tool Governance

Every registered tool is assigned an execution permission.

AgentSentinel supports three permission levels:

| Permission | Behaviour |
|---|---|
| `allow` | Tool execution is permitted. |
| `deny` | Tool execution is blocked. |
| `approval_required` | Execution is held pending human approval. |

Default permissions:

| Tool | Permission |
|---|---|
| Calculator | Allow |
| File Reader | Allow |
| Email Sender | Approval Required |
| File Deleter | Approval Required |

Permissions can be updated through the dashboard.

### 2. Human-in-the-Loop Approval

Sensitive operations can be configured to require human approval before execution.

When an agent requests a restricted operation:
- The permission engine identifies the approval requirement.
- The execution is stopped.
- A pending approval is recorded.
- An administrator can approve or reject the request through the dashboard.

Approval decisions are recorded for tracking. The current implementation does not automatically resume the original agent execution after approval.

### 3. AI Agent Execution

AgentSentinel uses LangGraph to orchestrate agent execution.

The agent can:
- Understand user instructions.
- Identify appropriate tools.
- Request tool execution.
- Pass through permission checks.
- Return the execution result.

### 4. Execution Monitoring

The monitoring module records execution information, including:

- Timestamp
- User input
- Tool name
- Permission level
- Execution status

This provides an audit trail for understanding agent behaviour.

### 5. Centralized Dashboard

The Next.js dashboard provides the following sections:

| Section | Purpose |
|---|---|
| Overview | View execution metrics and system activity. |
| Agent Playground | Interact with the AI agent. |
| Permissions | View and manage tool permissions. |
| Approvals | Review and decide pending requests. |
| Audit Logs | Inspect recorded agent executions. |

### 6. Admin API-Key Authentication

Sensitive administrative endpoints are protected using an admin API key.

The backend validates the `X-Admin-Key` request header before allowing protected operations.

The API key is configured through environment variables rather than hardcoded into the backend.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[Next.js Dashboard]
    B --> C[FastAPI Backend]
    C --> D[LangGraph Agent]
    D --> E[LLM - Groq]
    E --> D
    D --> F[Permission Engine]
    F --> G{Permission Check}
    G -->|Allow| H[Tool Execution]
    G -->|Deny| I[Block Execution]
    G -->|Approval Required| J[Human Approval]
    H --> K[Execution Logger]
    I --> K
    J --> K
    K --> L[Audit Logs]
    L --> B
    F --> M[Permission Storage]
    M --> B
```

### Execution Workflow

1. The user submits a request through the dashboard.
2. FastAPI receives the request.
3. LangGraph orchestrates the AI agent.
4. The LLM determines whether a tool is required.
5. The permission engine checks the requested tool's permission.
6. The execution is either allowed, blocked, or held for approval.
7. Execution information is recorded.
8. The dashboard displays the available results and activity.

## 🧰 Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| Python | Core programming language |
| FastAPI | REST API development |
| LangChain | LLM and tool integration |
| LangGraph | Agent workflow orchestration |
| Groq API | LLM inference |
| Pydantic | Request validation |
| SQLite / JSON files | Current local data and configuration storage |

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend framework |
| React | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Lucide React | Icons |

### Deployment

| Service | Purpose |
|---|---|
| Render | Backend hosting |
| Vercel | Frontend hosting |
| GitHub | Version control |

## 📂 Project Structure

```text
AgentSentinel/
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── basic_agent.py
│   │   │   └── graph_agent.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── llm.py
│   │   │
│   │   ├── governance/
│   │   │   └── permission_engine.py
│   │   │
│   │   ├── monitoring/
│   │   │   └── logger.py
│   │   │
│   │   └── tools/
│   │       ├── calculator.py
│   │       └── email_sender.py
│   │
│   ├── tests/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── package.json
│   └── .gitignore
│
├── .gitignore
└── README.md
```

## ⚙️ Local Installation and Setup

### Prerequisites

Make sure you have installed:

- Python 3.11+
- Node.js 22+
- npm
- Git
- A Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/Kunal-Pramanik/AgentSentinel.git

cd AgentSentinel
```

### 2. Set Up the Backend

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\Activate.ps1
```

Navigate to the backend:

```bash
cd backend
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory.

```env
GROQ_API_KEY=your_groq_api_key
ADMIN_API_KEY=your_secure_admin_key
```

Never commit your actual `.env` file or expose your API keys.

### 4. Start the Backend

From the `backend/` directory:

```bash
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Set Up the Frontend

Open another terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 🔌 API Endpoints

The backend exposes the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health response |
| POST | `/agent/run` | Execute an agent request |
| GET | `/logs` | Retrieve execution logs |
| GET | `/metrics` | Retrieve execution metrics |
| GET | `/approvals` | Retrieve approval requests |
| POST | `/approvals/decision` | Submit an approval decision |
| GET | `/permissions` | Retrieve tool permissions |
| PUT | `/permissions/{tool_name}` | Update a tool permission |

Administrative endpoints marked as protected require the `X-Admin-Key` header.

### Example: Run an Agent

**Request**

```http
POST /agent/run
Content-Type: application/json
```

```json
{
  "message": "Calculate 25 multiplied by 4"
}
```

### Example: Update a Permission

**Request**

```http
PUT /permissions/calculator
X-Admin-Key: your_admin_key
Content-Type: application/json
```

```json
{
  "permission": "deny"
}
```

For complete endpoint schemas and interactive testing, visit the FastAPI Swagger documentation.

## 🔐 Security Considerations

AgentSentinel demonstrates several governance and security principles:

- Permission checks before tool execution.
- Restricted execution for unauthorised actions.
- Human approval requirements for sensitive operations.
- Admin API-key authentication.
- Environment-based secret management.
- Execution logging for auditability.
- Safe expression parsing for calculator operations.

**Important:** This project is a prototype and demonstration of agent governance concepts, not a production-certified security platform. Production deployment should additionally use durable database storage, stronger identity and access management, rate limiting, secure secret rotation, and comprehensive authorization checks.

## 🧪 Testing

The backend includes pytest-based tests for core functionality.

Run the tests from the `backend/` directory:

```bash
pytest -v
```

The tests cover:

- Permission allowing.
- Permission denial.
- Approval-required behaviour.
- Invalid permission handling.
- Unknown tool handling.

## ☁️ Deployment

AgentSentinel is deployed using separate frontend and backend hosting.

### Backend — Render

- Repository: `AgentSentinel`
- Root directory: `backend`
- Build command:

```bash
pip install -r requirements.txt
```

- Start command:

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

Configure these environment variables in Render:

```env
GROQ_API_KEY=your_groq_api_key
ADMIN_API_KEY=your_secure_admin_key
```

### Frontend — Vercel

- Repository: `AgentSentinel`
- Root directory: `frontend`
- Framework: Next.js

Environment variable:

```env
NEXT_PUBLIC_API_URL=https://agentsentinel-w1ua.onrender.com
```

Ensure the backend CORS configuration allows the deployed frontend origin.

**Deployment note:** The current implementation uses local file-based storage for certain records and permissions. Render's ordinary ephemeral filesystem is not suitable for durable production records. A persistent disk or external database should be configured before relying on long-term audit history or permission persistence.

## 🛣️ Future Improvements

Potential extensions to AgentSentinel include:

- [ ] PostgreSQL integration for persistent storage.
- [ ] User authentication with JWT and role-based access control.
- [ ] Automatic resumption of approved agent executions.
- [ ] Advanced policy engine with granular permissions.
- [ ] Tool-level execution limits and rate limiting.
- [ ] Agent execution tracing and observability.
- [ ] Multi-agent governance and orchestration.
- [ ] Docker-based deployment.
- [ ] Advanced security monitoring and anomaly detection.

## 🎯 Project Objective

The objective of AgentSentinel is to explore an important aspect of autonomous AI systems: **AI agents should not only be capable of taking actions; their actions should also be governed, monitored, and controlled.**

By introducing a centralized governance layer, AgentSentinel demonstrates how organizations can build more transparent and controlled AI agent workflows.

## 👨‍💻 Author

**Kunal Pramanik**

M.Sc. Data Science

Dhirubhai Ambani University (DA-IICT), Gandhinagar

- GitHub: [Kunal-Pramanik](https://github.com/Kunal-Pramanik)
- LinkedIn: [Kunal Pramanik](https://linkedin.com/in/kunal-pramanik-5aa131267)

---

⭐ If you find this project interesting, consider giving the repository a star!
