import { useState } from "react";
import { FileText, MessageSquare, AlertTriangle, GitCompare, Download, Home } from "lucide-react";
import LandingPage from "./components/LandingPage";
import AgentPanel from "./components/AgentPanel";
import ChatInterface from "./components/ChatInterface";
import AnomalyDashboard from "./components/AnomalyDashboard";
import ComparisonMode from "./components/ComparisonMode";
import DocumentSummary from "./components/DocumentSummary";
import { runAgents } from "./utils/agentOrchestrator";
import { generateReport } from "./utils/reportExport";

const TABS = [
  { id: "chat", label: "Ask AI", icon: MessageSquare },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "anomalies", label: "Anomalies", icon: AlertTriangle },
  { id: "compare", label: "Compare", icon: GitCompare },
];

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [pdfBase64, setPdfBase64] = useState(null);
  const [documentData, setDocumentData] = useState(null);
  const [agentStates, setAgentStates] = useState({});
  const [activeTab, setActiveTab] = useState("chat");
  const [language, setLanguage] = useState("english");
  const [isLoading, setIsLoading] = useState(false);
  const [processingDone, setProcessingDone] = useState(false);

  const updateAgent = (id, status, message) => {
    setAgentStates(prev => ({ ...prev, [id]: { status, message } }));
  };

  const processDocument = async (base64) => {
    setPdfBase64(base64);
    setScreen("processing");
    setProcessingDone(false);
    setAgentStates({});
    try {
      const data = await runAgents(base64, updateAgent);
      setDocumentData(data);
      setProcessingDone(true);
      setTimeout(() => setScreen("dashboard"), 800);
    } catch (err) {
      console.error(err);
      alert("Error processing document. Check your Gemini API key in .env file.");
      setScreen("landing");
    }
  };

  const handleFileUpload = (file) => {
    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target.result.split(",")[1];
      setIsLoading(false);
      await processDocument(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = () => {
    alert("Please upload the Pakistan Budget PDF using the Upload button.\n\nDownload from:\nfinance.gov.pk/budget/Budget_in_Brief_2024_25.pdf");
  };

  const handleDownloadReport = () => {
    generateReport(documentData, [], documentData?.anomalies || []);
  };

  if (screen === "landing") {
    return (
      <LandingPage
        onFileUpload={handleFileUpload}
        onLoadSample={handleLoadSample}
        isLoading={isLoading}
      />
    );
  }

  if (screen === "processing") {
    return (
      <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "'Segoe UI',sans-serif" }}>
        <div style={{ width: "100%", maxWidth: 580 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: "linear-gradient(135deg,#6366f1,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>🔍</div>
            <h2 style={{ color: "white", fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Analyzing Document</h2>
            <p style={{ color: "#64748b", fontSize: 14 }}>Multi-agent system is processing your document...</p>
          </div>
          <AgentPanel agentStates={agentStates} />
          {processingDone && (
            <p style={{ color: "#10b981", fontSize: 14, textAlign: "center", marginTop: 16, fontWeight: 600 }}>
              ✓ Analysis complete — loading dashboard...
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI',sans-serif" }}>

      {/* NAVBAR */}
      <nav style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "12px 32px", display: "flex", alignItems: "center", gap: 16, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <button onClick={() => setScreen("landing")} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 12px rgba(99,102,241,0.4)" }}>
            <span style={{ fontSize: 16 }}>🔍</span>
          </div>
          <span style={{ fontSize: 19, fontWeight: 900, color: "#0f172a", letterSpacing: "-0.5px" }}>
            Civic<span style={{ background: "linear-gradient(90deg,#6366f1,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Lens</span>
          </span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <span style={{ fontSize: 13 }}>📄</span>
          <span style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>{documentData?.title || "Government Document"}</span>
          <span style={{ fontSize: 10, color: "#6366f1", background: "#eef2ff", padding: "2px 7px", borderRadius: 6, fontWeight: 700 }}>{documentData?.year || "2024-25"}</span>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 22, padding: 3, gap: 3 }}>
          {[{ k: "english", l: "🇬🇧 EN" }, { k: "urdu", l: "🇵🇰 اردو" }].map(b => (
            <button key={b.k} onClick={() => setLanguage(b.k)} style={{ padding: "6px 14px", borderRadius: 18, fontSize: 12, fontWeight: 700, cursor: "pointer", border: "none", transition: "all 0.25s", background: language === b.k ? "linear-gradient(135deg,#6366f1,#22d3ee)" : "transparent", color: language === b.k ? "white" : "#64748b" }}>
              {b.l}
            </button>
          ))}
        </div>

        <button onClick={handleDownloadReport} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#4f46e5)", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "white", boxShadow: "0 2px 8px rgba(99,102,241,0.35)" }}>
          <Download size={14} /> Report
        </button>

        <button onClick={() => setScreen("landing")} style={{ width: 38, height: 38, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
          <Home size={16} />
        </button>
      </nav>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
          {[
            { label: "Document", value: documentData?.title ? documentData.title.slice(0, 18) + "..." : "Budget 2024-25", color: "#6366f1", bg: "#eef2ff", icon: "📄" },
            { label: "Total Budget", value: documentData?.totalBudget || "See Document", color: "#10b981", bg: "#f0fdf4", icon: "💰" },
            { label: "Sectors Found", value: documentData?.sectors?.length || 5, color: "#f59e0b", bg: "#fffbeb", icon: "📊" },
            { label: "Anomalies", value: documentData?.anomalies?.length || 0, color: "#ef4444", bg: "#fef2f2", icon: "⚠️" },
          ].map((s, i) => (
            <div key={i} style={{ background: "white", borderRadius: 16, padding: "16px 18px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: s.color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main content card */}
        <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>

          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #f1f5f9", padding: "0 8px", background: "white" }}>
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "14px 20px", fontSize: 13, fontWeight: 700, border: "none", borderBottom: active ? "2.5px solid #6366f1" : "2.5px solid transparent", cursor: "pointer", background: "transparent", color: active ? "#6366f1" : "#94a3b8", transition: "all 0.2s", marginBottom: -1 }}>
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div style={{ padding: "24px", minHeight: 600 }}>
            {activeTab === "chat" && (
              <ChatInterface pdfBase64={pdfBase64} language={language} />
            )}
            {activeTab === "summary" && (
              <DocumentSummary documentData={documentData} language={language} />
            )}
            {activeTab === "anomalies" && (
              <AnomalyDashboard documentData={documentData} onAskAnomaly={() => setActiveTab("chat")} />
            )}
            {activeTab === "compare" && (
              <ComparisonMode primaryPdfBase64={pdfBase64} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}