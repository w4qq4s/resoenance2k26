# Resoenance 2026 — Metadata Reference

All meta tags are handled via **Next.js App Router's `Metadata` API** in [`app/layout.tsx`](./app/layout.tsx).  
Next.js renders these as `<head>` tags automatically — no manual `<meta>` injection needed.

---

## Core Tags

| Field | Value |
|---|---|
| **Title (default)** | `Resoenance 2026 — Engineering Day, St Aloysius Deemed to be University` |
| **Title template** | `%s · Resoenance 2026` *(child pages slot their own title into `%s`)* |
| **Description** | Long-form description including event names, institution, date, and city |
| **Keywords** | 14 terms covering event names, institution, city, and college-fest search intent |
| **Author / Creator** | Waqqas Hejazi |
| **Publisher** | School of Engineering, St Aloysius Deemed to be University |

---

## Canonical & Robots

| Field | Value |
|---|---|
| **Canonical URL** | `https://www.soe-fest.in` |
| **index / follow** | `true` for both crawler and Googlebot |
| **max-snippet** | `-1` (unlimited) |
| **max-image-preview** | `large` |
| **max-video-preview** | `-1` (unlimited) |

> [!IMPORTANT]
> Update the canonical URL if the domain changes from `resoenance.vercel.app` to a custom domain.

---

## Open Graph (Facebook, WhatsApp, LinkedIn, Discord)

| Field | Value |
|---|---|
| **og:type** | `website` |
| **og:url** | `https://www.soe-fest.in` |
| **og:site_name** | `Resoenance 2026` |
| **og:title** | `Resoenance 2026 — Engineering Day · St Aloysius Deemed to be University` |
| **og:description** | Short action-oriented description with event list and CTA |
| **og:locale** | `en_IN` |
| **og:image** | `https://www.soe-fest.in/og-image.png` |
| **og:image:width** | `1200` |
| **og:image:height** | `630` |
| **og:image:alt** | Descriptive alt text for screen readers & crawlers |

> [!WARNING]
> **`/og-image.png` must exist in `/public/`.** Without it, link previews on WhatsApp, Discord, etc. will show no image.  
> Recommended size: **1200 × 630 px**, under 8 MB. The existing site visuals (dark starfield + RESOENANCE wordmark) are a strong starting point.

---

## Twitter / X Card

| Field | Value |
|---|---|
| **twitter:card** | `summary_large_image` |
| **twitter:title** | `Resoenance 2026 — Engineering Day · St Aloysius` |
| **twitter:description** | Short event summary |
| **twitter:image** | Same OG image (`/og-image.png`) |

---

## Per-Page Metadata (child routes)

Child pages under `app/` can export their own `metadata` object. The `template` in the root layout will automatically wrap their title:

```ts
// app/register/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Register',
  // renders as → "Register · Resoenance 2026"
  description: 'Register your team for Resoenance 2026 events.',
}
```

Current child routes that **should** get their own metadata:

| Route | Suggested title |
|---|---|
| `/register` | `Register` |
| `/admin` | `Admin` |
| `/judge` | `Judge Panel` |

---

## OG Image Checklist

- [ ] Create `public/og-image.png` at 1200 × 630 px
- [ ] Dark background matching the site theme (`#050608`)
- [ ] Include: RESOENANCE wordmark + "Engineering Day 2026" + SOE logo + date "15 SEP 2026"
- [ ] Test at [opengraph.xyz](https://www.opengraph.xyz) or [metatags.io](https://metatags.io) after deploying

---

## Verification Tools

| Tool | Purpose |
|---|---|
| [Google Rich Results Test](https://search.google.com/test/rich-results) | Structured data validation |
| [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) | OG tag preview & cache bust |
| [Twitter Card Validator](https://cards-dev.twitter.com/validator) | Twitter card preview |
| [metatags.io](https://metatags.io) | All-in-one preview |
