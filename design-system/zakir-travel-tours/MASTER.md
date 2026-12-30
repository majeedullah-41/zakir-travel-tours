# Design System: Zakir Travel & Tours

**Source:** Synthesized from `ui-ux-pro-max` (`luxury travel hospitality concierge agency`, Motion `4/10`, Density `5/10`) and enforced across **6 mandatory UI principles**:

1. **Visual Hierarchy**
2. **8-Point Grid (`8px` base spatial unit)**
3. **Formal Modular Type Scale**
4. **Full-Bleed Hero + Adaptive Floating Glass Header**
5. **Layered Glass (3-Tier Dark & Light Optical Surfaces)**
6. **Ambient Light (Multi-Source Radial Atmospheric Fields)**

---

## 1. Visual Hierarchy (3-Tier Weight System)

| Layer | Purpose | Implementation |
|-------|---------|----------------|
| **Primary Focal** | Immediate orientation & conversion | `.type-display`, `.btn-primary-glow`, featured hero HQ card, featured flyer deals, CEO card |
| **Secondary Supporting** | Explanation & comparison | `.type-lead` (`max-w-[60ch]`), `.btn-glass-dark`, `.type-h2`, `.glass-light-1` cards |
| **Tertiary Metadata** | Grouping & micro-trust | `.type-eyebrow`, `.glass-dark-1` trust tiles, `.glass-pill` chips, `.type-caption` |

---

## 2. Strict 8-Point Grid

| Token | Value | Tailwind Equivalent | Usage |
|-------|-------|---------------------|-------|
| `--grid-half` | `4px` | `gap-1`, `py-1` | Micro icon/label coupling only |
| `--grid-1` | `8px` | `gap-2`, `p-2`, `mt-2` | Adjacent touch spacing & pill inner gaps |
| `--grid-2` | `16px` | `gap-4`, `p-4`, `mt-4` | Compact KPI tiles, form field spacing, mobile gutters |
| `--grid-3` | `24px` | `gap-6`, `p-6`, `mt-6` | Standard card padding (mobile) & grid gutters |
| `--grid-4` | `32px` | `gap-8`, `p-8`, `mt-8` | Standard card padding (desktop) & hero column gaps |
| `--grid-6` | `48px` | `min-h-[48px]`, `mb-12` | Primary CTA touch height & heading-to-grid rhythm |
| `--grid-8` | `64px` | `py-16` | Section vertical padding (mobile) |
| `--grid-10` | `80px` | `min-h-[80px]` | Floating glass header height |
| `--grid-12` | `96px` | `lg:py-24`, `scroll-mt-24` | Section vertical padding (desktop) & anchor clearance |
| `--grid-16` | `128px` | `pt-32` | Full-bleed hero top padding (clears floating header) |

- **Radii (8pt multiples):** `rounded-2xl` (`16px`), `rounded-3xl` (`24px`), `rounded-full` (pills).

---

## 3. Formal Modular Type Scale

| Class | Size | Font | Weight | Line Height | Tracking |
|-------|------|------|--------|-------------|----------|
| `.type-display` | `clamp(2.25rem, 4.6vw, 4rem)` | Plus Jakarta Sans | 800 | `1.08` | `-0.03em` |
| `.type-display-serif` | `clamp(1.875rem, 3.6vw, 3.25rem)` | Playfair Display Italic | 700 | `1.14` | `-0.015em` |
| `.type-h2` | `clamp(1.75rem, 3vw, 2.5rem)` | Plus Jakarta Sans | 800 | `1.15` | `-0.025em` |
| `.type-h3` | `clamp(1.25rem, 1.6vw, 1.5rem)` | Plus Jakarta Sans | 800 | `1.25` | `-0.015em` |
| `.type-h4` | `1.125rem` (`18px`) | Plus Jakarta Sans | 800 | `1.33` | `-0.01em` |
| `.type-lead` | `clamp(1rem, 1.15vw, 1.125rem)` | Plus Jakarta Sans | 400 | `1.65` | `0` |
| `.type-body` | `1rem` (`16px`) | Plus Jakarta Sans | 400 | `1.6` | `0` |
| `.type-body-sm` | `0.875rem` (`14px`) | Plus Jakarta Sans | 400 | `1.55` | `0` |
| `.type-eyebrow` | `0.75rem` (`12px`) | Plus Jakarta Sans | 800 | `1.33` | `0.12em` uppercase |
| `.type-caption` | `0.75rem` (`12px`) | Plus Jakarta Sans | 600 | `1.4` | `0` |
| `.type-kpi` | `clamp(1.5rem, 2.4vw, 2.25rem)` | Plus Jakarta Sans | 800 | `1.1` | `-0.025em` `tabular-nums` |

---

## 4. Full-Bleed Hero & Adaptive Floating Glass Header

- **Homepage:** `.hero-fullbleed` (`min-h-[92svh]`, edge-to-edge full-bleed photo at `opacity: 0.34` + directional `.hero-scrim`).
- **Interior Pages:** `.hero-fullbleed-sub` (`min-h-[68svh]`, edge-to-edge full-bleed photo + `.hero-scrim-center`).
- **Floating Header (`.glass-header`):** Fixed top bar (`80px`). Over dark full-bleed heroes it renders dark optical glass (`rgba(5,22,46,0.42)`, `blur(20px)`) with crisp white typography; past `scrollY > 32`, `js/ui-enhancements.js` toggles `.is-scrolled` for bright frosted white glass (`rgba(255,255,255,0.84)`, `blur(24px)`) with navy typography.

---

## 5. Multi-Depth Layered Glass System

| Layer | Class | Fill & Filter | Usage |
|-------|-------|---------------|-------|
| Dark 1 (Recessed) | `.glass-dark-1` | `rgba(255,255,255,0.06)` + `blur(12px)` | Hero trust tiles, footer branch cards |
| Dark 2 (Mid) | `.glass-dark-2` | `rgba(10,34,70,0.52)` + `blur(20px) saturate(165%)` | Hero eyebrow pill, Mission card, CEO card, Assessment form |
| Dark 3 (Floating) | `.glass-dark-3` | `rgba(5,22,46,0.78)` + `blur(28px) saturate(180%)` | Hero trust medallion, floating price shield |
| Light 1 (Frosted) | `.glass-light-1` | `rgba(255,255,255,0.76)` + `blur(16px) saturate(160%)` | Stats, service cards, branch cards, team cards, visa/permit cards |
| Light 2 (Elevated) | `.glass-light-2` | `rgba(255,255,255,0.88)` + `blur(24px) saturate(180%)` | Hero HQ showcase, Estimator, Contact form, Modals, 404 focal card |
| Glass-on-Glass | `.glass-pill` | `rgba(255,255,255,0.62)` + `blur(10px)` | Nested highlight chips inside glass cards |

---

## 6. Ambient Light System

- **Dark Stage (`.ambient-dark-stage`, `.executive-mesh-bg--eu`):** Deep `#05162E` base illuminated by radial cyan-teal, warm gold (or EU crimson), and sapphire blooms plus large blurred `.ambient-orb-teal`, `.ambient-orb-gold`, and `.ambient-orb-sapphire` sources.
- **Light Stage (`.ambient-light-stage`, `.ambient-light-stage--warm`, `.admin-surface`):** Delicate teal/sky/gold radial washes behind light sections so frosted glass surfaces refract natural atmospheric color without reducing contrast below WCAG AA.
- **Interactive Specular Spotlight:** `.card-hover-lift` projects a subtle pointer-following radial light (`--mouse-x`, `--mouse-y`) across glass surfaces on hover.
- **Reduced Motion:** All drifting orbs, Ken Burns zooms, shimmers, and scroll reveals are disabled under `@media (prefers-reduced-motion: reduce)`.
