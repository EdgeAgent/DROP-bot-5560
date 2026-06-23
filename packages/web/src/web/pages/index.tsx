import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { useCustomer } from "autumn-js/react";
import { api } from "../lib/api";
import { BOT_PRESETS, THEME_COLORS, DEFAULT_CONFIG, type Config } from "../lib/presets";
import { LivePreview } from "../components/LivePreview";
import { UpgradeModal } from "../components/UpgradeModal";

type SavedConfig = Config & { id: number; name: string; createdAt: number };

export default function Index() {
  const { customer, check, attach } = useCustomer();
  const isPro = check({ featureId: "pro_access" })?.allowed === true;
  const [showUpgrade, setShowUpgrade] = useState(false);
  function requirePro(): boolean {
    if (isPro) return true;
    setShowUpgrade(true);
    return false;
  }
  const [cfg, setCfg] = useState<Config>({ ...DEFAULT_CONFIG });
  const [tab, setTab] = useState<"config" | "prompt" | "style">("config");
  const [rightTab, setRightTab] = useState<"preview" | "code">("preview");
  const [code, setCode] = useState("");
  const [meta, setMeta] = useState<{ lines: number; bytes: number }>({ lines: 0, bytes: 0 });
  const [generating, setGenerating] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [saved, setSaved] = useState<SavedConfig[]>([]);
  const [toast, setToast] = useState("");
  const [model, setModel] = useState("");

  const set = (patch: Partial<Config>) => setCfg((c) => ({ ...c, ...patch }));

  const loadSaved = useCallback(async () => {
    try {
      const res = await api.configs.$get();
      const data: any = await res.json();
      setSaved(data.configs || []);
    } catch {}
  }, []);

  useEffect(() => {
    loadSaved();
    api.model.$get().then((r) => r.json()).then((d: any) => setModel(d.model || "")).catch(() => {});
  }, [loadSaved]);

  function showToast(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  }

  function selectBot(type: string) {
    const p = BOT_PRESETS.find((b) => b.type === type)!;
    set({
      botType: type,
      systemPrompt: p.persona,
      greeting: p.greeting,
      subtitle: p.subtitle,
      avatar: p.avatar,
    });
  }

  async function enhance() {
    if (!requirePro()) return;
    setEnhancing(true);
    try {
      const res = await api["enhance-prompt"].$post({ json: { botType: cfg.botType, company: cfg.company, draft: cfg.systemPrompt } });
      const data: any = await res.json();
      if (data.prompt) { set({ systemPrompt: data.prompt }); showToast("Prompt enhanced"); }
      else showToast("Enhance failed");
    } catch { showToast("Enhance failed"); }
    setEnhancing(false);
  }

  async function dispense() {
    setGenerating(true);
    setRightTab("code");
    setCode("");
    try {
      const res = await api.generate.$post({ json: cfg as any });
      const data: any = await res.json();
      setCode(data.code || "");
      setMeta({ lines: data.lines || 0, bytes: data.bytes || 0 });
      showToast("Script dispensed");
    } catch {
      showToast("Generation failed");
    }
    setGenerating(false);
  }

  function copyCode() {
    if (!code) return;
    if (!requirePro()) return;
    navigator.clipboard.writeText(code).then(() => showToast("Copied to clipboard")).catch(() => showToast("Copy failed"));
  }
  function downloadCode() {
    if (!code) return;
    if (!requirePro()) return;
    const name = (cfg.botName || "chatbot").toLowerCase().replace(/\s+/g, "-");
    const blob = new Blob([code], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name + "-widget.html";
    a.click();
    showToast("Downloaded");
  }

  async function saveConfig() {
    if (!requirePro()) return;
    try {
      const res = await api.configs.$post({ json: { ...cfg, name: `${cfg.botName} · ${cfg.botType}`, generatedCode: code } as any });
      const data: any = await res.json();
      if (data.config) { set({ id: data.config.id }); showToast("Config saved"); loadSaved(); }
    } catch { showToast("Save failed"); }
  }

  async function loadConfig(id: number) {
    try {
      const res = await api.configs[":id"].$get({ param: { id: String(id) } });
      const data: any = await res.json();
      if (data.config) {
        const c = data.config;
        setCfg({
          id: c.id, botType: c.botType, botName: c.botName, company: c.company, greeting: c.greeting,
          subtitle: c.subtitle, placeholder: c.placeholder, systemPrompt: c.systemPrompt, themeColor: c.themeColor,
          position: c.position, avatar: c.avatar, btnSize: c.btnSize, winWidth: c.winWidth, borderRadius: c.borderRadius,
          fontStyle: c.fontStyle, darkMode: c.darkMode, maxTokens: c.maxTokens,
        });
        if (c.generatedCode) { setCode(c.generatedCode); setMeta({ lines: c.generatedCode.split("\n").length, bytes: c.generatedCode.length }); }
        showToast("Config loaded");
      }
    } catch { showToast("Load failed"); }
  }

  async function deleteConfig(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    await api.configs[":id"].$delete({ param: { id: String(id) } });
    loadSaved();
    if (cfg.id === id) set({ id: undefined });
  }

  const fmtBytes = meta.bytes > 1024 ? (meta.bytes / 1024).toFixed(1) + " KB" : meta.bytes + " B";

  return (
    <div className="svm-app" style={{ display: "flex", flexDirection: "column" }}>
      {/* TOP BAR */}
      <header style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 20px", borderBottom: "1px solid var(--svm-border)", background: "var(--svm-bg1)", flexShrink: 0 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(91,140,255,.35)" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a0b0f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v6" /><path d="m8.5 5.5 3.5 3 3.5-3" />
            <rect x="4" y="9" width="16" height="11" rx="3.5" /><circle cx="9" cy="14.5" r="1.1" fill="#0a0b0f" stroke="none" /><circle cx="15" cy="14.5" r="1.1" fill="#0a0b0f" stroke="none" />
          </svg>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-.2px" }}>Dropbot</div>
          <div className="svm-label" style={{ marginTop: 1 }}>Drop a chatbot on any site</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/" className="svm-mono" style={{ fontSize: 10, color: "var(--svm-dim)", textDecoration: "none" }}>← Home</Link>
          <span className="svm-mono" style={{ fontSize: 10, color: "var(--svm-dim)", border: "1px solid var(--svm-border2)", padding: "4px 9px", borderRadius: 6 }}>{model || "nemotron"}</span>
          {isPro ? (
            <span className="svm-mono" style={{ fontSize: 10, color: "#0a0b0f", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", borderRadius: 20, padding: "5px 12px", fontWeight: 700, letterSpacing: ".3px" }}>★ PRO</span>
          ) : (
            <button onClick={() => setShowUpgrade(true)} className="svm-mono" style={{ fontSize: 10, color: "#0a0b0f", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", border: "none", borderRadius: 20, padding: "6px 14px", fontWeight: 700, letterSpacing: ".3px", cursor: "pointer", boxShadow: "0 3px 12px rgba(91,140,255,.4)" }}>⚡ Upgrade to Pro</button>
          )}
        </div>
      </header>

      {/* MAIN */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* LEFT */}
        <aside style={{ width: 240, flexShrink: 0, background: "var(--svm-bg1)", borderRight: "1px solid var(--svm-border)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div className="svm-label" style={{ padding: "14px 16px 8px" }}>Bot Templates</div>
          <div className="svm-scroll" style={{ overflowY: "auto", padding: "0 10px", display: "flex", flexDirection: "column", gap: 4 }}>
            {BOT_PRESETS.map((b) => (
              <button key={b.type} onClick={() => selectBot(b.type)} style={{ textAlign: "left", border: "1px solid", borderColor: cfg.botType === b.type ? "rgba(91,140,255,.4)" : "transparent", background: cfg.botType === b.type ? "rgba(91,140,255,.08)" : "transparent", borderRadius: 9, padding: "10px 12px", cursor: "pointer", transition: "all .15s", borderLeft: cfg.botType === b.type ? "2px solid var(--svm-accent)" : "1px solid transparent" }}>
                <div style={{ fontSize: 18, marginBottom: 4 }}>{b.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 12.5, color: "var(--svm-text)" }}>{b.name}</div>
                <div className="svm-mono" style={{ fontSize: 9.5, color: "var(--svm-faint)", marginTop: 1 }}>{b.desc}</div>
              </button>
            ))}
          </div>
          <div className="svm-label" style={{ padding: "14px 16px 8px", borderTop: "1px solid var(--svm-border)" }}>Saved Configs</div>
          <div className="svm-scroll" style={{ overflowY: "auto", padding: "0 10px 10px", display: "flex", flexDirection: "column", gap: 4, maxHeight: 200 }}>
            {saved.length === 0 && <div className="svm-mono" style={{ fontSize: 10, color: "var(--svm-faint)", padding: "4px 12px" }}>// none yet</div>}
            {saved.map((s) => (
              <div key={s.id} onClick={() => loadConfig(s.id)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, cursor: "pointer", background: cfg.id === s.id ? "rgba(91,140,255,.08)" : "var(--svm-bg2)", border: "1px solid var(--svm-border)" }}>
                <span style={{ fontSize: 14 }}>{s.avatar}</span>
                <span style={{ fontSize: 11.5, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
                <button onClick={(e) => deleteConfig(s.id, e)} style={{ background: "transparent", border: "none", color: "var(--svm-faint)", cursor: "pointer", fontSize: 13 }} title="Delete">×</button>
              </div>
            ))}
          </div>
        </aside>

        {/* CENTER */}
        <section style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, background: "var(--svm-bg)", borderRight: "1px solid var(--svm-border)" }}>
          <div style={{ display: "flex", borderBottom: "1px solid var(--svm-border)", flexShrink: 0 }}>
            {(["config", "prompt", "style"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className="svm-label" style={{ padding: "13px 20px", borderRight: "1px solid var(--svm-border)", cursor: "pointer", background: "transparent", color: tab === t ? "var(--svm-accent)" : "var(--svm-faint)", borderBottom: tab === t ? "2px solid var(--svm-accent)" : "2px solid transparent" }}>{t === "prompt" ? "System Prompt" : t}</button>
            ))}
          </div>

          <div className="svm-scroll" style={{ flex: 1, overflowY: "auto", padding: 22 }}>
            {tab === "config" && (
              <div className="svm-fade" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <Row>
                  <Field label="Bot Name"><input className="svm-input" value={cfg.botName} onChange={(e) => set({ botName: e.target.value })} /></Field>
                  <Field label="Company"><input className="svm-input" value={cfg.company} onChange={(e) => set({ company: e.target.value })} /></Field>
                </Row>
                <Field label="Greeting Message"><input className="svm-input" value={cfg.greeting} onChange={(e) => set({ greeting: e.target.value })} /></Field>
                <Row>
                  <Field label="Input Placeholder"><input className="svm-input" value={cfg.placeholder} onChange={(e) => set({ placeholder: e.target.value })} /></Field>
                  <Field label="Widget Position">
                    <select className="svm-input" value={cfg.position} onChange={(e) => set({ position: e.target.value })}>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="bottom-center">Bottom Center</option>
                    </select>
                  </Field>
                </Row>
                <Row>
                  <Field label="Welcome Subtitle"><input className="svm-input" value={cfg.subtitle} onChange={(e) => set({ subtitle: e.target.value })} /></Field>
                  <Field label="Max Tokens"><input type="number" className="svm-input" value={cfg.maxTokens} onChange={(e) => set({ maxTokens: Number(e.target.value) })} min={100} max={2048} /></Field>
                </Row>
              </div>
            )}

            {tab === "prompt" && (
              <div className="svm-fade" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 10, gap: 8 }}>
                  <div className="svm-label">System Prompt · use {"{company}"} as placeholder</div>
                  <button onClick={enhance} disabled={enhancing} className="svm-mono" style={{ marginLeft: "auto", fontSize: 10, color: enhancing ? "var(--svm-faint)" : "var(--svm-accent)", background: "rgba(91,140,255,.08)", border: "1px solid rgba(91,140,255,.3)", borderRadius: 6, padding: "5px 11px", cursor: enhancing ? "wait" : "pointer" }}>
                    {enhancing ? "✦ enhancing…" : isPro ? "✦ AI Enhance" : "🔒 AI Enhance"}
                  </button>
                </div>
                <textarea className="svm-input svm-textarea svm-mono" style={{ flex: 1, minHeight: 240, fontSize: 12, lineHeight: 1.7 }} value={cfg.systemPrompt} onChange={(e) => set({ systemPrompt: e.target.value })} />
                <div className="svm-mono" style={{ fontSize: 10, color: "var(--svm-faint)", textAlign: "right", marginTop: 6 }}>{cfg.systemPrompt.length} chars</div>
              </div>
            )}

            {tab === "style" && (
              <div className="svm-fade" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <Field label="Theme Color">
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    {THEME_COLORS.map((col) => (
                      <button key={col} onClick={() => set({ themeColor: col })} style={{ width: 30, height: 30, borderRadius: 7, background: col, border: cfg.themeColor === col ? "2px solid #fff" : "2px solid transparent", cursor: "pointer", transform: cfg.themeColor === col ? "scale(1.12)" : "none", transition: "all .12s" }} />
                    ))}
                    <input type="color" value={cfg.themeColor} onChange={(e) => set({ themeColor: e.target.value })} style={{ width: 30, height: 30, border: "1px solid var(--svm-border)", borderRadius: 7, background: "transparent", cursor: "pointer", padding: 2 }} />
                  </div>
                </Field>
                <Row>
                  <Field label="Avatar Emoji"><input className="svm-input" maxLength={4} value={cfg.avatar} onChange={(e) => set({ avatar: e.target.value })} /></Field>
                  <Field label="Dark Mode">
                    <select className="svm-input" value={cfg.darkMode} onChange={(e) => set({ darkMode: e.target.value })}>
                      <option value="auto">Auto (System)</option>
                      <option value="light">Always Light</option>
                      <option value="dark">Always Dark</option>
                    </select>
                  </Field>
                </Row>
                <Row>
                  <Field label={`Button Size · ${cfg.btnSize}px`}><input type="range" min={48} max={80} value={cfg.btnSize} onChange={(e) => set({ btnSize: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--svm-accent)" }} /></Field>
                  <Field label={`Window Width · ${cfg.winWidth}px`}><input type="range" min={300} max={460} value={cfg.winWidth} onChange={(e) => set({ winWidth: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--svm-accent)" }} /></Field>
                </Row>
                <Row>
                  <Field label={`Border Radius · ${cfg.borderRadius}px`}><input type="range" min={4} max={28} value={cfg.borderRadius} onChange={(e) => set({ borderRadius: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--svm-accent)" }} /></Field>
                  <Field label="Font Style">
                    <select className="svm-input" value={cfg.fontStyle} onChange={(e) => set({ fontStyle: e.target.value })}>
                      <option value="system-ui,-apple-system,sans-serif">System UI</option>
                      <option value="Georgia,serif">Serif</option>
                      <option value="'Courier New',monospace">Monospace</option>
                    </select>
                  </Field>
                </Row>
              </div>
            )}
          </div>

          {/* DISPENSE BAR */}
          <div style={{ padding: "14px 18px", borderTop: "1px solid var(--svm-border)", flexShrink: 0, display: "flex", gap: 12, alignItems: "center", background: "var(--svm-bg1)" }}>
            <button onClick={dispense} disabled={generating} style={{ flex: 1, padding: "12px 20px", background: "var(--svm-accent)", color: "#0a0b0f", border: "none", borderRadius: 9, fontWeight: 700, fontSize: 13, letterSpacing: ".4px", cursor: generating ? "wait" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, opacity: generating ? 0.7 : 1 }}>
              {generating ? <><span className="svm-spin" style={{ display: "inline-block" }}>↻</span> DISPENSING…</> : <>⚡ DISPENSE SCRIPT</>}
            </button>
            <button onClick={saveConfig} style={{ padding: "12px 18px", background: "var(--svm-bg3)", color: "var(--svm-text)", border: "1px solid var(--svm-border2)", borderRadius: 9, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>{isPro ? "Save" : "🔒 Save"}</button>
          </div>
        </section>

        {/* RIGHT */}
        <aside style={{ width: 440, flexShrink: 0, background: "var(--svm-bg1)", display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ display: "flex", borderBottom: "1px solid var(--svm-border)", flexShrink: 0, alignItems: "center" }}>
            {(["preview", "code"] as const).map((t) => (
              <button key={t} onClick={() => setRightTab(t)} className="svm-label" style={{ padding: "13px 18px", cursor: "pointer", background: "transparent", color: rightTab === t ? "var(--svm-accent)" : "var(--svm-faint)", borderBottom: rightTab === t ? "2px solid var(--svm-accent)" : "2px solid transparent" }}>{t === "preview" ? "Live Preview" : "Code"}</button>
            ))}
            {rightTab === "code" && code && (
              <div style={{ marginLeft: "auto", display: "flex", gap: 6, paddingRight: 12 }}>
                <button onClick={downloadCode} className="svm-mono" style={{ fontSize: 10, background: "transparent", border: "1px solid var(--svm-border2)", color: "var(--svm-dim)", borderRadius: 6, padding: "5px 10px", cursor: "pointer" }}>{isPro ? "↓ Download" : "🔒 Download"}</button>
                <button onClick={copyCode} className="svm-mono" style={{ fontSize: 10, background: "rgba(91,140,255,.08)", border: "1px solid rgba(91,140,255,.4)", color: "var(--svm-accent)", borderRadius: 6, padding: "5px 10px", cursor: "pointer" }}>{isPro ? "⎘ Copy" : "🔒 Copy"}</button>
              </div>
            )}
          </div>

          {rightTab === "preview" && <LivePreview cfg={cfg} />}

          {rightTab === "code" && (
            <>
              <div style={{ display: "flex", borderBottom: "1px solid var(--svm-border)", flexShrink: 0 }}>
                {[["LINES", meta.lines || "—"], ["SIZE", code ? fmtBytes : "—"], ["DEPS", "0"], ["WORKS", code ? "✓" : "—"]].map(([k, v], i) => (
                  <div key={i} style={{ flex: 1, padding: "9px 8px", textAlign: "center", borderRight: i < 3 ? "1px solid var(--svm-border)" : "none" }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: k === "WORKS" && code ? "var(--svm-green)" : "var(--svm-text)" }}>{v}</div>
                    <div className="svm-label" style={{ marginTop: 2 }}>{k}</div>
                  </div>
                ))}
              </div>
              <div className="svm-scroll" style={{ flex: 1, overflowY: "auto", padding: 16 }}>
                {generating ? (
                  <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                    <div className="svm-spin" style={{ width: 40, height: 40, borderRadius: "50%", border: "2px solid var(--svm-border)", borderTopColor: "var(--svm-accent)" }} />
                    <div className="svm-mono" style={{ fontSize: 11, color: "var(--svm-dim)" }}>building your widget…</div>
                  </div>
                ) : code ? (
                  <pre className="svm-mono svm-fade" style={{ fontSize: 10.5, lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word", color: "var(--svm-dim)", margin: 0 }}>{code}</pre>
                ) : (
                  <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "var(--svm-faint)", textAlign: "center" }}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(91,140,255,.06)", border: "1px solid rgba(91,140,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>⚡</div>
                    <div className="svm-mono" style={{ fontSize: 11, maxWidth: 200, lineHeight: 1.6 }}>Configure your bot, then dispense a script. The code lands here — copy-paste ready.</div>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {toast && (
        <div className="svm-mono svm-fade" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "var(--svm-green)", color: "#0a0b0f", fontWeight: 700, fontSize: 11, letterSpacing: ".5px", padding: "10px 20px", borderRadius: 8, zIndex: 10000 }}>{toast}</div>
      )}

      {showUpgrade && (
        <UpgradeModal
          onClose={() => setShowUpgrade(false)}
          onUpgrade={async () => {
            await attach({ planId: "pro", successUrl: window.location.href });
          }}
        />
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ flex: 1 }}>
      <div className="svm-label" style={{ marginBottom: 7 }}>{label}</div>
      {children}
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>{children}</div>;
}
