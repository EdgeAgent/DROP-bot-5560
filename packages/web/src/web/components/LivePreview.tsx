import { useState, useRef, useEffect } from "react";
import { api } from "../lib/api";
import type { Config } from "../lib/presets";

type Msg = { role: "user" | "assistant"; content: string; time: string };

function now() {
  const d = new Date();
  return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2);
}

export function LivePreview({ cfg }: { cfg: Config }) {
  const [open, setOpen] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const greetedRef = useRef(false);

  const dark = cfg.darkMode !== "light";
  const P = dark
    ? { bg: "#16181d", panel: "#1d2026", text: "#e7e9ee", dim: "#9aa1ad", bot: "#23262e", border: "#2a2e36" }
    : { bg: "#ffffff", panel: "#f4f5f7", text: "#1a1c20", dim: "#6b7280", bot: "#eef0f3", border: "#e4e6ea" };

  useEffect(() => {
    if (open && !greetedRef.current) {
      greetedRef.current = true;
      if (cfg.greeting) setMsgs([{ role: "assistant", content: cfg.greeting, time: now() }]);
    }
  }, [open, cfg.greeting]);

  // reset chat when bot identity changes
  useEffect(() => {
    greetedRef.current = false;
    setMsgs(cfg.greeting ? [{ role: "assistant", content: cfg.greeting, time: now() }] : []);
    greetedRef.current = true;
  }, [cfg.botType, cfg.botName, cfg.systemPrompt, cfg.greeting]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const userMsg: Msg = { role: "user", content: text, time: now() };
    const hist = [...msgs, userMsg];
    setMsgs(hist);
    setBusy(true);
    try {
      const res = await api["preview-chat"].$post({
        json: {
          system: cfg.systemPrompt.replace(/\{company\}/g, cfg.company),
          messages: hist.map((m) => ({ role: m.role, content: m.content })),
          maxTokens: cfg.maxTokens,
        },
      });
      const data: any = await res.json();
      setMsgs((m) => [...m, { role: "assistant", content: data.reply || "Sorry, I had trouble responding.", time: now() }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Connection error. Try again.", time: now() }]);
    }
    setBusy(false);
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "repeating-linear-gradient(45deg,#0c0e12,#0c0e12 12px,#0e1014 12px,#0e1014 24px)", padding: 24 }}>
      {/* phone-ish frame */}
      <div style={{ width: cfg.winWidth, maxWidth: "100%", height: 540, maxHeight: "100%", display: open ? "flex" : "none", flexDirection: "column", overflow: "hidden", background: P.bg, border: `1px solid ${P.border}`, borderRadius: cfg.borderRadius, boxShadow: "0 24px 60px rgba(0,0,0,.45)", fontFamily: cfg.fontStyle }}>
        <div style={{ background: cfg.themeColor, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10, color: "#fff" }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{cfg.avatar}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>{cfg.botName}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{cfg.subtitle}</div>
          </div>
          <button onClick={() => setOpen(false)} style={{ marginLeft: "auto", background: "transparent", border: "none", color: "#fff", fontSize: 20, cursor: "pointer", opacity: 0.8 }}>×</button>
        </div>
        <div ref={scrollRef} className="svm-scroll" style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10, background: P.bg }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", maxWidth: "82%", alignSelf: m.role === "user" ? "flex-end" : "flex-start", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ padding: "9px 13px", borderRadius: 14, fontSize: 13.5, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word", background: m.role === "user" ? cfg.themeColor : P.bot, color: m.role === "user" ? "#fff" : P.text, borderBottomRightRadius: m.role === "user" ? 4 : 14, borderBottomLeftRadius: m.role === "user" ? 14 : 4 }}>{m.content}</div>
              <div style={{ fontSize: 9.5, color: P.dim, marginTop: 3, padding: "0 4px" }}>{m.time}</div>
            </div>
          ))}
          {busy && (
            <div style={{ display: "flex", gap: 4, padding: "11px 14px", background: P.bot, borderRadius: 14, borderBottomLeftRadius: 4, width: "fit-content" }}>
              {[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: P.dim, animation: `svm-bd 1.3s ${i * 0.2}s infinite` }} />)}
            </div>
          )}
        </div>
        <div style={{ borderTop: `1px solid ${P.border}`, padding: 10, display: "flex", gap: 8, background: P.panel }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={cfg.placeholder} style={{ flex: 1, border: `1px solid ${P.border}`, background: P.bg, color: P.text, borderRadius: 10, padding: "10px 12px", fontSize: 13.5, outline: "none", fontFamily: cfg.fontStyle }} />
          <button onClick={send} disabled={busy} style={{ background: cfg.themeColor, border: "none", color: "#fff", borderRadius: 10, width: 40, cursor: busy ? "not-allowed" : "pointer", fontSize: 16, opacity: busy ? 0.6 : 1 }}>➤</button>
        </div>
        <div style={{ textAlign: "center", fontSize: 9, color: P.dim, padding: 4, background: P.panel }}>Powered by {cfg.company}</div>
      </div>

      {/* launcher button */}
      <button onClick={() => setOpen((o) => !o)} title="Toggle preview" style={{ position: "absolute", bottom: 24, right: 24, width: cfg.btnSize, height: cfg.btnSize, borderRadius: "50%", background: cfg.themeColor, border: "none", cursor: "pointer", boxShadow: "0 6px 24px rgba(0,0,0,.35)", fontSize: Math.round(cfg.btnSize * 0.42), display: "flex", alignItems: "center", justifyContent: "center" }}>{cfg.avatar}</button>

      {!open && <div className="svm-label" style={{ position: "absolute", bottom: 24 + cfg.btnSize + 8, right: 24 }}>click to open</div>}
    </div>
  );
}
