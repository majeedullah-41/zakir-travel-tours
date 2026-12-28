# Design System: Zakir Travel & Tours

**Source:** Synthesized from `ui-ux-pro-max` searches (`luxury travel hospitality concierge agency` + `travel tourism agency booking hospitality`, Motion: `4/10 Standard`, Density: `5/10 Standard`) and Zakir Travel & Tours' existing brand identity.

---

## 1. Visual Direction & Pattern

- **Pattern:** Trust-First Hero + Service/Package Showcase + Social Proof + Direct WhatsApp Conversion
- **Aesthetic:** Executive Maritime & Hospitality Glass (deep navy architectural hero, crisp frosted white cards, subtle teal/gold accents, high-contrast scannable data strips)
- **Avoid (Anti-Patterns):**
  - Low-contrast muted text (`#94A3B8` / `text-slate-400`) on white/light surfaces
  - Illegible micro-text below `10px–11px`
  - Uncontrolled infinite animations ignoring `prefers-reduced-motion`
  - Stripping `:focus-visible` outlines without high-contrast replacements
  - Complex multi-step booking friction (keep WhatsApp & modal inquiry paths direct and accessible)
  - Duplicate element IDs across headers/footers on the same page

---

## 2. Color Palette & WCAG AA Contrast Matrix

| Token / Role | Hex | Tailwind Class | Usage | Contrast Check |
|--------------|-----|----------------|-------|----------------|
| Primary Dark Canvas | `#05162E` | `bg-navy-dark` | Hero mesh base, footer, modal scrim base | White `#FFF` is **17.9:1** |
| Primary Brand | `#0B2D5B` | `navy` | Headings, primary buttons, active icons | **14.3:1** on `#FFF` |
| Primary Hover | `#16437E` | `navy-light` | Button/card interactive hover states | **10.0:1** on `#FFF` |
| Accent Teal (UI) | `#0D8A9E` | `teal` | Borders, icons, large badges, gradients, focus rings (light) | **4.0:1** on `#FFF` (large UI/icons only) |
| **Accessible Teal (Text)** | `#096979` | `text-teal-dark` | **Small eyebrow labels, links, price accents on light backgrounds** | **6.1:1** on `#FFF` (WCAG AA Pass) |
| Teal Light (Dark BG) | `#15B2CB` | `text-teal-light` | Accent text & icons on `#05162E` / `#0B2D5B` | **> 8.0:1** on `#05162E` |
| Teal Tint Surface | `#E6F6F8` | `bg-teal-accent` | Pill/badge soft background on light surfaces | Pair with `#096979` or `#0B2D5B` text |
| Heritage Gold (Dark BG) | `#D4AF37` / `#FDE68A` | `gold` / `text-amber-300` | Stars, HQ crown badges, hero italic accent | **> 9.0:1** on `#05162E` |
| **Accessible Gold (Text)** | `#A16207` | `text-gold-dark` / `text-amber-700` | **Small gold/amber labels on white/light surfaces** | **4.9:1** on `#FFF` (WCAG AA Pass) |
| Page Canvas | `#F8FAFC` | `bg-slate-50` | Default body background | — |
| Card Surface | `#FFFFFF` | `bg-white` | Cards, forms, modals, nav dock | — |
| Muted Surface | `#F1F5FA` | — | Nav pill capsule, chips, subtle panels | — |
| Border | `#CBD5E1` / `#E2E8F0` | `border-slate-200` / `300` | Dividers, card edges, form controls | Clear separation |
| Body Text (Light) | `#1E293B` | `text-slate-800` | Primary body copy | **14.6:1** on `#FFF` |
| Secondary Text (Light) | `#475569` | `text-slate-600` | Descriptions, metadata, captions, form hints | **7.0:1** on `#FFF` (replaces `slate-400`) |
| Muted Text (Dark BG) | `#CBD5E1` | `text-slate-300` | Footer body & hero descriptions on dark navy | **11.4:1** on `#05162E` |
| Destructive | `#DC2626` | `text-red-600` | Errors / destructive actions | **4.8:1** on `#FFF` |
| Focus Ring (Light) | `#0D8A9E` | `focus-visible:ring-teal` | 2px solid outline, 2px offset | Visible keyboard focus |
| Focus Ring (Dark) | `#38BDF8` | — | 2px solid outline on dark sections/footers | Visible keyboard focus |

---

## 3. Typography Pairing & Scale

- **Display & UI Sans:** `Plus Jakarta Sans` (400, 500, 600, 700, 800), fallback `Inter, sans-serif`
- **Editorial Accent Serif:** `Playfair Display` (600, 700, 800 italic) — hero secondary tagline
- **Flyer Script Accent:** `Kaushan Script` (400) — featured Umrah & Work Permit showcase headers
- **Optical & Formatting Rules:**
  - `h1, h2, h3 { text-wrap: balance; }` — prevents awkward orphan words
  - `p { text-wrap: pretty; }` — cleaner line rags
  - Prices, dates, stats, counters use `.tabular-nums` (`font-variant-numeric: tabular-nums`)
  - Minimum readable UI text size: `10px–11px` for compact badges/taglines, `12px+` for descriptions/labels, `14px–16px` for body text

| Level | Size | Weight | Line Height |
|-------|------|--------|-------------|
| Hero `h1` | `clamp(2rem, 4vw, 3.75rem)` | 800–900 | 1.12–1.15 |
| Section `h2` | `1.875rem – 2.75rem` | 800–900 | 1.15 |
| Card `h3` | `1.125rem – 1.5rem` | 800 | 1.25 |
| Body | `0.875rem – 1rem` | 400–500 | 1.6 |
| Label / Eyebrow | `0.6875rem – 0.75rem` | 700–800 | 1.2 |

---

## 4. 8px Spacing Scale & Layout Rhythm

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | `4px` | Micro icon/badge gaps |
| `--space-2` | `8px` | Minimum gap between adjacent touch targets |
| `--space-3` | `12px` | Compact stack gaps, pill padding |
| `--space-4` | `16px` | Base component padding, form field spacing |
| `--space-6` | `24px` | Card padding (mobile), grid gutters |
| `--space-8` | `32px` | Card padding (desktop), column gaps |
| `--space-12` | `48px` | Subsection spacing |
| `--space-16` | `64px` | Section vertical padding (mobile `py-16`) |
| `--space-24` | `96px` | Section vertical padding (desktop `lg:py-24`) |

- **Sticky Header Clearance:** Every anchor-targeted `<section>` uses `scroll-mt-24`.
- **Container Max Width:** `max-w-[1380px]` for unified header bar; `max-w-7xl` for page sections.

---

## 5. UX, Accessibility & Responsiveness Checklist

- [x] **Shared CSS Tokens & Stylesheet:** `./css/design-system.css` linked across all pages
- [x] **Shared UX Behavior Script:** `./js/ui-enhancements.js` handles accessible mobile menu, scroll progress, back-to-top, reduced-motion-safe reveals, delegated card spotlight, modal focus/Escape/backdrop close, marquee pause toggle, and WhatsApp toast feedback
- [x] **Skip Link & Landmark Structure:** `.skip-link` to `#main-content`, `<main id="main-content">`, unique `<header>` & `<footer>` IDs per page
- [x] **Active Navigation Semantics:** `aria-label="Primary navigation"` on `<nav>`, `aria-current="page"` on active desktop and mobile links
- [x] **Keyboard Focus Visibility:** Global `:focus-visible` indicator (`2px solid`, `2px offset`) on light and dark surfaces; never bare `outline-none`
- [x] **Reduced Motion:** Comprehensive `@media (prefers-reduced-motion: reduce)` disables all infinite/decorative motion and renders scroll reveals immediately
- [x] **Form Accessibility:** Explicit `<label for="...">` tied to every input/select/textarea ID; clear visible focus rings
- [x] **Dialog Accessibility:** `role="dialog" aria-modal="true" aria-labelledby="..."` on modals, Escape & backdrop close, body scroll lock, focus return on close, accessible close button (`aria-label`, `>= 40px`)
- [x] **Pauseable Auto-Motion:** Airline marquee pauses on hover, `:focus-within`, and explicit `#marqueeToggleBtn` Pause/Play button (`aria-pressed`)
- [x] **Decorative Icon Semantics:** Font Awesome icons beside text marked `aria-hidden="true"`
- [x] **Touch Targets & Mobile Ergonomics:** Mobile menu button `>= 44x44px`; footer padded (`pb-20 sm:pb-12`) to clear floating WhatsApp button; `admin.html` allows pinch-to-zoom (no `user-scalable=no`)
- [x] **Responsive Breakpoints Verified:** `375px`, `768px`, `1024px`, `1440px`
- [x] **WhatsApp Handoff Feedback:** Non-blocking accessible confirmation toast (`role="status" aria-live="polite"`) when opening WhatsApp from forms/calculator
