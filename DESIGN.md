# KerjaNyata — Design notes (prototype, `web/`)

Mode: **Operate** (app screens people work in), with a Persuade-leaning landing page. Refinement of the incumbent look, not a redesign.

## Visual world (incumbent, preserved)
- **Type:** Plus Jakarta Sans (next/font). Headings extrabold, tight tracking; body 14–16px. Money uses `tabular` (tabular numerals).
- **Palette** (`src/app/globals.css` `:root`, exposed as Tailwind colors):
  cream `#f8f4ec` (page) · paper `#fffdf8` (cards) · ink `#1d2621` · muted `#5f6b64` · line `#e6dfd2` ·
  green `#1f6b4f` (primary, verified) · green-soft `#e3efe8` · marigold `#e9a23b` / marigold-soft `#fbecd2` (owner, revision, notes) · red `#b4432f` / red-soft.
- Status colours live in `StatusBadge` (`components/ui.tsx`).
- **Surfaces:** `.card` = paper + 1px line + 16px radius. Elevation only for the persona panel and proof card: offset soft shadow (`0 12–18px 32–40px -16–24px rgba(29,38,33,.18–.35)`). No glass, no gradients.
- **Browser surfaces:** `::selection` marigold-soft; `:focus-visible` 2px green outline, 2px offset.
- **Icons:** authored SVG, 1.8–2.2 stroke, round caps. `TemplateIcon` (T1–T5) and `ArrowIcon` in `components/ui.tsx`. No emoji as icons.

## Responsive layout (29 Nov 2026)
Breakpoints: Tailwind defaults, `md` 768 = navigation switch, `lg` 1024 = two-column layouts.

| Surface | < md (phone) | md–lg (tablet) | ≥ lg (desktop) |
|---|---|---|---|
| App shell | Sticky header (back + title) + bottom nav | Header with logo + inline nav tabs; no bottom nav | Same, content `max-w-6xl`, `px-8` |
| Landing `/` | Single column | Steps in 2 columns | Hero + steps left, persona panel right |
| Task lists | 1 column | 2-column grid | 2 → 3 columns (`xl`) |
| New task: form | Single column | Single column | Form left, **live brief preview** right (sticky) |
| Task detail (owner/student) | Stacked, brief last | Stacked | Actions left, brief right (sticky, 420px) |
| Proof card `/p/[slug]` | Stacked | Image left, details right | Same, `max-w-4xl` |

Page title on desktop renders in the content area ("Kembali / Title"); on phones it stays in the header.

## Open items
- Kick off `kd animate` only if the video demo needs motion; the UI currently uses hover/press transitions only (reduced-motion respected for `.btn`).
- PRODUCT.md does not exist yet (`/impeccable init` can capture it).
