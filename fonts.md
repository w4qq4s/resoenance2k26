# Font Audit — Resoenance 2026

## Current font stack (`layout.tsx`)

| Variable | Google Font | Role in the site | Assigned to |
|---|---|---|---|
| `--font-geist` | **Geist** (by Vercel) | Body / prose / nav | `body`, all generic text |
| `--font-mono-face` | **Geist Mono** (by Vercel) | UI chrome, labels, eyebrows, telemetry, `.eyebrow`, `.cta`, footer, buttons | Almost everything except the hero title |
| `--font-sora` | **Sora** | Hero display title only | `RESOENANCE` wordmark |

---

## Flags — what reads as AI-generated

### 🚩 Geist — `--font-geist` (BODY)
**Verdict: Flag. Neutral to the point of invisibility.**

Geist was created by Vercel as a developer-facing neutral grotesque. It was designed to disappear — useful for product UIs, but on a space/mission-themed event site it contributes zero character. Every AI-generated site that defaults to "dark + developer aesthetic" reaches for Geist or Inter first. The body text on the hero section, register form prose, and departure-section paragraphs are all in a font that could belong to a Vercel dashboard, a SaaS landing page, or a GitHub README.

**Where it appears:**
- `body` / global default (`font-family: var(--font-geist)`)
- Register page `<h1>`, `<p>` tags where `font-mono` isn't explicitly applied
- Admin / Judge `<h1>`, `<p>` subtitles
- `not-found.tsx` inherits body (no explicit override)
- Anything in the main page not explicitly using mono (the departure section `<p>`, `.section-intro`)

---

### 🚩 Geist Mono — `--font-mono-face` (UI CHROME)
**Verdict: Partial flag. Right concept, wrong face.**

A monospace font for telemetry/eyebrow/terminal-chrome is genuinely the right call for the space-mission concept. The problem is *which* mono. Geist Mono is the paired companion to Geist — choosing both together is the zero-thought pairing any AI assistant would produce. The mono role is correct; the specific face lacks the character that would make this feel authored. It reads like "I picked a dark theme and added a mono font" rather than a deliberate choice that evokes a specific machine aesthetic.

**Where it appears (near-complete list):**
- `.eyebrow`, `.section-label`, `small`, `button`, `footer`, `.telemetry` (global rule — covers the entire site's label language)
- `.cta` buttons
- `.topbar nav`, `.register-link`, `.register-float`, `.back-to-top`
- Register form — entire `<form className="font-mono">` (all inputs, labels, error messages)
- Admin / Judge dashboards — wrapping `<div className="font-mono">` on every page
- `.boot-screen` terminal lines
- `.timeline-row`, `.venue-data`, `.sponsor-list`
- `.map-label`, `.map-crosshair`, `.scroll-cue`, `.hero-sub`

---

### ✅ Sora — `--font-sora` (HERO DISPLAY)
**Verdict: Keep. Defensible choice — not a default AI reach.**

Sora is a slightly geometric, softened grotesque that contrasts well against the sharp uppercase mono chrome. It doesn't immediately read as an AI default. However it is used in exactly **one place** (the `RESOENANCE` wordmark, only `font-weight: 700`), which wastes the face. The choice is right; the exploitation of it is minimal.

**Where it appears:**
- `.hero-title em` only — the `RESOENANCE` title in `globals.css:843`

---

## Summary judgement table

| Font | Flag? | Priority to change | Reason |
|---|---|---|---|
| Geist | 🚩 Yes | High | Default Vercel/AI-reach sans; no personality for this brief |
| Geist Mono | 🚩 Partial | Medium | Correct concept, wrong specific face — zero-effort companion pick |
| Sora | ✅ No | Low (expand, don't replace) | Good display choice, currently underused |

---

## Notes for the implementation plan

- **Body problem is the most visible issue.** Everything inheriting `--font-geist` should be replaced. Candidates worth considering: `Space Grotesk` (has tension and geometry suitable for a space-engineering brief), `DM Sans` (character without being decorative), `Outfit` (clean but with personality). Avoid Inter and Plus Jakarta Sans — both are the same default-AI cluster.
- **Mono role is right, face should be swapped.** Whatever replaces Geist Mono needs to look like it came from a control room or an 80s NASA terminal. Candidates: `Space Mono` (designed explicitly for the space/tech aesthetic — almost too on the nose, but honest), `IBM Plex Mono` (serious, institutional, slightly colder than Geist Mono), `Fira Code` (less obvious than JetBrains Mono).
- **Sora should be expanded,** not replaced — the register page `<h1>` and section `<h2>` headings in the main page could pick it up as a display weight, giving the site a consistent personality across pages rather than only the hero.
- **Admin / Judge pages** are entirely `font-mono` on wrapping divs — since they are functional UIs, the mono replacement should still work there. But these pages currently have no display-weight moments at all; after the font swap the heading treatment deserves a second pass.
- **Register form** currently uses mono for everything including the `<h1>`. After the mono swap, consider pulling the `<h1>` and the success-state `<h2>` into Sora to give the form a personality moment above the terminal-chrome inputs.
