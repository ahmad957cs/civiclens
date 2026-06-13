import { CheckCircle, Circle, Loader, AlertCircle, Bot } from "lucide-react";

const AGENT_CONFIG = [
  { id: 1, name: "Extractor Agent", description: "Reads & extracts document data", color: "#6366f1" },
  { id: 2, name: "Analyst Agent", description: "Analyzes budget patterns", color: "#22d3ee" },
  { id: 3, name: "Translator Agent", description: "Urdu & English support", color: "#f59e0b" },
  { id: 4, name: "Orchestrator", description: "Routes queries", color: "#a78bfa" },
];

const AgentPanel = ({ agentStates }) => {
  const getIcon = (state, color) => {
    switch (state) {
      case "running": return <Loader size={14} color={color} style={{ animation: "spin 1s linear infinite" }} />;
      case "done": return <CheckCircle size={14} color="#10b981" />;
      case "error": return <AlertCircle size={14} color="#ef4444" />;
      default: return <Circle size={14} color="#cbd5e1" />;
    }
  };

  return (
    <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0", padding: "16px", marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#6366f1,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bot size={15} color="white" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>Multi-Agent System</span>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981" }} />
          <span style={{ fontSize: 11, color: "#10b981", fontWeight: 600 }}>Active</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {AGENT_CONFIG.map(agent => {
          const state = agentStates[agent.id] || { status: "idle", message: agent.description };
          return (
            <div key={agent.id} style={{ padding: "10px 12px", borderRadius: 12, background: state.status === "running" ? `${agent.color}10` : state.status === "done" ? "#f0fdf4" : "#f8fafc", border: `1px solid ${state.status === "running" ? agent.color + "40" : state.status === "done" ? "#bbf7d0" : "#f1f5f9"}`, transition: "all 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                {getIcon(state.status, agent.color)}
                <span style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>{agent.name}</span>
              </div>
              <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, paddingLeft: 20 }}>{state.message}</p>
              {state.status === "running" && (
                <div style={{ marginTop: 6, marginLeft: 20, height: 3, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", background: agent.color, borderRadius: 3, width: "60%", animation: "pulse 1s infinite" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  );
};

export default AgentPanel;