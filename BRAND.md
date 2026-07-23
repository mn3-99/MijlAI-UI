# MijlAI UI — Brand Guide

> MijlAI UI is a product of Mhmod Nemr Alijla.
> Website: https://mhmodijla.com
> License: Proprietary — all rights reserved.

Provenance fingerprint: `mna-7f3a9c2e8b1d4f6a` (see §7).

## 1. Identity

- **Name:** MijlAI UI
- **Descriptor:** Visual AI Agent Workflow Builder
- **Tagline:** *Build AI agent workflows you can actually see.*
- **Author:** Mhmod Nemr Alijla <contact@mhmodijla.com> — https://mhmodijla.com
- **Trademark:** "MijlAI" and the MijlAI logo are trademarks of Mhmod Nemr Alijla.

## 2. Logo — “The Ember Hex”

- **Path:** `apps/web/public/brand/logo.svg` (symbol-only mark).
- **Concept:** a hexagonal ingot — the forged artifact — enclosing a rising
  three-node circuit, the agent graph. The ember gradient is the heat of the
  forge.
- **Construction:** 64×64 grid; hexagon stroke 4px; nodes r 4.5–5px; gradient
  `#FBBF24 → #F97316 → #EA580C` at 45°.
- **Wordmark:** set in Inter semibold, tracking −0.01em, text reads exactly
  “MijlAI UI”. The symbol mark never carries text.
- **Clearspace:** ¼ of the mark’s height on all sides.
- **Minimum size:** 16px digital, 6mm print.
- **Monochrome contexts:** render solid in `brand-500` or `zinc-100`.
- **Don’ts:** no rotation, no off-palette recolor, no shadows/bevels, no
  placement on low-contrast imagery, never alter the “MijlAI UI” casing.

## 3. Color

Ember is the accent; zinc is the canvas. Target ratio 60/30/10
(neutral/muted/ember). Ember signals *action* (primary CTA, run states) and
*signal* (accents, highlights) — never bulk decoration.

| Token        | Hex       | Role                          |
| ------------ | --------- | ----------------------------- |
| `brand-400`  | `#FB923C` | Accent on dark (≥4.5:1 on 950)|
| `brand-500`  | `#F97316` | Primary action (`--primary`)  |
| `brand-600`  | `#EA580C` | Primary hover                 |
| `zinc-950`   | `#09090B` | Dark background (default)     |
| `zinc-100`   | `#F4F4F5` | Dark-mode foreground          |

Semantic HSL tokens (`--background`, `--foreground`, `--primary`, `--muted`,
`--accent`, `--destructive`, `--border`, `--input`, `--ring`) live in
`apps/web/app/globals.css` and are consumed via Tailwind `@theme inline` —
shadcn/ui components in Phase 2+ read the same variables.

## 4. Typography

- **Sans:** Inter (`--font-inter`) — UI, prose, wordmark.
- **Mono:** JetBrains Mono (`--font-jetbrains-mono`) — code, logs, graphs.

## 5. Voice

Direct, precise, engineer-to-engineer. Show, don’t hype. No exclamation marks
in product copy.

## 6. Naming in code

- Package scope: `@mijlai/*` (npm workspace names).
- Identifiers and env keys: `mijlai` / `MIJLAI_`.
- Display copy: always exactly “MijlAI UI”.

## 7. Provenance fingerprint

`mna-7f3a9c2e8b1d4f6a` is embedded in: source-file headers
(`scripts/apply-headers.ts`), a CSS custom property + comments in
`globals.css`, `<meta name="af-fingerprint">`, the `X-Powered-By` response
header, the `x-fingerprint` field of every `package.json`, generated
`build.json`, the README/BRAND footers, and the SVG comment in the logo.

## 8. Assets

| Asset | Path |
| ----- | ---- |
| Primary mark | `apps/web/public/brand/logo.svg` |
| Build manifest (generated, gitignored) | `apps/web/public/build.json` |

---

© 2026 Mhmod Nemr Alijla · Proprietary — All Rights Reserved · mhmodijla.com

<!-- fp: mna-7f3a9c2e8b1d4f6a -->
