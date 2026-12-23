
"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck, LayoutDashboard, Bot, LockKeyhole,
  ClipboardList, Settings, Search, Bell, Activity,
  ArrowUpRight, Play, Terminal, CheckCircle2,
  Clock3, ShieldAlert, Zap, Menu, Plus
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Agent Playground", icon: Bot },
  { name: "Permissions", icon: LockKeyhole },
  { name: "Approvals", icon: ShieldAlert },
  { name: "Audit Logs", icon: ClipboardList },
];

const activities = [
  { tool: "calculator", action: "Calculation completed", status: "Executed", time: "Just now", type: "success" },
  { tool: "email_sender", action: "Email execution requested", status: "Pending approval", time: "2 min ago", type: "warning" },
  { tool: "calculator", action: "Calculation completed", status: "Executed", time: "5 min ago", type: "success" },
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [approvals, setApprovals] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<Record<string, string>>({});
  const [adminKey, setAdminKey] = useState("");
  const [metrics, setMetrics] = useState({
    total_executions: 0,
    allowed_actions: 0,
    pending_approvals: 0,
    blocked_actions: 0,
  });

  async function runAgent() {
    if (!message.trim()) return;
    setLoading(true);
    setResponse("");

    try {
      const res = await fetch(`${API_URL}/agent/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) throw new Error("Backend request failed");
      const data = await res.json();
      setResponse(data.agent_response);
    } catch {
      setResponse("Could not connect to the backend. Make sure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }
  async function fetchLogs() {
    try {
      const res = await fetch(`${API_URL}/logs`);
      const data = await res.json();
      setLogs(data.logs);
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    }
  }
  async function fetchMetrics() {
    try {
      const res = await fetch(`${API_URL}/metrics`);
      const data = await res.json();
      setMetrics(data);
    } catch (error) {
      console.error("Failed to fetch metrics:", error);
    }
  }

  async function fetchApprovals() {
    try {
      const res = await fetch(`${API_URL}/approvals`);
      const data = await res.json();
      setApprovals(data.approvals);
    } catch (error) {
      console.error("Failed to fetch approvals:", error);
    }
  }

  async function fetchPermissions() {
    try {
      const res = await fetch(`${API_URL}/permissions`);
      const data = await res.json();
      setPermissions(data.permissions);
    } catch (error) {
      console.error("Failed to fetch permissions:", error);
    }
  }
  async function updatePermission(toolName: string, permission: string) {
    if (!adminKey.trim()) {
      alert("Enter your admin API key first.");
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/permissions/${toolName}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Key": adminKey,
          },
          body: JSON.stringify({ permission }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.detail || "Permission update failed");
        return;
      }

      await fetchPermissions();
      alert("Permission updated successfully");
    } catch {
      alert("Backend connection failed");
    }
  }
  async function handleApproval(timestamp: string, decision: string) {
    if (!adminKey.trim()) {
      alert("Enter your admin API key in the Permissions section first.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/approvals/decision`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Key": adminKey,
        },
        body: JSON.stringify({ timestamp, decision }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Decision failed");
      }

      await fetchApprovals();
      await fetchMetrics();
    } catch (error) {
      console.error("Approval decision failed:", error);
      alert(error instanceof Error ? error.message : "Approval failed");
    }
  }
  useEffect(() => {
    fetchLogs();
    fetchMetrics();
    fetchApprovals();
    fetchPermissions();

    const interval = setInterval(() => {
      fetchLogs();
      fetchMetrics();
      fetchApprovals();
      fetchPermissions();
    }, 5000);

    return () => clearInterval(interval);
  }, []);
  return (
    <main className="min-h-screen bg-[#090d16] text-slate-100 flex">
      <aside className="hidden md:flex w-64 shrink-0 border-r border-white/[0.07] bg-[#0d1320] flex-col p-5">
        <div className="flex items-center gap-3 mb-12">
          <div className="h-10 w-10 rounded-xl bg-blue-500/15 border border-blue-400/20 flex items-center justify-center">
            <ShieldCheck className="text-blue-400" size={23} />
          </div>
          <div>
            <h1 className="font-bold tracking-wide text-lg">AgentSentinel</h1>
            <p className="text-[10px] text-slate-500 tracking-[2px] uppercase">Agent Control Plane</p>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 font-semibold tracking-[2px] mb-4">WORKSPACE</p>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => setActive(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition ${active === item.name
                  ? "bg-blue-500/15 text-blue-400 border border-blue-400/10"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-4 mb-5">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              System operational
            </div>
            <p className="text-[11px] text-slate-500 mt-2">Governance engine is active.</p>
          </div>
          <button className="flex items-center gap-3 text-sm text-slate-500 hover:text-white px-3">
            <Settings size={17} /> Settings
          </button>
          <div className="border-t border-white/[0.07] mt-5 pt-5 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-sm font-bold">A</div>
            <div>
              <p className="text-sm font-medium">Administrator</p>
              <p className="text-[11px] text-slate-500">Local workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <section className="flex-1 min-w-0">
        <header className="h-[72px] border-b border-white/[0.07] flex items-center justify-between px-5 md:px-9">
          <div className="flex items-center gap-3">
            <Menu className="md:hidden text-slate-400" />
            <div>
              <p className="text-sm font-semibold">{active}</p>
              <p className="text-[11px] text-slate-500">AgentSentinel / {active}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-400 border border-emerald-500/20 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Backend online
            </div>
            <button className="text-slate-400 hover:text-white"><Search size={19} /></button>
            <button className="text-slate-400 hover:text-white relative">
              <Bell size={19} />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-500" />
            </button>
          </div>
        </header>

        <div className="p-5 md:p-9 max-w-[1500px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-xs text-blue-400 font-medium mb-2 tracking-wider uppercase">Control Center</p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome to AgentSentinel</h2>
              <p className="text-sm text-slate-400 mt-2">Monitor, govern and control your AI agents.</p>
            </div>
            <button onClick={() => setActive("Agent Playground")} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-xl px-4 py-3 text-sm font-medium transition">
              <Plus size={17} /> New execution
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
            {[
              { label: "Total Executions", value: metrics.total_executions, icon: Activity, color: "text-blue-400", note: "Live execution count" },
              { label: "Allowed Actions", value: metrics.allowed_actions, icon: CheckCircle2, color: "text-emerald-400", note: "Authorised actions" },
              { label: "Pending Approvals", value: metrics.pending_approvals, icon: Clock3, color: "text-amber-400", note: "Awaiting approval" },
              { label: "Blocked Actions", value: metrics.blocked_actions, icon: ShieldAlert, color: "text-rose-400", note: "Unauthorised actions" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-slate-400">{stat.label}</p>
                    <Icon size={18} className={stat.color} />
                  </div>
                  <p className="text-3xl font-bold mt-4">{stat.value}</p>
                  <p className="text-[11px] text-slate-500 mt-2">{stat.note}</p>
                </div>
              );
            })}
          </div>

          {active === "Overview" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 rounded-2xl border border-white/[0.07] bg-[#101827] p-5 md:p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-semibold">Agent activity</h3>
                    <p className="text-xs text-slate-500 mt-1">Recent execution events</p>
                  </div>
                  <Activity size={19} className="text-blue-400" />
                </div>
                <div className="space-y-5">
                  {logs.length === 0 ? (
                    <p className="text-sm text-slate-500">No execution records yet.</p>
                  ) : (
                    logs.slice(0, 8).map((log, i) => (
                      <div
                        key={`${log.timestamp}-${i}`}
                        className="flex items-center gap-3 border-b border-white/[0.05] pb-4 last:border-0"
                      >
                        <div
                          className={`h-9 w-9 rounded-xl flex items-center justify-center ${log.status === "executed"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                            }`}
                        >
                          {log.status === "executed" ? (
                            <CheckCircle2 size={17} />
                          ) : (
                            <Clock3 size={17} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{log.tool}</p>
                          <p className="text-xs text-slate-500 mt-1 truncate">
                            {log.user_input}
                          </p>
                        </div>

                        <div className="text-right">
                          <p
                            className={`text-xs ${log.status === "executed"
                              ? "text-emerald-400"
                              : "text-amber-400"
                              }`}
                          >
                            {log.status.replace("_", " ")}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <p className="text-[10px] text-slate-600 mt-3">
                  Live execution records from AgentSentinel.
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
                <h3 className="font-semibold">Governance overview</h3>
                <p className="text-xs text-slate-500 mt-1 mb-6">Configured tool permissions</p>
                {[
                  { name: "Calculator", status: "Allowed", color: "text-emerald-400" },
                  { name: "File Reader", status: "Allowed", color: "text-emerald-400" },
                  { name: "Email Sender", status: "Approval", color: "text-amber-400" },
                  { name: "File Deleter", status: "Approval", color: "text-amber-400" },
                ].map((tool) => (
                  <div key={tool.name} className="flex justify-between items-center py-3 border-b border-white/[0.05] last:border-0">
                    <span className="text-sm text-slate-300">{tool.name}</span>
                    <span className={`text-xs ${tool.color}`}>{tool.status}</span>
                  </div>
                ))}
                <button onClick={() => setActive("Permissions")} className="text-xs text-blue-400 mt-5 flex items-center gap-2 hover:text-blue-300">
                  Manage permissions <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          )}

          {active === "Agent Playground" && (
            <div className="max-w-3xl rounded-2xl border border-white/[0.07] bg-[#101827] p-5 md:p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center"><Bot /></div>
                <div>
                  <h3 className="font-semibold">Agent Playground</h3>
                  <p className="text-xs text-slate-500">Send a request to your LangGraph agent.</p>
                </div>
              </div>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Try: Calculate 125 multiplied by 48..." className="w-full min-h-32 bg-[#090f1b] border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-blue-500/60 resize-y" />
              <button onClick={runAgent} disabled={loading || !message.trim()} className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl px-5 py-3 text-sm font-medium">
                <Play size={15} /> {loading ? "Running agent..." : "Run agent"}
              </button>
              {response && (
                <div className="mt-6 rounded-xl bg-[#090f1b] border border-white/10 p-5">
                  <p className="text-xs text-blue-400 mb-3 flex items-center gap-2"><Terminal size={14} /> AGENT RESPONSE</p>
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{response}</p>
                </div>
              )}
            </div>
          )}

          {active === "Permissions" && (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6">
              <h3 className="font-semibold text-lg mb-2">
                Tool Permission Policies
              </h3>

              <p className="text-sm text-slate-500 mb-6">
                Live permissions from the governance engine.
              </p>

              {/* Admin Authentication */}
              <div className="mb-6">
                <label className="block text-sm text-slate-300 mb-2">
                  Admin API Key
                </label>

                <input
                  type="password"
                  placeholder="Enter admin API key"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  className="w-full bg-[#090f1b] border border-white/10 rounded-lg px-4 py-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* Permission Controls */}
              {Object.entries(permissions).map(([name, permission]) => (
                <div
                  key={name}
                  className="flex justify-between items-center py-4 border-b border-white/[0.05] last:border-0"
                >
                  <span className="text-sm capitalize text-slate-300">
                    {name.replace("_", " ")}
                  </span>

                  <select
                    value={permission}
                    onChange={(e) => updatePermission(name, e.target.value)}
                    className="bg-[#090f1b] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                  >
                    <option value="allow">Allow</option>
                    <option value="approval_required">Approval Required</option>
                    <option value="deny">Deny</option>
                  </select>
                </div>
              ))}
            </div>
          )}

          {active === "Approvals" && (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-semibold text-lg">Pending Approvals</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Review sensitive agent actions.
                  </p>
                </div>
                <span className="text-amber-400 text-sm">
                  {approvals.length} pending
                </span>
              </div>

              {approvals.length === 0 ? (
                <p className="text-sm text-slate-500">No pending approvals.</p>
              ) : (
                approvals.map((item) => (
                  <div
                    key={item.timestamp}
                    className="border-b border-white/[0.07] py-5 last:border-0"
                  >
                    <div className="flex justify-between flex-wrap gap-3">
                      <div>
                        <p className="font-medium">{item.tool}</p>
                        <p className="text-sm text-slate-400 mt-1">
                          {item.user_input}
                        </p>
                        <p className="text-xs text-slate-500 mt-2">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex gap-2 items-center">
                        <button
                          onClick={() => handleApproval(item.timestamp, "approved")}
                          className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(item.timestamp, "rejected")}
                          className="bg-rose-600 hover:bg-rose-500 px-4 py-2 rounded-lg text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {active === "Audit Logs" && (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-semibold text-lg">Execution Audit Logs</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Complete history of agent tool activity.
                  </p>
                </div>
                <span className="text-blue-400 text-sm">
                  {logs.length} records
                </span>
              </div>

              <div className="space-y-4">
                {logs.length === 0 ? (
                  <p className="text-sm text-slate-500">No audit records found.</p>
                ) : (
                  logs.map((log, i) => (
                    <div
                      key={`${log.timestamp}-${i}`}
                      className="border-b border-white/[0.07] pb-4 last:border-0"
                    >
                      <div className="flex justify-between flex-wrap gap-3">
                        <div>
                          <p className="font-medium">{log.tool}</p>
                          <p className="text-sm text-slate-400 mt-1">
                            {log.user_input}
                          </p>
                          <p className="text-xs text-slate-500 mt-2">
                            {new Date(log.timestamp).toLocaleString()}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-blue-400">
                            {log.permission}
                          </p>
                          <p className={`text-xs mt-2 ${log.status === "executed" || log.status === "approved"
                            ? "text-emerald-400"
                            : log.status === "pending_approval"
                              ? "text-amber-400"
                              : "text-rose-400"
                            }`}>
                            {log.status.replace("_", " ")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <footer className="mt-10 border-t border-white/[0.06] pt-5 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-slate-600">
            <span>AgentSentinel · AI Agent Governance Platform</span>
            <span className="flex items-center gap-2"><Zap size={12} /> Powered by LangGraph</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
