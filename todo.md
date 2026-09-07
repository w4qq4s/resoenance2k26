# Resoenance — Mobile Responsiveness & Performance Optimisation TODO

> Full audit of the codebase. Every file, every section, every screen.

---

## 🔍 Project Audit Summary

**Stack**: Next.js 16.3 + Tailwind v4 + Prisma + next-auth  
**Pages**: Landing (`/`), Register (`/register`), Judge Login (`/judge/login`), QR Login (`/judge/qr-login`), Judge Dashboard (`/judge`), Event Scoring (`/judge/[eventId]`), Admin Dashboard (`/admin`), Admin Teams (`/admin/teams`), 404 (`not-found`)  
**CSS**: 2,663-line `globals.css` (vanilla CSS + Tailwind utilities) — most of the heavy lifting is here  
**Breakpoint**: Single `max-width: 800px` breakpoint covers all mobile styles  

---

## TASK 1: Mobile Responsiveness

### A. Landing Page (`app/page.tsx` + `globals.css`)

- [x] **Topbar / Header (line 248–269)**
  - Nav is hidden on mobile (`display: none` at 800px) — good, but there's NO mobile menu (hamburger) at all. Users on phones have zero navigation.
  - Logo images use `h-14 md:h-20` — fine.
  - Register link shrinks to `.55rem` — too small for touch. Minimum tap target should be 44×44px.
  - Need to add a mobile hamburger menu or a slide-up sheet with nav items.

- [x] **Hero Section (line 278)**
  - Hero title uses `clamp(4.5rem, 21vw, 8rem)` on mobile — this works but can overflow on very narrow screens (320px). Test at 320px.
  - Hero eyebrow has inline styles with fixed padding. The `::before` / `::after` pseudo-elements use absolute positioning with `left: -3rem` and `right: -1.6rem` — these overflow on small screens.
  - `hero-orbit` elements set to `130vw` wide on mobile — they bleed way outside the viewport. `overflow: hidden` on `.hero` catches this, but it may still cause horizontal scroll if combined with other elements.

- [x] **Boot Screen (line 246)**
  - Works responsively already (`boot-inner` uses `min(35rem, 80vw)`). ✅
  - Skip button is very small. Increase tap target.

- [x] **Departure Section (line 280)**
  - Stacks to `flex-direction: column` on mobile. ✅
  - `telemetry-card` set to `width: 100%` on mobile. ✅
  - But the departure-copy `max-width: 38rem` may be too wide. Check padding.

- [x] **Events Section (line 282)**
  - Event grid goes to single column on mobile. ✅
  - Event card padding reduced to `1.5rem 1.3rem`. ✅
  - But the `event-card strong` uses `clamp(1.3rem, 2.5vw, 1.8rem)` — at 375px this resolves to tiny text. Should have a mobile floor.

- [x] **Event Modal (line 284)**
  - `event-window` uses `width: min(42rem, 90vw)` and `max-height: 85vh`. ✅
  - `event-window-body` padding reduced to `1.5rem 1.3rem` on mobile. ✅
  - `event-window-grid` goes to `repeat(2, 1fr)` on mobile. ✅
  - **Issue**: The modal CTA button at the bottom can be cut off by `max-height: 85vh`. Need `overflow-y: auto` (already present on `.event-window`).
  - **Issue**: Close button (`×`) is very small. Increase tap area.

- [x] **Schedule Section (line 286)**
  - `schedule-layout` goes to single column on mobile. ✅
  - `timeline-row` grid columns (`5rem 1fr 1rem`) are fine on mobile.
  - Timeline text is readable. ✅

- [x] **Venue Section (line 290)**
  - Venue grid goes to single column on mobile. ✅
  - `map-grid` gets `min-height: 55vh`. ✅
  - `venue-panel` uses `padding: 8rem 10vw` — on mobile the 10vw is only ~37px which is fine but the 8rem top/bottom is excessive. Reduce vertical padding on mobile.

- [x] **Sponsors Section (line 292)**
  - `sponsor-list` goes to `flex-direction: column` on mobile. ✅

- [x] **Register CTA Section (line 294)**
  - `register h2` set to `4.5rem` on mobile — may be too large. Check at 320px.
  - `black-hole` set to `120vw × 120vw` on mobile — correct overflow handling needed.

- [x] **Footer (line 305)**
  - Goes to `flex-direction: column` on mobile. ✅
  - Padding reduced to `1.3rem`. ✅

- [x] **Back-to-top Button (line 295–304)**
  - Adjusted on mobile. ✅

- [x] **Theme Toggle**
  - Adjusted on mobile (label hidden, track/thumb smaller). ✅
  - **Issue**: Both the theme toggle (bottom-left) and back-to-top (bottom-right) compete for space on small screens. They may overlap with content or each other on very small screens.

- [x] **Side Rail & Orbital Field**
  - Side rail hidden on mobile. ✅
  - Orbital field adjusted on mobile. ✅

### B. Register Page (`app/register/page.tsx` + `app/register/form.tsx`)

- [x] **Overall layout**
  - Uses `max-w-3xl w-full mx-auto` with `px-6 pt-32` — the `pt-32` (8rem / 128px) may be too much on mobile since there's no fixed header on this page. Reduce for mobile.

- [x] **Form grid**
  - `grid grid-cols-1 md:grid-cols-2` — stacks on mobile. ✅
  - Individual inputs use `p-4` — slightly large on mobile, `p-3` would be better.

- [x] **Participant cards**
  - Inner grid `grid-cols-1 md:grid-cols-3` — stacks on mobile. ✅
  - The "01 // MEMBER (LEADER)" header and "[REMOVE]" button share a row — fine on mobile.
  - Inputs have adequate sizing. ✅

- [x] **Payment section**
  - QR code container `max-w-[200px]` and aspect-square — fine. ✅
  - `flex-col md:flex-row` layout — stacks on mobile. ✅
  - Upload button area needs checking for small screens.

- [x] **Submit button**
  - Full width, good tap target. ✅

### C. Judge Login (`app/judge/login/page.tsx`)

- [x] Layout uses `p-6` and `max-w-md` — responsive. ✅
- [x] Input fields and button have adequate sizing. ✅
- [x] **Issue**: No way to navigate back to the main site.

### D. QR Login (`app/judge/qr-login/page.tsx`)

- [x] Simple centered layout — responsive. ✅
- [x] Spinner animation present. ✅

### E. Judge Dashboard (`app/judge/page.tsx`)

- [x] **Header**: `flex justify-between` — on mobile, the email text can overflow if long. Needs `truncate` or `overflow-hidden`.
- [x] **Event cards grid**: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` — stacks properly. ✅
- [x] **Issue**: The "// JUDGE TERMINAL" text is hidden on mobile with `hidden md:inline-block`. ✅

### F. Event Scoring Page (`app/judge/[eventId]/page.tsx`)

- [x] **Layout**: `flex gap-8` — the sidebar leaderboard is `hidden lg:block`, so it disappears on mobile. ✅ for hiding, but judges on tablets/phones lose the leaderboard entirely with no alternative.
- [x] **Scoring forms**: Criteria grid `grid-cols-1 md:grid-cols-3` — stacks on mobile. ✅
- [x] **Team cards**: Work at mobile widths. ✅
- [x] **Issue**: Participants displayed as inline flex-wrap badges — fine on mobile. ✅
- [x] **Issue**: The header with BACK link and email can overflow.

### G. Admin Dashboard (`app/admin/page.tsx` + components)

- [x] **JudgeManager**: Create account form `flex-col md:flex-row` — stacks on mobile. ✅
  - Judge cards grid `grid-cols-1 lg:grid-cols-2` — stacks on mobile. ✅
  - **Issue**: QR modal content may overflow on very small screens. Canvas is fixed 200×200.
  - **Issue**: The judge card's button section (`flex-col items-end gap-2`) needs checking for small screens.

- [x] **CriteriaManager**: Event cards layout is fine. ✅
  - Add criterion form `flex gap-3 items-end` — may need to stack on mobile.

- [x] **AuditLogViewer**: Log entries use `flex-col sm:flex-row` — stacks on smallest screens. ✅
  - **Issue**: Horizontal scroll possible in the log content area. The fixed-width columns (`w-32`, `w-40`) may not fit on 320px screens.

- [x] **AdminExportControls**: `flex flex-wrap gap-4` — wraps correctly. ✅
  - Individual event rows `flex items-center justify-between` — event names may overflow.

### H. Admin Teams (`app/admin/teams/TeamManager.tsx`)

- [x] **Team cards grid**: `grid-cols-1 xl:grid-cols-2` — stacks on most screens. ✅
- [x] **Create team form**: Input grid `grid-cols-1 md:grid-cols-2 xl:grid-cols-3` — responsive. ✅
- [x] **Participant detail grid**: `grid-cols-2` — works on mobile. ✅
- [x] **Add participant form**: `grid-cols-2 gap-2` — may need to stack to single column on small screens.

### I. Not Found Page (`app/not-found.tsx`)

- [x] Centered layout, responsive. ✅
- [x] Telemetry text `hidden md:flex` — hidden on mobile. ✅
- [x] **Issue**: Hero title may be too large on very narrow screens (uses the same clamp as the landing page hero).

---

## TASK 2: Performance Optimisation for Low-End Devices

### A. CSS Animation & GPU Load

- [x] **Noise overlay** (`globals.css` line 525–588): Fixed-position SVG filter background with `200% × 200%` size and `animation: noise-jitter 0.2s infinite`. This runs a 10-keyframe transform animation 5 times per second on a MASSIVE element. **This is the single biggest performance killer.** On low-end devices this alone can tank frame rates.
  - Fix: Reduce the size, use `will-change: transform`, pause when the tab is not visible, or disable entirely on low-end devices via reduced-motion or a JS check.

- [x] **Ambient particles** (`globals.css` line 2108–2195): 6 fixed-position elements animating `translateY` over 14-22 seconds continuously. Each particle has `border-radius: 50%` and uses `transform` — relatively cheap but adds up.
  - Fix: Already hidden for `prefers-reduced-motion`. Consider hiding on mobile entirely.

- [x] **Star twinkle animations** (`globals.css` line 643–653): 55 star elements each with individual `animation: star-twinkle`. Combined with the starfield parallax, this is moderately expensive.
  - Fix: Reduce star count on mobile. Use CSS `content-visibility` on the hero section.

- [x] **Shooting stars** (`globals.css` line 2606–2663): 4 elements with long-duration animations. Low cost individually.
  - Fix: Already hidden for `prefers-reduced-motion`. ✅

- [x] **Orbital field rings** (`globals.css` line 2399–2580): 3 ring elements + 5 marker elements + 3 signal elements, all with scroll-linked transforms and `transition: transform .2s linear`. On every scroll frame, these recalculate.
  - Fix: Disable on mobile or simplify.

- [x] **Scanlines overlay** (`globals.css` line 2092–2106): `repeating-linear-gradient` with `mix-blend-mode: overlay`. Blend modes are expensive on mobile GPUs.
  - Fix: Lower opacity or disable on mobile.

- [x] **Scroll-linked transforms** (`globals.css` line 1968–2080): Multiple elements (hero-copy, hero-orbit, starfield, hero-grid, telemetry, departure-copy, telemetry-card, black-hole) all recalculate transforms on scroll via CSS custom properties. The JS handler uses `requestAnimationFrame` properly. ✅
  - Fix: On mobile, some of these parallax effects are invisible (orbital-field is faded, side-rail is hidden). Remove the transforms for hidden elements.

- [x] **Boot screen** animations: `animation: boot-out .6s 1.8s forwards` plus the progress bar animation. Short-lived, acceptable. ✅

### B. JavaScript Performance

- [x] **IntersectionObserver usage** (page.tsx line 171–211): Two observers (reveal + section active). Both are properly configured with thresholds. ✅
- [x] **Scroll handler** (page.tsx line 174–197): Uses `requestAnimationFrame` with proper cancellation. ✅
- [x] **Starfield generation** (page.tsx line 137–153): Uses `useMemo` — only computed once. ✅
- [x] **Event modal body lock** (page.tsx line 223–232): Direct style mutation, acceptable. ✅

- [x] **Magnetic component** (`components/Magnetic.tsx`): Uses `cloneElement` and attaches `mousemove`/`mouseleave` handlers. On mobile, `mousemove` doesn't fire (touch events), so the component is essentially a no-op wrapper. The inline `transition` style is harmless.
  - Fix: Skip Magnetic wrapping on mobile to avoid the unnecessary component overhead.

- [x] **Register form** (`register/form.tsx`): Uses `react-hook-form` with `zodResolver`. Field arrays for dynamic participant management. No performance concerns.
  - Fix: None needed. ✅

- [x] **Admin components**: All use simple state management. No performance issues visible.
  - Fix: None needed. ✅

### C. Bundle & Asset Optimisation

- [x] **Images**: `next.config.mjs` has `images: { unoptimized: true }`. This means Next.js Image component serves raw images without optimization (no WebP conversion, no resizing). The logo images are ~20-115KB PNGs.
  - Fix: Remove `unoptimized: true` to enable Next.js image optimization, or at least convert logos to WebP manually.

- [x] **Fonts**: Loading 3 Google Fonts (Geist, Geist_Mono, Sora) via `next/font/google`. These are subset to `latin`. ✅ Properly configured.

- [x] **Third-party bundles**: `jsPDF` (~300KB) and `qrcode.react` are imported in `JudgeManager.tsx`. Since it's a client component, these end up in the client bundle.
  - Fix: These are already dynamically imported (jsPDF via `import()` in the click handler, and qrcode.react is only used in the modal). The `jsPDF` import at the top of `JudgeManager.tsx` (line 6) is a static import though — it should be dynamic.

- [x] **CSS file size**: `globals.css` is 47KB / 2663 lines. This is large but most of it is active styles. No unused CSS to trim.
  - Fix: Consider splitting into separate files or using CSS layers more effectively for code splitting.

### D. Layout & Rendering

- [x] **`overflow: hidden` on `.mission-site`**: This prevents horizontal scroll but forces the browser to create a new stacking context and compositing layer.
  - Fix: Acceptable trade-off. ✅

- [x] **Fixed-position elements**: scroll-progress-bar, noise-overlay, topbar, side-rail, orbital-field, ambient-particles, theme-toggle, back-to-top. That's 8 fixed elements creating compositing layers. On low-end mobile GPUs, each compositing layer costs memory.
  - Fix: Reduce fixed elements on mobile. Side-rail is already hidden. Orbital-field could be hidden on small mobile. Noise overlay is the biggest offender.

- [x] **`backdrop-filter: blur()`**: Used on topbar, theme-toggle, back-to-top. Blur is expensive on mobile GPUs.
  - Fix: Consider removing blur on mobile or reducing the blur radius.

---

## TASK 3: Summary of Changes Needed

### Priority 1 (Critical — Broken on Mobile)
- [x] Add mobile navigation (hamburger menu or slide-up drawer)
- [x] Increase tap targets for all interactive elements (min 44×44px)
- [x] Fix text overflow in admin/judge headers on narrow screens

### Priority 2 (Performance — Causes Lag)
- [x] Tame the noise overlay animation (reduce size, add will-change, or disable on mobile)
- [x] Reduce/disable ambient particles on mobile
- [x] Reduce star count on mobile
- [x] Disable orbital field decorations on small mobile
- [x] Reduce/remove backdrop-filter on mobile
- [x] Disable scanlines blend mode on mobile
- [x] Make jsPDF import dynamic in JudgeManager

### Priority 3 (Polish — Better Mobile Experience)
- [x] Reduce excessive vertical padding on venue section for mobile
- [x] Fix hero eyebrow pseudo-element overflow on narrow screens
- [x] Add mobile leaderboard view for judge scoring page
- [x] Fix audit log horizontal overflow on small screens
- [x] Add intermediate breakpoint (~480px) for very small devices
- [x] Enable Next.js image optimization
- [x] Stack CriteriaManager "add" form inputs on small screens
- [x] Stack add-participant form to single column on mobile
