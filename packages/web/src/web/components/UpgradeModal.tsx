import { useState } from "react";

const PRO_FEATURES = [
  "Save unlimited bot configs to the cloud",
  "Copy & download production-ready widget code",
  "AI Enhance — auto-write expert system prompts",
  "Unlimited bots, all templates unlocked",
  "Priority generation & future updates",
];

export function UpgradeModal({ onClose, onUpgrade }: { onClose: () => void; onUpgrade: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);

  async function go() {
    setLoading(true);
    try {
      await onUpgrade();
    } catch (e) {
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(5,6,9,.78)", backdropFilter: "blur(6px)", zIndex: 20000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="svm-fade"
        style={{ width: "100%", maxWidth: 420, background: "var(--svm-bg1)", border: "1px solid var(--svm-border2)", borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}
      >
        <div style={{ padding: "28px 28px 22px", background: "linear-gradient(135deg,rgba(91,140,255,.14),rgba(122,162,255,.04))", borderBottom: "1px solid var(--svm-border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 6px 18px rgba(91,140,255,.4)" }}>⚡</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-.3px" }}>Unlock Dropbot Pro</div>
              <div className="svm-mono" style={{ fontSize: 10.5, color: "var(--svm-dim)", marginTop: 2 }}>Ship your chatbot to a real site</div>
            </div>
          </div>
          <div style={{ marginTop: 18, display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-1px" }}>$19</span>
            <span className="svm-mono" style={{ fontSize: 12, color: "var(--svm-dim)" }}>/ month</span>
          </div>
        </div>

        <div style={{ padding: "20px 28px 8px", display: "flex", flexDirection: "column", gap: 11 }}>
          {PRO_FEATURES.map((f) => (
            <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ color: "var(--svm-green)", fontSize: 14, lineHeight: "20px", flexShrink: 0 }}>✓</span>
              <span style={{ fontSize: 13.5, color: "var(--svm-text)", lineHeight: 1.45 }}>{f}</span>
            </div>
          ))}
        </div>

        <div style={{ padding: "16px 28px 26px", display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={go}
            disabled={loading}
            style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", border: "none", borderRadius: 11, fontWeight: 800, fontSize: 14, letterSpacing: ".2px", cursor: loading ? "wait" : "pointer", boxShadow: "0 8px 24px rgba(91,140,255,.4)", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Opening checkout…" : "Upgrade now →"}
          </button>
          <button onClick={onClose} className="svm-mono" style={{ background: "transparent", border: "none", color: "var(--svm-faint)", fontSize: 11, cursor: "pointer" }}>
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
