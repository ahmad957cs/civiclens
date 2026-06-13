import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Bot, User, Loader } from "lucide-react";
import { routeQuery } from "../utils/agentOrchestrator";
import { startVoiceRecognition, stopVoiceRecognition } from "../utils/voiceInput";

const SUGGESTED = {
  english: [
    "How much was allocated for education?",
    "What is the total defense budget?",
    "Which sector received highest funding?",
    "Are there any budget cuts this year?",
  ],
  urdu: [
    "تعلیم کے لیے کتنا بجٹ مختص کیا گیا؟",
    "دفاعی بجٹ کتنا ہے؟",
    "کس شعبے کو سب سے زیادہ فنڈ ملا؟",
    "اس سال کہاں کٹوتی ہوئی؟",
  ],
};

export default function ChatInterface({ pdfBase64, language }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: language === "urdu"
        ? "السلام علیکم! میں CivicLens AI ہوں۔ آپ اس سرکاری دستاویز کے بارے میں کوئی بھی سوال پوچھ سکتے ہیں۔"
        : "Hello! I'm CivicLens AI. Ask me anything about this government document and I'll provide cited answers from the actual document.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [agentUsed, setAgentUsed] = useState("");
  const recRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const q = text || input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages(p => [...p, { role: "user", content: q }]);
    setLoading(true);
    try {
      const { answer, agentUsed: a } = await routeQuery(pdfBase64, q, language, messages);
      setAgentUsed(a);
      setMessages(p => [...p, { role: "assistant", content: answer }]);
    } catch {
      setMessages(p => [...p, { role: "assistant", content: "Sorry, error occurred. Please try again." }]);
    }
    setLoading(false);
  };

  const toggleVoice = () => {
    if (listening) {
      stopVoiceRecognition(recRef.current);
      setListening(false);
      return;
    }
    const r = startVoiceRecognition(
      language,
      (t) => { setInput(t); setListening(false); },
      () => setListening(false)
    );
    recRef.current = r;
    setListening(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: 560, border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", background: "white" }}>

      {/* Chat header */}
      <div style={{ padding: "14px 20px", background: "linear-gradient(135deg,#6366f1,#4f46e5)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bot size={18} color="white" />
        </div>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 14 }}>CivicLens AI Assistant</div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 11 }}>Powered by Gemini + Multi-Agent RAG</div>
        </div>
        {agentUsed && (
          <div style={{ marginLeft: "auto", background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "4px 10px", fontSize: 11, color: "white", fontWeight: 600 }}>
            via {agentUsed}
          </div>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14, background: "#f8fafc" }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 10, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems: "flex-start" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: m.role === "user" ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "white", border: m.role === "assistant" ? "1px solid #e2e8f0" : "none" }}>
              {m.role === "user" ? <User size={14} color="white" /> : <Bot size={14} color="#6366f1" />}
            </div>
            <div style={{ maxWidth: "75%", padding: "12px 16px", borderRadius: m.role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px", background: m.role === "user" ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "white", color: m.role === "user" ? "white" : "#1e293b", fontSize: 14, lineHeight: 1.7, boxShadow: "0 1px 3px rgba(0,0,0,0.07)", border: m.role === "assistant" ? "1px solid #f1f5f9" : "none" }}
              dir={language === "urdu" ? "rtl" : "ltr"}>
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "white", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={14} color="#6366f1" />
            </div>
            <div style={{ padding: "14px 18px", borderRadius: "4px 18px 18px 18px", background: "white", border: "1px solid #f1f5f9", display: "flex", gap: 5, alignItems: "center" }}>
              {[0, 0.2, 0.4].map((d, i) => (
                <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366f1", animation: `bounce 1s ${d}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested questions */}
      {messages.length <= 1 && (
        <div style={{ padding: "10px 16px", background: "white", borderTop: "1px solid #f1f5f9", display: "flex", gap: 8, flexWrap: "wrap" }}>
          {SUGGESTED[language]?.slice(0, 2).map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{ fontSize: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 20, padding: "6px 14px", cursor: "pointer", color: "#475569", fontWeight: 500, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#eef2ff"; e.currentTarget.style.color = "#4f46e5"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.color = "#475569"; }}
            >{q}</button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <div style={{ padding: "12px 16px", background: "white", borderTop: "1px solid #f1f5f9", display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={toggleVoice} style={{ width: 40, height: 40, borderRadius: 12, border: "1px solid #e2e8f0", background: listening ? "#fef2f2" : "#f8fafc", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {listening ? <MicOff size={16} color="#ef4444" /> : <Mic size={16} color="#6366f1" />}
        </button>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder={language === "urdu" ? "سوال پوچھیں..." : "Ask a question about this document..."}
          dir={language === "urdu" ? "rtl" : "ltr"}
          style={{ flex: 1, padding: "11px 16px", border: "1.5px solid #e2e8f0", borderRadius: 12, fontSize: 14, color: "#1e293b", outline: "none", background: "#f8fafc", fontFamily: "'Segoe UI',sans-serif" }}
          onFocus={e => e.target.style.borderColor = "#6366f1"}
          onBlur={e => e.target.style.borderColor = "#e2e8f0"}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{ width: 40, height: 40, borderRadius: 12, background: input.trim() && !loading ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "#f1f5f9", border: "none", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {loading ? <Loader size={15} color="#94a3b8" style={{ animation: "spin 1s linear infinite" }} /> : <Send size={15} color={input.trim() ? "white" : "#94a3b8"} />}
        </button>
      </div>

      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>
    </div>
  );
}