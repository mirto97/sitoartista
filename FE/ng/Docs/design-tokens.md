# Design tokens (0.2-T8)

Replaces the provisional neutral palette from 0.1-T4 now that the first two style-board frames are
approved. Sampled in code from `assets/approved/A-0.1-01-esterno.png` and `A-0.1-01-ingresso.png` with
`scripts/sample-palette.mjs` (dev-only; rerun it, and update this file, if a frame or a final value needs
to change). Each hue is kept exactly as sampled; lightness was adjusted only where a required contrast
ratio needed it.

## Roles

| Role | Sampled | Final | Frame / region | Contrast |
| --- | --- | --- | --- | --- |
| `paper` | `#f4f0ed` | `#f4f0ed` | Ingresso — bright wall of the right-hand room | background (see below) |
| `surface` | `#e4c0ae` | `#e4c0ae` | Esterno — sunlit facade, right of the dormer | background (see below) |
| `ink` | `#5b3226` | `#522d22` | Ingresso — ceiling beam | darkened: 7:1 on `surface` was the binding constraint |
| `wood` | `#5b393e` | `#5b393e` | Esterno — window shutter slat | no ratio required; 8.83:1 on `paper` |
| `terracotta` | `#ab7056` | `#ab7056` | Ingresso — floor tiles | no ratio required |
| `accent` | `#ac524e` | `#ab514e` | Esterno — gate post | darkened slightly for a safety margin |
| `leaf` | `#505030` | `#505030` | Esterno — distant olive trees (dominant-colour histogram, hue≈60°) | no ratio required; reserved for later use |
| `sky` | `#7090d0` | `#7090d0` | Esterno — hill band (dominant-colour histogram, hue≈220°) | no ratio required; reserved for later use |

`paper` and `surface` were sampled directly as regional averages (flat painted areas); `leaf` and `sky`
come from too thin/sparse a region in either frame for a clean average, so they're the best-matching
swatch from a quantized dominant-colour histogram of the whole Esterno frame instead (see the script).

## Contrast ratios (WCAG relative luminance)

| Pair | Ratio | Requirement | Pass |
| --- | --- | --- | --- |
| `ink` on `paper` | 10.55:1 | ≥ 7:1 | ✅ |
| `ink` on `surface` | 7.08:1 | ≥ 7:1 | ✅ |
| `accent` on `paper` (link text) | 4.61:1 | ≥ 4.5:1 | ✅ |
| `accent` on `paper` (focus ring) | 4.61:1 | ≥ 3:1 | ✅ |
| `accent` on `surface` (focus ring) | 3.10:1 | ≥ 3:1 | ✅ |

The focus ring reuses `accent` (`--color-focus: var(--color-accent)`) rather than a separate hue, since it
already clears both backgrounds at the required 3:1 and a ninth sampled colour wasn't needed.

`--color-text-muted` and `--color-border` are derived with CSS `color-mix()` from `ink`/`wood` rather than
sampled directly, since they're UI utilities, not frame colours:
- `--color-text-muted: color-mix(in srgb, var(--color-ink) 75%, var(--color-paper))` → `#7b5e55`,
  4.5:1+ on `paper` (checked with axe-core: 0 contrast violations on `/home`, both site modes).
- `--color-border: color-mix(in srgb, var(--color-wood) 30%, var(--color-paper))` — a hairline border tint,
  no text-contrast requirement.

## Fonts (unchanged from 0.1-T4)

Self-hosted via `@fontsource`: **Fraunces** (serif, headings — now coloured with `wood`) and **Work Sans**
(sans, body text). Spacing scale (`--space-1` … `--space-6`) is also unchanged.

## Components using these tokens only

Header, nav, footer, "In arrivo" pages, 404 and "Lavori in corso" all read colour exclusively through the
`--color-*` custom properties in `src/styles/tokens.css` — confirmed with `grep -rn "#[0-9a-fA-F]\{3,6\}"
src/` returning matches only inside `tokens.css` itself.
