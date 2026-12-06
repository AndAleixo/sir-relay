# SRelay — Brand (product delta)

Parent brand (palette, contrast, Tip, personality, typography): **[sir-hq/docs/BRAND.md](../../sir-hq/docs/BRAND.md)**.

This file only records what is **SRelay-specific**.  
**Companions:** [UIUX.md](./UIUX.md) · [REQUIREMENTS.md](./REQUIREMENTS.md) (P1-UI-01) · [README.md](../README.md)

---

## 1. Names

| Level | Name | Role |
|-------|------|------|
| **Product** | **SRelay** | Web tasks + optional Telegram / IDE / MCP |
| **Wordmark** | **SRelay** | Landing, login, sidebar open |
| **Mark** | **SR** | Compact logo, favicon, Telegram avatar |
| **Domain / tech** | `sirrelay.com` · `sir-relay` · `@SirRelayBot` | Not the spoken product name |

**Mission:** Organize solo and team activities — with Ask AI on the web and MCP agents in the editor when help helps.  
**Tagline (optional):** *Organize what’s left. Get it done.*

Landing and product UI share the Sir palette ([UIUX.md §2.0](./UIUX.md#20-marketing-landing)).

---

## 2. Product tokens (beyond parent)

Local runtime: [`brand/brand.css`](../brand/brand.css) (core tokens match sir-hq).

### Status (Kanban & badges)

| Status | Color | Hex / token |
|--------|-------|-------------|
| To do | Gray | `#A3A3A3` · `--status-todo` |
| In progress (`doing`) | Brand yellow | `#EAB308` · `--status-progress` |
| Done | Dark gray | `#404040` · `--status-done` |
| Error / overdue / hard | Severity red | `#DC2626` · `--severity` |

Overdue due dates and **hard** difficulty use the same `--severity`. Soft fill: `--severity-soft`.

### Task difficulty (board ⠿ handle)

Optional field; tint only the drag handle (not the whole card).

| Difficulty | Background | Text | Tokens |
|------------|------------|------|--------|
| Easy | `#D1FAE5` | `#065F46` | `--difficulty-easy-*` |
| Medium | `#FEF3C7` | `#78350F` | `--difficulty-medium-*` |
| Hard | `--severity-soft` | `--severity` | `--difficulty-hard-*` |
| Unset | none | muted | default handle |

Button / Banner: `variant="severity"`. Settings “danger zone” is product language only.

---

## 3. Logo & icon

Three assets — **do not mix icon and logo roles.** Collapse **SRelay** → **SR** by dropping **elay**.

| Asset | File | Background | Content |
|-------|------|------------|---------|
| **Icon** | [`brand/icon.svg`](../brand/icon.svg) | White `#FFFFFF` | **SR** + track |
| **Logo compact** | [`brand/logo-compact.svg`](../brand/logo-compact.svg) | Transparent | **SR** + track |
| **Logo extended** | [`brand/logo.svg`](../brand/logo.svg) | Transparent | **SRelay** + track |

`S` black · `R` amber · `elay` black. Extended track wider than compact.  
App swaps two SVGs on sidebar collapse (~300ms). Do not animate icon ↔ logo.  
**Clear space:** ≥ one track-node height. **Min width:** compact 56px, extended 96px. **Icon min:** 24px.  
Do not add yellow backgrounds; do not stretch or rotate.

```bash
# After editing brand/*.svg:
npm run brand:sync
```

Telegram BotFather: export `brand/icon.svg` → PNG in Inkscape/Figma (do not ImageMagick-rasterize `<text>`).

| Served | Source |
|--------|--------|
| `/brand/icon.svg`, `/favicon.svg` | `brand/icon.svg` |
| `/brand/logo.svg` | `brand/logo.svg` |
| `/brand/logo-compact.svg` | `brand/logo-compact.svg` |

`public/brand/{icon,logo,logo-compact}.svg` and `public/favicon.svg` are produced by `brand:sync` (do not hand-edit). `check:brand` / `check:pwa` fail on drift.

---

## 4. Tip

Same Sir Tip pattern as parent. Component: `src/components/ui/tip`.

---

## 5. UI patterns (product)

| Property | Value |
|----------|--------|
| Primary button | Sir yellow + black text (parent) |
| Page layout | Paper bg, white cards, warm borders |
| Kanban | White columns; yellow on In progress header |

Optional env: `BRAND_ACCENT`, `BRAND_LOGO_URL`.

---

## 6. Telegram bot

| Field | Value |
|-------|-------|
| Display name | SRelay |
| Username | `@SirRelayBot` (finalize at BotFather) |
| Avatar | `brand/icon.svg` → 512×512 PNG |
| Description | Task relay for your team. Reply to update your work. |

---

## 7. Assets layout

```
brand/                 ← edit here (canonical)
  icon.svg · logo.svg · logo-compact.svg · brand.css · palette.svg

public/brand/demo.webm ← committed (landing demo)

public/brand/*.svg · public/favicon.svg
                       ← from brand:sync
```
