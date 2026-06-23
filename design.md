# Script Vending Machine — Design System

Clean, modern developer-tool aesthetic. Think Linear / Vercel / Raycast — dark, precise, low-chrome. NOT the old gold cyberpunk hex look.

## Brand
- Name: **Script Vending Machine**
- Sub: AI Chatbot Widget Generator · Powered by Nemotron
- Vibe: confident dev tool, fast, frictionless. "Configure → Dispense → Embed."

## Color (dark-first)
- `--bg`: #0a0b0f (app base)
- `--bg-1`: #111317 (panels)
- `--bg-2`: #16191f (cards / inputs)
- `--bg-3`: #1d2128 (hover / raised)
- `--border`: #23272f
- `--border-strong`: #30353f
- `--text`: #e7e9ee
- `--text-dim`: #9aa1ad
- `--text-faint`: #5b6270
- Accent (primary): `--accent`: #5b8cff (electric blue) + `--accent-2`: #7aa2ff
- Success: #3ddc84 · Warn: #f5b945 · Danger: #ff5c5c
- Code syntax: tag #5b8cff, str #3ddc84, kw #c792ea, num #f78c6c, comment #5b6270

## Typography
- Display/UI: **Geist** (fallback Inter, system-ui) — headings 600/700
- Mono (code, labels): **Geist Mono** (fallback JetBrains Mono, monospace)
- Tiny uppercase labels: mono, 10px, letter-spacing 0.12em, --text-faint

## Layout
- Full-height 3-pane app shell, no page scroll.
- Top bar: logo + model tag + status pill.
- Left (240px): bot template list + saved configs.
- Center (flex): tabbed editor — Config / Prompt / Style + Dispense bar at bottom.
- Right (420px): tabbed — Live Preview (real working bot) / Code output.

## Components
- Rounded: 10px cards, 8px inputs/buttons, 999px pills.
- Inputs: bg-2, 1px border, focus → accent border + soft accent ring.
- Primary button: accent bg, #0a0b0f text, subtle lift on hover, shimmer sweep.
- Subtle 1px borders everywhere; depth via bg layers not heavy shadows.
- Motion: 150–250ms ease; staggered fade-in on first load only.

## Anti-patterns to avoid
- No gold hex grid, no scanlines, no purple-on-white, no generic rounded card grid.
