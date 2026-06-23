import { useState } from "react";
import { Link } from "wouter";
import { useCustomer } from "autumn-js/react";

function Logo({ size = 34 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.28, background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(91,140,255,.4)" }}>
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="#0a0b0f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v6" /><path d="m8.5 5.5 3.5 3 3.5-3" />
          <rect x="4" y="9" width="16" height="11" rx="3.5" /><circle cx="9" cy="14.5" r="1.1" fill="#0a0b0f" stroke="none" /><circle cx="15" cy="14.5" r="1.1" fill="#0a0b0f" stroke="none" />
        </svg>
      </div>
      <div style={{ fontWeight: 800, fontSize: size * 0.5, letterSpacing: "-.3px" }}>Dropbot</div>
    </div>
  );
}

const FEATURES = [
  { icon: "⚡", title: "Build in 60 seconds", body: "Pick a template, tweak the vibe, hit dispense. A complete chat widget pops out — no boilerplate, no config files." },
  { icon: "📋", title: "One paste, done", body: "Copy a single self-contained HTML snippet and drop it before </body>. Works on any site — Webflow, WordPress, raw HTML, anything." },
  { icon: "🧠", title: "AI-written prompts", body: "Hit AI Enhance and get an expert system prompt tuned to your business — support, sales, FAQ, lead-gen, whatever you need." },
  { icon: "🎨", title: "Match your brand", body: "Colors, position, avatar, radius, fonts, dark mode. Live preview updates as you type. It looks like you built it in-house." },
  { icon: "🔌", title: "Zero dependencies", body: "Pure vanilla JS. No npm, no frameworks, no external scripts loading on your customers. Fast and private." },
  { icon: "🔒", title: "Keys stay safe", body: "AI calls route through our proxy — your model key never ships to the browser. Nothing to leak." },
];

const STEPS = [
  { n: "01", title: "Configure", body: "Choose a bot template and set its name, greeting, personality and look." },
  { n: "02", title: "Dispense", body: "Generate a production-ready widget and watch it run live in the preview." },
  { n: "03", title: "Drop it in", body: "Copy the snippet, paste it on your site. Your bot is live in minutes." },
];

const SHOWCASE = [
  {
    label: "E-commerce store",
    url: "shop.lumastudio.co",
    desc: "Sales & support assistant",
    tagEmoji: "🛍️",
    bg: "linear-gradient(180deg,#fdf6f0,#f7ece4)",
    accent: "linear-gradient(135deg,#ff7a59,#ff5277)",
    accentText: "#fff",
    emoji: "🛍️",
    botName: "Luma Assistant",
    msg1: "Looking for something? I can help you find it 🛒",
    msg2: "Do these run true to size?",
    content: (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: "#23130d", letterSpacing: "-.3px" }}>LUMA</div>
          <div style={{ display: "flex", gap: 9 }}>{["Shop", "New", "Sale"].map((t) => <span key={t} style={{ fontSize: 9, color: "#7a6356" }}>{t}</span>)}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
          {[["#f3d9c9", "$48"], ["#e6cdbb", "$62"], ["#f0d3c0", "$39"], ["#e9d0bd", "$74"]].map(([c, p], i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 9, padding: 7, boxShadow: "0 2px 8px rgba(0,0,0,.05)" }}>
              <div style={{ height: 56, background: c as string, borderRadius: 6, marginBottom: 6 }} />
              <div style={{ height: 5, width: "70%", background: "#e2d4c9", borderRadius: 4, marginBottom: 5 }} />
              <div style={{ fontSize: 9, fontWeight: 700, color: "#ff5277" }}>{p}</div>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    label: "Lawyer landing page",
    url: "hartwell-legal.com",
    desc: "Intake & consultation booking",
    tagEmoji: "⚖️",
    bg: "linear-gradient(180deg,#0f1c2e,#152a44)",
    accent: "linear-gradient(135deg,#c8a24a,#9a7b2e)",
    accentText: "#1a1207",
    emoji: "⚖️",
    botName: "Hartwell Intake",
    msg1: "Need legal help? Tell me about your case.",
    msg2: "I was in a car accident last week.",
    content: (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div style={{ fontWeight: 800, fontSize: 12, color: "#e8d9b5", letterSpacing: "1px" }}>HARTWELL <span style={{ color: "#c8a24a" }}>LEGAL</span></div>
          <div style={{ fontSize: 8.5, color: "#8aa0bd" }}>About · Practice · Contact</div>
        </div>
        <div style={{ maxWidth: "72%" }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: "-.4px", marginBottom: 10 }}>Trusted counsel when it matters most.</div>
          <div style={{ height: 5, width: "90%", background: "rgba(255,255,255,.16)", borderRadius: 4, marginBottom: 6 }} />
          <div style={{ height: 5, width: "75%", background: "rgba(255,255,255,.16)", borderRadius: 4, marginBottom: 18 }} />
          <div style={{ display: "inline-block", fontSize: 9.5, fontWeight: 700, color: "#1a1207", background: "linear-gradient(135deg,#c8a24a,#9a7b2e)", borderRadius: 6, padding: "7px 14px" }}>Free consultation</div>
        </div>
      </>
    ),
  },
  {
    label: "Personal blog",
    url: "mayawrites.dev",
    desc: "Reader Q&A on your posts",
    tagEmoji: "✍️",
    bg: "linear-gradient(180deg,#ffffff,#f4f4f6)",
    accent: "linear-gradient(135deg,#7c5cff,#a472ff)",
    accentText: "#fff",
    emoji: "✨",
    botName: "Ask Maya",
    msg1: "Hi! Ask me anything about my posts ✨",
    msg2: "Which article on hooks should I read first?",
    content: (
      <>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: "#1a1a22" }}>maya<span style={{ color: "#7c5cff" }}>.writes</span></div>
          <div style={{ fontSize: 8.5, color: "#9a9aa5", marginTop: 2 }}>Notes on code, design & life</div>
        </div>
        <div style={{ fontSize: 9, color: "#7c5cff", fontWeight: 700, marginBottom: 6 }}>LATEST POST</div>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1a1a22", lineHeight: 1.25, letterSpacing: "-.3px", marginBottom: 10, maxWidth: "78%" }}>Why I stopped over-engineering my side projects</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: "82%" }}>
          {[100, 92, 96, 70].map((w, i) => <div key={i} style={{ height: 5, width: `${w}%`, background: "#e6e6ec", borderRadius: 4 }} />)}
        </div>
      </>
    ),
  },
];

const FAQ = [
  { q: "Do I need to code?", a: "No. You configure the bot visually and copy one HTML snippet. If you can paste text, you can install Dropbot." },
  { q: "Where does it work?", a: "Anywhere you can add HTML — Webflow, WordPress, Shopify, Framer, Carrd, or a plain index.html. It's a single self-contained snippet." },
  { q: "What powers the AI?", a: "Each widget talks to our secure proxy backed by a strong language model. Your key is never exposed in the browser." },
  { q: "What's free vs Pro?", a: "Free lets you build, preview and live-chat with a bot. Pro ($19/mo) unlocks saving configs, copying/downloading the code, AI Enhance, and unlimited bots." },
  { q: "Can I cancel anytime?", a: "Yes. Pro is month-to-month with no contract. Cancel whenever — checkout and billing are handled securely by Stripe." },
];

export default function Landing() {
  const { check, attach } = useCustomer();
  const isPro = check({ featureId: "pro_access" })?.allowed === true;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function upgrade() {
    try {
      await attach({ planId: "pro", successUrl: window.location.origin + "/app" });
    } catch {}
  }

  return (
    <div style={{ background: "var(--svm-bg)", color: "var(--svm-text)", minHeight: "100vh", fontFamily: "'Inter',system-ui,sans-serif" }}>
      {/* NAV */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", padding: "16px 28px", borderBottom: "1px solid var(--svm-border)", background: "rgba(10,11,15,.78)", backdropFilter: "blur(12px)" }}>
        <Logo />
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 22 }}>
          <a href="#features" style={{ color: "var(--svm-dim)", textDecoration: "none", fontSize: 13.5 }} className="lp-navlink">Features</a>
          <a href="#how" style={{ color: "var(--svm-dim)", textDecoration: "none", fontSize: 13.5 }} className="lp-navlink">How it works</a>
          <a href="#showcase" style={{ color: "var(--svm-dim)", textDecoration: "none", fontSize: 13.5 }} className="lp-navlink">Showcase</a>
          <a href="#pricing" style={{ color: "var(--svm-dim)", textDecoration: "none", fontSize: 13.5 }} className="lp-navlink">Pricing</a>
          <Link href="/app" style={{ padding: "9px 18px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", borderRadius: 9, fontWeight: 700, fontSize: 13, textDecoration: "none", boxShadow: "0 4px 14px rgba(91,140,255,.35)" }}>Open Builder →</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position: "relative", overflow: "hidden", padding: "90px 24px 70px", textAlign: "center" }}>
        <div style={{ position: "absolute", top: -180, left: "50%", transform: "translateX(-50%)", width: 760, height: 520, background: "radial-gradient(ellipse at center, rgba(91,140,255,.22), transparent 65%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: 820, margin: "0 auto" }}>
          <div className="svm-mono" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 11, color: "var(--svm-accent)", background: "rgba(91,140,255,.08)", border: "1px solid rgba(91,140,255,.25)", borderRadius: 20, padding: "6px 14px", marginBottom: 26 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--svm-green)" }} /> No-code AI chat widgets
          </div>
          <h1 style={{ fontSize: "clamp(38px,6vw,68px)", fontWeight: 800, lineHeight: 1.03, letterSpacing: "-1.6px", margin: "0 0 22px" }}>
            Drop a chatbot on<br />any site in <span style={{ background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>60 seconds</span>
          </h1>
          <p style={{ fontSize: "clamp(15px,2vw,19px)", color: "var(--svm-dim)", lineHeight: 1.6, maxWidth: 600, margin: "0 auto 36px" }}>
            Configure an AI chat widget, preview it live, and paste one snippet into your site. No frameworks, no dependencies, no headaches.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/app" style={{ padding: "15px 30px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", borderRadius: 12, fontWeight: 800, fontSize: 15, textDecoration: "none", boxShadow: "0 10px 30px rgba(91,140,255,.4)" }}>Build your bot free →</Link>
            <a href="#pricing" style={{ padding: "15px 28px", background: "var(--svm-bg2)", color: "var(--svm-text)", border: "1px solid var(--svm-border2)", borderRadius: 12, fontWeight: 600, fontSize: 15, textDecoration: "none" }}>See pricing</a>
          </div>
          <div className="svm-mono" style={{ marginTop: 22, fontSize: 11.5, color: "var(--svm-faint)" }}>Free to build & preview · No credit card to start</div>
        </div>

        {/* faux product window */}
        <div style={{ position: "relative", maxWidth: 760, margin: "56px auto 0", background: "var(--svm-bg1)", border: "1px solid var(--svm-border2)", borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,.5)", textAlign: "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "12px 16px", borderBottom: "1px solid var(--svm-border)", background: "var(--svm-bg)" }}>
            <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5c5c" }} />
            <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#f5b945" }} />
            <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#3ddc84" }} />
            <span className="svm-mono" style={{ marginLeft: 10, fontSize: 11, color: "var(--svm-faint)" }}>yoursite.com</span>
          </div>
          <div style={{ position: "relative", height: 300, background: "linear-gradient(180deg,var(--svm-bg2),var(--svm-bg))", padding: 24 }}>
            <div style={{ height: 14, width: "40%", background: "var(--svm-border2)", borderRadius: 6, marginBottom: 12 }} />
            <div style={{ height: 10, width: "70%", background: "var(--svm-border)", borderRadius: 6, marginBottom: 8 }} />
            <div style={{ height: 10, width: "55%", background: "var(--svm-border)", borderRadius: 6 }} />
            {/* widget bubble */}
            <div style={{ position: "absolute", bottom: 20, right: 20, width: 270, background: "var(--svm-bg1)", border: "1px solid var(--svm-border2)", borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,.5)" }}>
              <div style={{ padding: "12px 14px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", display: "flex", alignItems: "center", gap: 9 }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💬</span>
                <div><div style={{ fontWeight: 700, fontSize: 13 }}>Ask Dropbot</div><div style={{ fontSize: 10, opacity: .8 }}>Online now</div></div>
              </div>
              <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ alignSelf: "flex-start", background: "var(--svm-bg3)", borderRadius: "12px 12px 12px 3px", padding: "8px 11px", fontSize: 12, maxWidth: "85%" }}>Hey! 👋 How can I help you today?</div>
                <div style={{ alignSelf: "flex-end", background: "var(--svm-accent)", color: "#0a0b0f", borderRadius: "12px 12px 3px 12px", padding: "8px 11px", fontSize: 12 }}>Do you offer refunds?</div>
                <div style={{ alignSelf: "flex-start", background: "var(--svm-bg3)", borderRadius: "12px 12px 12px 3px", padding: "8px 11px", fontSize: 12, maxWidth: "85%" }}>Yes — full refunds within 30 days, no questions asked.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: "80px 24px", maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <div className="svm-label" style={{ color: "var(--svm-accent)", marginBottom: 12 }}>Everything you need</div>
          <h2 style={{ fontSize: "clamp(28px,4vw,42px)", fontWeight: 800, letterSpacing: "-1px", margin: 0 }}>A whole chat widget, no build step</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 18 }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: "var(--svm-bg1)", border: "1px solid var(--svm-border)", borderRadius: 16, padding: 26, transition: "border-color .2s" }} className="lp-card">
              <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(91,140,255,.1)", border: "1px solid rgba(91,140,255,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 16 }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{f.title}</div>
              <div style={{ color: "var(--svm-dim)", fontSize: 14, lineHeight: 1.6 }}>{f.body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: "70px 24px", background: "var(--svm-bg1)", borderTop: "1px solid var(--svm-border)", borderBottom: "1px solid var(--svm-border)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <div className="svm-label" style={{ color: "var(--svm-accent)", marginBottom: 12 }}>Dead simple</div>
            <h2 style={{ fontSize: "clamp(28px,4vw,42px)", fontWeight: 800, letterSpacing: "-1px", margin: 0 }}>Three steps to live</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20 }}>
            {STEPS.map((s) => (
              <div key={s.n} style={{ position: "relative", background: "var(--svm-bg)", border: "1px solid var(--svm-border)", borderRadius: 16, padding: 28 }}>
                <div className="svm-mono" style={{ fontSize: 40, fontWeight: 800, color: "rgba(91,140,255,.22)", lineHeight: 1, marginBottom: 14 }}>{s.n}</div>
                <div style={{ fontWeight: 700, fontSize: 19, marginBottom: 8 }}>{s.title}</div>
                <div style={{ color: "var(--svm-dim)", fontSize: 14, lineHeight: 1.6 }}>{s.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOWCASE */}
      <section id="showcase" style={{ padding: "80px 24px", maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <div className="svm-label" style={{ color: "var(--svm-accent)", marginBottom: 12 }}>In the wild</div>
          <h2 style={{ fontSize: "clamp(28px,4vw,42px)", fontWeight: 800, letterSpacing: "-1px", margin: "0 0 12px" }}>Looks at home on any site</h2>
          <p style={{ color: "var(--svm-dim)", fontSize: 15, maxWidth: 560, margin: "0 auto" }}>Same one-paste snippet, styled to match the brand. Here's Dropbot living on three very different sites.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 22 }}>
          {SHOWCASE.map((s) => (
            <div key={s.label} style={{ background: "var(--svm-bg1)", border: "1px solid var(--svm-border2)", borderRadius: 16, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.4)" }} className="lp-card">
              {/* browser chrome */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 13px", borderBottom: "1px solid var(--svm-border)", background: "var(--svm-bg)" }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#ff5c5c" }} />
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#f5b945" }} />
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3ddc84" }} />
                <span className="svm-mono" style={{ marginLeft: 8, fontSize: 10, color: "var(--svm-faint)" }}>{s.url}</span>
              </div>
              {/* faux site */}
              <div style={{ position: "relative", height: 330, background: s.bg, padding: 18, overflow: "hidden" }}>
                {s.content}
                {/* widget */}
                <div style={{ position: "absolute", bottom: 16, right: 16, width: 215, background: "#ffffff", borderRadius: 14, overflow: "hidden", boxShadow: "0 16px 44px rgba(0,0,0,.32)" }}>
                  <div style={{ padding: "10px 12px", background: s.accent, color: s.accentText, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(255,255,255,.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>{s.emoji}</span>
                    <div><div style={{ fontWeight: 700, fontSize: 11.5 }}>{s.botName}</div><div style={{ fontSize: 8.5, opacity: .85 }}>● Online</div></div>
                  </div>
                  <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 7, background: "#f6f7f9" }}>
                    <div style={{ alignSelf: "flex-start", background: "#fff", border: "1px solid #ececf0", borderRadius: "11px 11px 11px 3px", padding: "7px 10px", fontSize: 10.5, color: "#1a1a22", maxWidth: "88%", boxShadow: "0 1px 2px rgba(0,0,0,.04)" }}>{s.msg1}</div>
                    <div style={{ alignSelf: "flex-end", background: s.accent, color: s.accentText, borderRadius: "11px 11px 3px 11px", padding: "7px 10px", fontSize: 10.5, maxWidth: "88%" }}>{s.msg2}</div>
                  </div>
                </div>
              </div>
              <div style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 18 }}>{s.tagEmoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.label}</div>
                  <div style={{ color: "var(--svm-dim)", fontSize: 12.5 }}>{s.desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: "80px 24px", maxWidth: 920, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="svm-label" style={{ color: "var(--svm-accent)", marginBottom: 12 }}>Pricing</div>
          <h2 style={{ fontSize: "clamp(28px,4vw,42px)", fontWeight: 800, letterSpacing: "-1px", margin: "0 0 12px" }}>Simple, honest pricing</h2>
          <p style={{ color: "var(--svm-dim)", fontSize: 15 }}>Start free. Upgrade when you're ready to ship.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20, alignItems: "stretch" }}>
          {/* FREE */}
          <div style={{ background: "var(--svm-bg1)", border: "1px solid var(--svm-border)", borderRadius: 18, padding: 30, display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 700, fontSize: 17 }}>Free</div>
            <div style={{ margin: "14px 0 4px", display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-1px" }}>$0</span>
              <span className="svm-mono" style={{ fontSize: 12, color: "var(--svm-dim)" }}>forever</span>
            </div>
            <div style={{ color: "var(--svm-dim)", fontSize: 13.5, marginBottom: 22 }}>Try the builder, see your bot work live.</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: 11, flex: 1 }}>
              {["Build & configure a bot", "Live preview + live chat test", "All bot templates", "1 bot at a time"].map((x) => (
                <li key={x} style={{ display: "flex", gap: 10, fontSize: 14 }}><span style={{ color: "var(--svm-green)" }}>✓</span><span>{x}</span></li>
              ))}
            </ul>
            <Link href="/app" style={{ textAlign: "center", padding: "13px", background: "var(--svm-bg3)", color: "var(--svm-text)", border: "1px solid var(--svm-border2)", borderRadius: 11, fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Start building</Link>
          </div>

          {/* PRO */}
          <div style={{ position: "relative", background: "linear-gradient(180deg,rgba(91,140,255,.1),var(--svm-bg1))", border: "1.5px solid rgba(91,140,255,.5)", borderRadius: 18, padding: 30, display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(91,140,255,.18)" }}>
            <div className="svm-mono" style={{ position: "absolute", top: -11, right: 24, fontSize: 10, fontWeight: 700, color: "#0a0b0f", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", borderRadius: 20, padding: "4px 12px", letterSpacing: ".5px" }}>MOST POPULAR</div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>Pro</div>
            <div style={{ margin: "14px 0 4px", display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-1px" }}>$19</span>
              <span className="svm-mono" style={{ fontSize: 12, color: "var(--svm-dim)" }}>/ month</span>
            </div>
            <div style={{ color: "var(--svm-dim)", fontSize: 13.5, marginBottom: 22 }}>Everything you need to ship to a real site.</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: 11, flex: 1 }}>
              {["Everything in Free", "Copy & download widget code", "Save unlimited configs", "AI Enhance system prompts", "Unlimited bots", "Cancel anytime"].map((x) => (
                <li key={x} style={{ display: "flex", gap: 10, fontSize: 14 }}><span style={{ color: "var(--svm-green)" }}>✓</span><span>{x}</span></li>
              ))}
            </ul>
            {isPro ? (
              <Link href="/app" style={{ textAlign: "center", padding: "13px", background: "var(--svm-bg3)", color: "var(--svm-text)", border: "1px solid var(--svm-border2)", borderRadius: 11, fontWeight: 700, fontSize: 14, textDecoration: "none" }}>You're on Pro ★ — Open Builder</Link>
            ) : (
              <button onClick={upgrade} style={{ padding: "13px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", border: "none", borderRadius: 11, fontWeight: 800, fontSize: 14, cursor: "pointer", boxShadow: "0 8px 24px rgba(91,140,255,.4)" }}>Upgrade to Pro →</button>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "60px 24px 90px", maxWidth: 720, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h2 style={{ fontSize: "clamp(26px,4vw,38px)", fontWeight: 800, letterSpacing: "-1px", margin: 0 }}>Questions, answered</h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {FAQ.map((f, i) => (
            <div key={i} onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ background: "var(--svm-bg1)", border: "1px solid var(--svm-border)", borderRadius: 13, padding: "18px 22px", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontWeight: 600, fontSize: 15.5, flex: 1 }}>{f.q}</span>
                <span style={{ color: "var(--svm-accent)", fontSize: 18, transform: openFaq === i ? "rotate(45deg)" : "none", transition: "transform .2s" }}>+</span>
              </div>
              {openFaq === i && <div style={{ color: "var(--svm-dim)", fontSize: 14, lineHeight: 1.65, marginTop: 12 }}>{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "0 24px 90px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ position: "relative", overflow: "hidden", textAlign: "center", background: "linear-gradient(135deg,rgba(91,140,255,.16),rgba(122,162,255,.04))", border: "1px solid rgba(91,140,255,.3)", borderRadius: 22, padding: "56px 30px" }}>
          <h2 style={{ fontSize: "clamp(26px,4vw,40px)", fontWeight: 800, letterSpacing: "-1px", margin: "0 0 16px" }}>Your chatbot is one paste away</h2>
          <p style={{ color: "var(--svm-dim)", fontSize: 16, maxWidth: 480, margin: "0 auto 30px" }}>Build it free, see it live, ship it to your site today.</p>
          <Link href="/app" style={{ display: "inline-block", padding: "16px 36px", background: "linear-gradient(135deg,var(--svm-accent),var(--svm-accent2))", color: "#0a0b0f", borderRadius: 13, fontWeight: 800, fontSize: 16, textDecoration: "none", boxShadow: "0 12px 34px rgba(91,140,255,.45)" }}>Open the builder →</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid var(--svm-border)", padding: "30px 28px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <Logo size={28} />
        <div className="svm-mono" style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--svm-faint)" }}>Drop a chatbot on any site · © {new Date().getFullYear()} Dropbot</div>
      </footer>
    </div>
  );
}
