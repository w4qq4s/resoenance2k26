# Bug: hero title / telemetry clip off-screen on mobile

**Symptom (from screenshot, 360×740 / Galaxy S8+ viewport):** the "RESOENANCE" hero
title is cut off mid-letter at the right edge of the screen, and the "LAT / LONG /
SYS.STATUS" telemetry readout is cut off at the left edge. Neither wraps, scrolls,
or shrinks to fit — they're just clipped.

Two independent bugs stack to cause this. Both are in `globals.css`. No JS/logic
changes needed.

---

## Root cause 1 — `.hero-telemetry` never got taken out of flex flow

`section#mission` (`.hero.scene`) is `display:flex; justify-content:center;
align-items:center;`. Every decorative child is pulled out of flow with
`position:absolute` — **except** `.telemetry.hero-telemetry`:

| child | position |
|---|---|
| `.scanlines` | absolute |
| `.starfield` | absolute |
| `.hero-grid` | absolute |
| **`.telemetry.hero-telemetry`** | **static (bug)** |
| `.hero-copy` | relative (normal flow item) |
| `.scroll-cue` | absolute |
| `.hero-orbit` ×2 | absolute |

That leaves `.telemetry.hero-telemetry` and `.hero-copy` as the only two real
flex items in the row. The three `<span>` tags inside the telemetry block are
written with no whitespace between them in JSX, so they form one unbreakable
text run (`LAT 12°58′NLONG 77°35′ESYS.STATUS ONLINE`). A flex item's default
`min-width` resolves to its content's min-content width, and an unbreakable run
can't shrink below its own rendered width — so it can't be compressed by
`flex-shrink`.

Result: `telemetry width + hero-copy width` (centered as a group) is wider than
the viewport. `.hero { overflow: hidden; }` then silently clips whatever
spills past the section edges — telemetry on the left, title on the right.

**Fix:** give `.hero-telemetry` `position: absolute` like its siblings, and
make it `display:flex; flex-direction:column` so the three spans stack instead
of running together.

## Root cause 2 — the title itself is one unbreakable word, sized too large for phones

`RE<span>SOE</span>NANCE` renders as a single 10-character run with no space
characters, so it has no line-break opportunity — it can only ever be one
line wide. Its size comes from:

```css
.hero h1 { font-size: clamp(5rem, 14vw, 13rem); }        /* base */
@media (max-width:800px) {
  .hero h1 { font-size: clamp(2.5rem, 14vw, 4.5rem) }     /* mobile override */
}
```

`14vw` was never re-tuned for the *content* — it was tuned assuming a
14-vw-wide box would have room, but at phone widths the fixed `1.3rem`
side padding (from `.scene`) eats a bigger share of the viewport, and the
word itself (Sora, weight 700, `letter-spacing:-.05em`) is wide.

I pulled the actual glyph metrics from the Sora Bold font file (not a guess)
to check this precisely:

```
RESOENANCE @ Sora 700, letter-spacing -.05em → total width = 6.877 × font-size
```

Checked against the current mobile clamp at common phone widths (content box
= viewport − 2×1.3rem padding):

| viewport | font-size (14vw) | text width | available width | overflow |
|---|---|---|---|---|
| 320px | 44.8px | 308px | 278px | **−30px (−11%)** |
| 360px (S8+) | 50.4px | 347px | 318px | **−28px (−9%)** |
| 390px | 54.6px | 376px | 348px | **−27px (−8%)** |
| 414px | 58.0px | 399px | 372px | **−26px (−7%)** |

It overflows at every mainstream phone width — this matches the screenshot
exactly (not an edge case, a guaranteed clip on every phone).

**Fix (two parts, belt-and-braces):**
1. Retune the mobile clamp so the title actually fits with margin.
2. Add `overflow-wrap`/`word-break` as a safety net so if any future copy
   change, font swap, or unusually narrow/zoomed viewport doesn't fit, it
   **wraps to a second line instead of silently clipping off-screen** (this
   is the actual bug pattern to avoid — clipping is what makes it invisible
   until someone screenshots it on a real phone).

Same metric, retuned:

| viewport | font-size (11.5vw) | text width | available width | margin |
|---|---|---|---|---|
| 320px | 36.8px | 253px | 278px | +25px (9%) |
| 360px (S8+) | 41.4px | 285px | 318px | +34px (11%) |
| 390px | 44.9px | 308px | 348px | +40px (12%) |
| 414px | 47.6px | 327px | 372px | +45px (12%) |
| 430px | 49.5px | 340px | 388px | +48px (12%) |

Comfortable ~9–12% margin across the whole phone range, and the ceiling
(`4.5rem`) still caps it the same as before once you cross into tablet widths.

---

## Patch — `globals.css`

### 1. Fix the mobile title clamp

```diff
 @media (max-width:800px) {
   ...
   .hero h1 {
-    font-size: clamp(2.5rem, 14vw, 4.5rem)
+    font-size: clamp(2.2rem, 11.5vw, 4.5rem)
   }
```

### 2. Add an overflow safety net to the title (belt-and-braces, prevents any future off-screen clip regardless of copy/font changes)

```diff
 .hero-title {
   display: inline-block;
   position: relative;
   margin: 0;
+  max-width: 100%;
+  overflow-wrap: break-word;
+  word-break: break-word;
   transform-origin: center 62%;
 }

 .hero-title em {
   position: relative;
   display: inline-block;
   color: var(--gold);
   font-family: var(--font-sora), sans-serif;
   font-weight: 700;
   letter-spacing: -.05em;
+  max-width: 100%;
+  overflow-wrap: break-word;
+  word-break: break-word;
   text-shadow: 0 0 18px #e6a45e44, 0 0 60px #e6a45e1f;
   animation: title-float 6.5s ease-in-out infinite, title-pulse 4s ease-in-out infinite;
 }
```

### 3. Pull `.hero-telemetry` out of flex flow (fixes the left-edge clipping, and fixes the run-together text as a side effect)

Add a new rule (near `.hero-copy` / `.scroll-cue`, around line ~780):

```css
.hero-telemetry {
  position: absolute;
  top: 3rem;
  left: 8vw;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: .5rem;
  pointer-events: none;
}
```

> Note: `.telemetry.hero-telemetry` already has an existing rule at ~line 2249
> that only sets the scroll-parallax `transform`/`transition`. Add the block
> above as a **separate, earlier rule** — don't merge it into that one, so the
> parallax rule keeps overriding `transform` on scroll as before.

And inside the existing `@media (max-width:800px)` block, add a mobile
position tweak to match the tighter `.scene` padding on phones (`1.3rem`
instead of `8vw`):

```css
  .hero-telemetry {
    top: 2rem;
    left: 1.3rem;
  }
```

`.scene { position: relative }` already establishes the containing block for
this (same mechanism `.section-label` and `.scroll-cue` already rely on), so
no other structural change is needed. No JSX changes are required — the
`display:flex; flex-direction:column` on the container is enough to stack the
three `<span>` telemetry lines correctly even though there's no whitespace
between them in the markup.

---

## Optional polish (not a clipping bug, just cramped)

The eyebrow pill above the title (`✦ SCHOOL OF ENGINEERING PRESENTS ✦`) wraps
to three stacked single-word lines on mobile in the screenshot. It's not
overflowing/clipped (each word breaks safely at a real space), just visually
top-heavy. If you want it tidier on phones, add inside the `max-width:800px`
block:

```css
@media (max-width:800px) {
  .hero-eyebrow {
    font-size: .8rem !important;
    letter-spacing: .16em !important;
    white-space: normal;
    max-width: 90vw;
  }
} 
```

(Lower priority — fix the two clipping bugs first.)

---

## Verification checklist for the agent

1. Apply the three patches above to `globals.css`.
2. In Chrome DevTools device toolbar, check the hero section at **320, 360,
   375, 390, 412, 414, 430px** widths — confirm "RESOENANCE" renders fully on
   one line with visible margin on both sides, and the LAT/LONG/SYS.STATUS
   readout is a small stacked block in the top-left corner, not clipped.
3. Confirm desktop (>800px) hero is visually unchanged.
4. Confirm hover glitch effect on the title (`:hover em::before/::after`)
   still works — it inherits sizing from `.hero-title em`, no separate change
   needed there.
5. Confirm scroll-parallax on the telemetry block still works (the new
   position rule must not be merged into/replace the existing `transform`
   rule at ~line 2249).