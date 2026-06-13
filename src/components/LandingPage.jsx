import { useState, useEffect, useRef } from "react";
import { Upload, FileText, ArrowRight, Zap, Globe, Shield, Search, BarChart3, Mic } from "lucide-react";

const LandingPage = ({ onFileUpload, onLoadSample, isLoading }) => {
  const [activeAgent, setActiveAgent] = useState(0);
  const [lang, setLang] = useState("en");
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micStatus, setMicStatus] = useState("Tap to speak");
  const recognitionRef = useRef(null);
  const canvasRef = useRef(null);

  const agents = [
    { id: "01", name: "Extractor", full: "Extractor Agent", task: "Reading & parsing government PDFs", standby: "Awaiting document", color: "#6366f1", emoji: "📄" },
    { id: "02", name: "Analyst", full: "Analyst Agent", task: "Detecting anomalies & budget patterns", standby: "Ready to analyze", color: "#22d3ee", emoji: "🔍" },
    { id: "03", name: "Translator", full: "Translator Agent", task: "Converting Urdu ↔ English instantly", standby: "Language model ready", color: "#f59e0b", emoji: "🌐" },
    { id: "04", name: "Orchestrator", full: "Orchestrator", task: "Routing citizen queries intelligently", standby: "Monitoring pipeline", color: "#a78bfa", emoji: "⚡" },
  ];

  const langContent = {
    en: {
      q: '"How much was allocated for education in Pakistan\'s 2024-25 budget?"',
      a: 'The education sector received PKR 1,117 billion — representing 14.7% of total federal allocations, a 12% increase from last year. Source: Budget in Brief 2024-25, Page 23.',
      dir: "ltr",
    },
    ur: {
      q: '"پاکستان کے 2024-25 کے بجٹ میں تعلیم کے لیے کتنی رقم مختص کی گئی؟"',
      a: 'تعلیمی شعبے کو 1,117 ارب روپے ملے — جو کل وفاقی مختصات کا 14.7٪ ہے اور گزشتہ سال سے 12٪ زیادہ ہے۔ ماخذ: بجٹ خلاصہ 2024-25، صفحہ 23۔',
      dir: "rtl",
    },
  };

  useEffect(() => {
    const i = setInterval(() => setActiveAgent(p => (p + 1) % 4), 2000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const pts = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5, c: Math.random() > 0.5 ? "99,102,241" : "34,211,238",
    }));
    let id;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},0.45)`; ctx.fill();
      });
      pts.forEach((a, i) => pts.slice(i + 1, i + 6).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 100) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = `rgba(99,102,241,${0.07 * (1 - d / 100)})`; ctx.lineWidth = 0.5; ctx.stroke(); }
      }));
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, []);

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setMicStatus("Tap to speak");
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setTranscript("Voice works in Chrome — fully functional in the real app!"); return; }
    const r = new SR();
    r.lang = lang === "ur" ? "ur-PK" : "en-US";
    r.onresult = e => { setTranscript('"' + e.results[0][0].transcript + '"'); setMicStatus("Got it!"); setIsListening(false); setTimeout(() => setMicStatus("Tap to speak"), 2000); };
    r.onerror = () => { setTranscript("Voice not available here — works in the real app on Chrome."); setIsListening(false); setMicStatus("Tap to speak"); };
    r.start();
    recognitionRef.current = r;
    setIsListening(true);
    setMicStatus("Listening...");
    setTranscript("");
  };

  const features = [
    { icon: "⚡", title: "Multi-Agent AI", desc: "4 specialized agents extract, analyze, translate, and orchestrate simultaneously", color: "#f59e0b", bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.18)" },
    { icon: "🌐", title: "Urdu & English", desc: "Full bilingual support — ask questions in your native language naturally", color: "#22d3ee", bg: "rgba(34,211,238,0.07)", border: "rgba(34,211,238,0.18)" },
    { icon: "🛡️", title: "Cited Answers", desc: "Every answer grounded in the document with page and section citations", color: "#10b981", bg: "rgba(16,185,129,0.07)", border: "rgba(16,185,129,0.18)" },
    { icon: "🔍", title: "Anomaly Detection", desc: "AI flags suspicious spending patterns and budget discrepancies automatically", color: "#ef4444", bg: "rgba(239,68,68,0.07)", border: "rgba(239,68,68,0.18)" },
    { icon: "📊", title: "Visual Analytics", desc: "Beautiful charts turn raw government data into clear actionable insights", color: "#a78bfa", bg: "rgba(167,139,250,0.07)", border: "rgba(167,139,250,0.18)" },
    { icon: "🎙️", title: "Voice Input", desc: "Speak your question in Urdu or English — no typing required at all", color: "#06b6d4", bg: "rgba(6,182,212,0.07)", border: "rgba(6,182,212,0.18)" },
  ];

  const G = (s) => ({ background: s, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" });

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", fontFamily: "'Segoe UI',sans-serif", color: "white", overflowX: "hidden" }}>
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />

      {/* NAVBAR */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 48px", background: "rgba(10,15,30,0.95)", borderBottom: "1px solid rgba(255,255,255,0.08)", position: "sticky", top: 0, zIndex: 200, backdropFilter: "blur(20px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg,#6366f1,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(99,102,241,0.5)" }}>
            <Search size={17} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "-0.5px" }}>
            Civic<span style={{ ...G("linear-gradient(90deg,#818cf8,#22d3ee)") }}>Lens</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 7 }}>
          {agents.map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 13px", borderRadius: 20, border: `1px solid ${i === activeAgent ? a.color + "60" : "rgba(255,255,255,0.07)"}`, background: i === activeAgent ? `${a.color}18` : "rgba(255,255,255,0.03)", transition: "all 0.4s" }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: i === activeAgent ? a.color : "#1e293b", boxShadow: i === activeAgent ? `0 0 8px ${a.color}` : "none", transition: "all 0.4s" }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: i === activeAgent ? "white" : "#334155", transition: "all 0.4s" }}>{a.name}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 20, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 10px #22c55e" }} />
          <span style={{ color: "#86efac", fontSize: 11, fontWeight: 700 }}>AI for Civic Innovation 2026</span>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* HERO */}
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 24px", textAlign: "center", position: "relative", background: "linear-gradient(180deg,rgba(99,102,241,0.08) 0%,transparent 70%)" }}>
          
          {/* BIG FLAG — more visible */}
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-52%)", pointerEvents: "none", zIndex: 0 }}>
            <img src="https://flagcdn.com/w640/pk.png" alt="" style={{ width: 700, opacity: 0.13, filter: "brightness(1.6) saturate(1.3)", animation: "floatFlag 8s ease-in-out infinite" }} />
          </div>

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 20px", borderRadius: 28, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", marginBottom: 36, backdropFilter: "blur(12px)" }}>
              <img src="https://flagcdn.com/w40/pk.png" alt="🇵🇰" style={{ width: 28, height: 18, borderRadius: 4, objectFit: "cover", boxShadow: "0 0 12px rgba(16,185,129,0.6)" }} />
              <span style={{ color: "#cbd5e1", fontSize: 13, fontWeight: 500 }}>Pakistan Open Government Data Platform</span>
              <span style={{ padding: "2px 9px", borderRadius: 7, background: "rgba(99,102,241,0.3)", color: "#a5b4fc", fontSize: 9, fontWeight: 800 }}>BETA</span>
            </div>

            <h1 style={{ fontSize: "clamp(52px,6vw,86px)", fontWeight: 900, letterSpacing: "-3px", lineHeight: 1.02, marginBottom: 24, maxWidth: 860 }}>
              <span style={{ ...G("linear-gradient(135deg,#ffffff,#e0e7ff)") }}>Ask Your Government</span><br />
              <span style={{ ...G("linear-gradient(135deg,#818cf8,#22d3ee,#34d399)") }}>Anything.</span>
            </h1>

            <p style={{ fontSize: 17, color: "#94a3b8", maxWidth: 520, margin: "0 auto 50px", lineHeight: 1.8 }}>
              Upload any government document. Our <span style={{ color: "#a5b4fc", fontWeight: 600 }}>multi-agent AI</span> extracts, analyzes, and answers in <span style={{ color: "#67e8f9", fontWeight: 600 }}>Urdu & English</span> — with cited proof.
            </p>

            {/* UPLOAD CARDS */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 640, margin: "0 auto 52px" }}>
              <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 210, padding: "32px 22px", borderRadius: 26, border: "1.5px dashed rgba(99,102,241,0.45)", background: "rgba(99,102,241,0.06)", cursor: "pointer", transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.border = "1.5px dashed #6366f1"; e.currentTarget.style.background = "rgba(99,102,241,0.13)"; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 20px 48px rgba(99,102,241,0.22)"; }}
                onMouseLeave={e => { e.currentTarget.style.border = "1.5px dashed rgba(99,102,241,0.45)"; e.currentTarget.style.background = "rgba(99,102,241,0.06)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {isLoading ? (
                  <>
                    <div style={{ width: 48, height: 48, border: "2.5px solid rgba(99,102,241,0.3)", borderTopColor: "#6366f1", borderRadius: "50%", animation: "spin 0.75s linear infinite", marginBottom: 14 }} />
                    <span style={{ color: "#818cf8", fontSize: 15, fontWeight: 600 }}>Agents analyzing...</span>
                  </>
                ) : (
                  <>
                    <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,rgba(99,102,241,0.28),rgba(34,211,238,0.18))", border: "1px solid rgba(99,102,241,0.4)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, boxShadow: "0 0 28px rgba(99,102,241,0.25)", fontSize: 28 }}>📤</div>
                    <span style={{ color: "white", fontWeight: 800, fontSize: 17, marginBottom: 7 }}>Upload PDF</span>
                    <span style={{ color: "#64748b", fontSize: 12, textAlign: "center", lineHeight: 1.6, marginBottom: 14 }}>Drop any government budget or policy document</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#818cf8", fontSize: 12, fontWeight: 700 }}>Browse files <ArrowRight size={12} /></div>
                  </>
                )}
                <input type="file" accept=".pdf" onChange={e => { const f = e.target.files[0]; if (f) onFileUpload(f); }} style={{ display: "none" }} />
              </label>

              <button onClick={onLoadSample} disabled={isLoading} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 210, padding: "32px 22px", borderRadius: 26, border: "1.5px solid rgba(34,211,238,0.28)", background: "rgba(34,211,238,0.05)", cursor: "pointer", transition: "all 0.3s", position: "relative", overflow: "hidden" }}
                onMouseEnter={e => { e.currentTarget.style.border = "1.5px solid rgba(34,211,238,0.65)"; e.currentTarget.style.background = "rgba(34,211,238,0.1)"; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 20px 48px rgba(34,211,238,0.18)"; }}
                onMouseLeave={e => { e.currentTarget.style.border = "1.5px solid rgba(34,211,238,0.28)"; e.currentTarget.style.background = "rgba(34,211,238,0.05)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{ position: "absolute", top: 13, right: 13, padding: "3px 9px", borderRadius: 7, background: "rgba(34,211,238,0.18)", border: "1px solid rgba(34,211,238,0.35)", fontSize: 9, fontWeight: 900, color: "#22d3ee", letterSpacing: "1px" }}>LIVE DEMO</div>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,rgba(34,211,238,0.22),rgba(16,185,129,0.18))", border: "1px solid rgba(34,211,238,0.38)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, boxShadow: "0 0 28px rgba(34,211,238,0.2)", fontSize: 28 }}>📋</div>
                <span style={{ color: "white", fontWeight: 800, fontSize: 17, marginBottom: 7 }}>Try Sample</span>
                <span style={{ color: "#64748b", fontSize: 12, textAlign: "center", lineHeight: 1.6, marginBottom: 14 }}>Pakistan Federal Budget 2024-25</span>
                <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#22d3ee", fontSize: 12, fontWeight: 700 }}>Load instantly <ArrowRight size={12} /></div>
              </button>
            </div>

            {/* STATS */}
            <div style={{ display: "flex", justifyContent: "center", gap: 56 }}>
              {[{ v: "4", l: "AI Agents", c: "#818cf8" }, { v: "2", l: "Languages", c: "#22d3ee" }, { v: "100%", l: "Cited", c: "#34d399" }, { v: "∞", l: "Documents", c: "#fbbf24" }].map((s, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 38, fontWeight: 900, letterSpacing: "-2px", color: s.c, textShadow: `0 0 28px ${s.c}66`, lineHeight: 1 }}>{s.v}</div>
                  <div style={{ fontSize: 10, color: "#334155", marginTop: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MULTI-AGENT */}
        <div style={{ background: "linear-gradient(180deg,rgba(15,23,42,0.98),rgba(20,27,75,0.45),rgba(15,23,42,0.98))", padding: "72px 28px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <img src="https://flagcdn.com/w40/pk.png" alt="🇵🇰" style={{ width: 40, height: 26, borderRadius: 5, objectFit: "cover", boxShadow: "0 0 18px rgba(16,185,129,0.55)" }} />
                <div>
                  <h2 style={{ fontSize: 26, fontWeight: 900, letterSpacing: "-0.5px", ...G("linear-gradient(135deg,#ffffff,#c7d2fe)") }}>Multi-Agent AI System</h2>
                  <p style={{ color: "#475569", fontSize: 12, marginTop: 3 }}>4 specialized agents working in parallel — live</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 18px", borderRadius: 20, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 12px #10b981" }} />
                <span style={{ color: "#34d399", fontSize: 12, fontWeight: 700 }}>All Systems Active</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 }}>
              {agents.map((a, i) => {
                const active = i === activeAgent;
                return (
                  <div key={i} style={{ padding: "28px 20px", borderRadius: 24, border: `1px solid ${active ? a.color + "65" : "rgba(255,255,255,0.06)"}`, background: active ? `linear-gradient(135deg,${a.color}1e,${a.color}0a)` : "rgba(255,255,255,0.02)", transition: "all 0.5s cubic-bezier(0.4,0,0.2,1)", boxShadow: active ? `0 0 44px ${a.color}28` : "none", transform: active ? "translateY(-7px) scale(1.03)" : "scale(1)", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2.5, background: active ? `linear-gradient(90deg,transparent,${a.color},transparent)` : "transparent", transition: "all 0.5s" }} />
                    <div style={{ position: "absolute", top: 14, right: 14, width: 9, height: 9, borderRadius: "50%", background: active ? a.color : "#0f172a", boxShadow: active ? `0 0 14px ${a.color}` : "none", transition: "all 0.5s" }} />
                    <div style={{ fontSize: 32, marginBottom: 14, filter: active ? "none" : "grayscale(0.9) brightness(0.35)", transition: "all 0.5s" }}>{a.emoji}</div>
                    <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: "2px", color: active ? a.color : "#1e293b", marginBottom: 7, transition: "all 0.5s" }}>AGENT {a.id}</div>
                    <div style={{ color: active ? "white" : "#374151", fontWeight: 800, fontSize: 14, marginBottom: 8, transition: "all 0.5s" }}>{a.full}</div>
                    <div style={{ fontSize: 12, lineHeight: 1.6, color: active ? "#94a3b8" : "#1f2937", transition: "all 0.5s" }}>{active ? a.task : a.standby}</div>
                    {active && <div style={{ display: "flex", gap: 4, marginTop: 14 }}>{[0, 0.3, 0.6].map((d, j) => <div key={j} style={{ width: 5, height: 5, borderRadius: "50%", background: a.color, animation: `blink 0.9s ${d}s infinite` }} />)}</div>}
                  </div>
                );
              })}
            </div>

            <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "16px 22px", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 12px #10b981", flexShrink: 0 }} />
              <span style={{ color: "#475569", fontSize: 12, fontWeight: 500, flexShrink: 0 }}>Live pipeline:</span>
              <div style={{ flex: 1, height: 5, borderRadius: 5, background: "rgba(255,255,255,0.04)", overflow: "hidden", position: "relative" }}>
                <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: "40%", borderRadius: 5, background: `linear-gradient(90deg,transparent,${agents[activeAgent].color},transparent)`, animation: "flow 1.8s linear infinite" }} />
              </div>
              <span style={{ fontSize: 12, flexShrink: 0 }}><span style={{ color: agents[activeAgent].color, fontWeight: 700 }}>{agents[activeAgent].full}</span> <span style={{ color: "#475569" }}>is active</span></span>
            </div>
          </div>
        </div>

        {/* LANGUAGE TOGGLE */}
        <div style={{ padding: "72px 28px", background: "rgba(248,250,252,0.02)", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
            <h2 style={{ fontSize: 30, fontWeight: 900, letterSpacing: "-0.5px", marginBottom: 8, ...G("linear-gradient(135deg,#ffffff,#c7d2fe)") }}>Ask in your language</h2>
            <p style={{ color: "#475569", fontSize: 13, marginBottom: 28 }}>Switch between Urdu and English with one click</p>
            <div style={{ display: "inline-flex", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 28, padding: 4, gap: 4, marginBottom: 28 }}>
              {[{ k: "en", label: "🇬🇧 English" }, { k: "ur", label: "🇵🇰 اردو" }].map(b => (
                <button key={b.k} onClick={() => setLang(b.k)} style={{ padding: "8px 20px", borderRadius: 22, fontSize: 13, fontWeight: 700, cursor: "pointer", border: "none", transition: "all 0.3s", background: lang === b.k ? "linear-gradient(135deg,#6366f1,#22d3ee)" : "transparent", color: lang === b.k ? "white" : "#64748b", boxShadow: lang === b.k ? "0 4px 18px rgba(99,102,241,0.4)" : "none" }}>
                  {b.label}
                </button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ padding: "22px 20px", borderRadius: 18, background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
                <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: "1.5px", color: "#818cf8", marginBottom: 10 }}>QUESTION</div>
                <div style={{ color: "#e2e8f0", fontSize: 14, fontStyle: "italic", lineHeight: 1.7, direction: langContent[lang].dir, fontFamily: lang === "ur" ? "'Noto Nastaliq Urdu',serif" : "inherit" }}>{langContent[lang].q}</div>
              </div>
              <div style={{ padding: "22px 20px", borderRadius: 18, background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.18)" }}>
                <div style={{ fontSize: 9, fontWeight: 900, letterSpacing: "1.5px", color: "#34d399", marginBottom: 10 }}>AI ANSWER</div>
                <div style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.7, direction: langContent[lang].dir, fontFamily: lang === "ur" ? "'Noto Nastaliq Urdu',serif" : "inherit" }}>{langContent[lang].a}</div>
              </div>
            </div>
          </div>
        </div>

        {/* VOICE INPUT */}
        <div style={{ padding: "72px 28px", textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 style={{ fontSize: 30, fontWeight: 900, letterSpacing: "-0.5px", marginBottom: 8, ...G("linear-gradient(135deg,#ffffff,#c7d2fe)") }}>Voice Input</h2>
          <p style={{ color: "#475569", fontSize: 13, marginBottom: 32 }}>Speak your question — no typing required</p>
          <div style={{ maxWidth: 480, margin: "0 auto", background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)", borderRadius: 24, padding: "40px 28px" }}>
            <button onClick={toggleMic} style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#06b6d4,#0891b2)", border: "none", cursor: "pointer", fontSize: 28, margin: "0 auto 18px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isListening ? "0 0 60px rgba(6,182,212,0.8)" : "0 0 32px rgba(6,182,212,0.4)", transition: "all 0.3s", animation: isListening ? "micPulse 1s infinite" : "none" }}>
              🎙️
            </button>
            <div style={{ fontSize: 15, fontWeight: 700, color: isListening ? "#ef4444" : "#22d3ee", marginBottom: 6 }}>{micStatus}</div>
            <div style={{ fontSize: 12, color: "#475569" }}>Supports Urdu (اردو) and English</div>
            {transcript && <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 12, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", fontSize: 13, color: "#cbd5e1", textAlign: "left" }}>{transcript}</div>}
          </div>
        </div>

        {/* FEATURES */}
        <div style={{ padding: "72px 28px", background: "rgba(248,250,252,0.02)", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <h2 style={{ fontSize: 34, fontWeight: 900, letterSpacing: "-1px", marginBottom: 10, ...G("linear-gradient(135deg,#ffffff,#94a3b8)") }}>Everything citizens need</h2>
              <p style={{ color: "#475569", fontSize: 14 }}>RAG + Multi-Agent + Bilingual — one open platform</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18 }}>
              {features.map((f, i) => (
                <div key={i} style={{ padding: "30px 24px", borderRadius: 22, background: f.bg, border: `1px solid ${f.border}`, transition: "all 0.3s", cursor: "default" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-7px)"; e.currentTarget.style.boxShadow = `0 20px 48px ${f.color}20`; e.currentTarget.style.borderColor = f.color + "50"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = f.border; }}
                >
                  <div style={{ fontSize: 32, marginBottom: 16 }}>{f.icon}</div>
                  <h3 style={{ color: "white", fontWeight: 800, fontSize: 15, marginBottom: 8 }}>{f.title}</h3>
                  <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.7 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ padding: "88px 28px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none" }}>
            <img src="https://flagcdn.com/w640/pk.png" alt="" style={{ width: 700, opacity: 0.1, filter: "brightness(1.6) saturate(1.2)", animation: "floatFlag 10s ease-in-out infinite" }} />
          </div>
          <div style={{ position: "relative", zIndex: 1, maxWidth: 660, margin: "0 auto" }}>
            <img src="https://flagcdn.com/w40/pk.png" alt="🇵🇰" style={{ width: 52, height: 34, borderRadius: 7, objectFit: "cover", marginBottom: 26, boxShadow: "0 0 24px rgba(16,185,129,0.6)", border: "1px solid rgba(16,185,129,0.4)" }} />
            <h2 style={{ fontSize: 42, fontWeight: 900, letterSpacing: "-1.5px", marginBottom: 14, ...G("linear-gradient(135deg,#ffffff,#c7d2fe,#22d3ee)") }}>Government data belongs<br />to the people</h2>
            <p style={{ color: "#64748b", fontSize: 15, marginBottom: 38, lineHeight: 1.8 }}>CivicLens puts the power of information back in citizens' hands.<br />No jargon. No barriers. Just answers.</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 14 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 28px", borderRadius: 16, background: "linear-gradient(135deg,#6366f1,#4f46e5)", cursor: "pointer", fontSize: 14, fontWeight: 700, color: "white", boxShadow: "0 0 36px rgba(99,102,241,0.45)", transition: "all 0.2s", border: "none" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 40px rgba(99,102,241,0.6)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 36px rgba(99,102,241,0.45)"; }}
              >
                📤 Upload Document
                <input type="file" accept=".pdf" onChange={e => { const f = e.target.files[0]; if (f) onFileUpload(f); }} style={{ display: "none" }} />
              </label>
              <button onClick={onLoadSample} style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 28px", borderRadius: 16, background: "rgba(34,211,238,0.09)", border: "1.5px solid rgba(34,211,238,0.4)", cursor: "pointer", fontSize: 14, fontWeight: 700, color: "#22d3ee", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,211,238,0.18)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(34,211,238,0.09)"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                📋 Try Sample
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "26px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(10,15,30,0.9)", backdropFilter: "blur(20px)" }}>
          <span style={{ fontSize: 19, fontWeight: 900 }}>Civic<span style={{ ...G("linear-gradient(90deg,#818cf8,#22d3ee)") }}>Lens</span></span>
          <span style={{ color: "#1e293b", fontSize: 11 }}>Code for Pakistan — AI for Civic Innovation Hackathon 2026</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
            <span style={{ color: "#22c55e", fontSize: 11, fontWeight: 700 }}>System Online</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0.25}}
        @keyframes flow{0%{left:-45%}100%{left:110%}}
        @keyframes floatFlag{0%,100%{transform:translate(-50%,-52%) scale(1) rotate(-0.5deg)}50%{transform:translate(-50%,-52%) scale(1.05) rotate(0.5deg)}}
        @keyframes micPulse{0%,100%{box-shadow:0 0 32px rgba(6,182,212,0.4)}50%{box-shadow:0 0 60px rgba(6,182,212,0.9)}}
      `}</style>
    </div>
  );
};

export default LandingPage;