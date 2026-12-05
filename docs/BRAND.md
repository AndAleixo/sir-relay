# Sir — Brand & Visual Identity

**SRelay** visual and voice guidelines (product of **Sir**).  
**Palette:** cream paper, white cards, black, yellow (gold/amber), warm gray.

**Companion docs:** [UIUX.md](./UIUX.md) (UI usage) · [REQUIREMENTS.md](./REQUIREMENTS.md) (P1-UI-01) · [README.md](../README.md)

---

## 1. Brand architecture

| Level | Name | Role |
|-------|------|------|
| **Brand** | **Sir** | Parent / company |
| **Product** | **SRelay** | Public product name — web task tool + optional Telegram / IDE / MCP |
| **Wordmark** | **SRelay** | UI logo (landing, login, sidebar open) |
| **Mark** | **SR** | Compact logo, favicon, Telegram avatar |
| **Domain / tech** | `sirrelay.com` · `sir-relay` · `@SirRelayBot` | Hosting, packages, bot username (not the spoken product name) |

**Mission:** Organize solo and team activities — with Ask AI on the web and MCP agents in the editor when help helps.  
**Tagline (optional):** *Organize what’s left. Get it done.*

**Marketing voice:** Calm and direct — solo or with a team. Avoid “small teams only” and KPI/“10× productivity” language. Landing and product UI share the same palette ([UIUX.md §2.0](./UIUX.md#20-marketing-landing)).

---

## 2. Color system

**Principle:** cream paper + white cards, black text, warm structure, **yellow only as accent** (5–10% of UI). Paper `#F7F4E9` matches the share banner / OG.

### 2.1 Core tokens

| Token | Hex | Use |
|-------|-----|-----|
| `--brand-accent` | `#EAB308` | Primary buttons, links, active nav, In progress status; **R** in the mark |
| `--brand-accent-hover` | `#CA8A04` | Button / link hover |
| `--brand-accent-soft` | `#FEF9C3` | Subtle highlight backgrounds |
| `--text-primary` | `#0A0A0A` | Headings, body |
| `--text-muted` | `#5C574A` | Labels, secondary text (warm, on cream) |
| `--surface-bg` | `#F7F4E9` | App / page background (paper) |
| `--surface-card` | `#FFFFFF` | Cards, inputs, modals, Kanban columns |
| `--border` | `#E7E1CF` | Dividers, borders on cream |
| `--gray-strong` | `#525252` | Emphasis without black |

### 2.2 Status (Kanban & badges)

| Status | Color | Hex / token |
|--------|-------|-------------|
| To do | Gray | `#A3A3A3` · `--status-todo` |
| In progress (`doing`) | **Brand yellow** | `#EAB308` · `--status-progress` |
| Done | Dark gray | `#404040` · `--status-done` |
| Error / overdue / hard difficulty text | Red | `#DC2626` · `--severity` |

**Overdue due dates** and **hard** difficulty use the **same** red (`--severity`). Soft fill for hard handle: `--severity-soft` `#FEE2E2`.

### 2.2.1 Task difficulty (board ⠿ handle)

Optional field; tint only the drag handle (not the whole card).

| Difficulty | Background | Text | Tokens |
|------------|------------|------|--------|
| Easy | `#D1FAE5` | `#065F46` | `--difficulty-easy-bg` / `--difficulty-easy-fg` |
| Medium | `#FEF3C7` | `#78350F` | `--difficulty-medium-bg` / `--difficulty-medium-fg` |
| Hard | `#FEE2E2` (`--severity-soft`) | `#DC2626` (`--severity`) | `--difficulty-hard-bg` / `--difficulty-hard-fg` |
| Unset | none | muted gray | default handle |

Do not invent ad-hoc Tailwind greens/roses in task UI — use these tokens from [`brand/brand.css`](../brand/brand.css).

**UI variants:** Button / Banner use `variant="severity"` for this red. Settings “danger zone” copy stays as product language only.

### 2.3 Tip (hover / focus)

Use the Sir **Tip** for icon-only controls, collapsed nav labels, and shortcut hints — not the browser `title=` tooltip.

- Surface: `--surface-card`, border `--border`, light shadow, `text-xs`
- Optional `kbd` chip on `--surface-bg` for shortcuts
- Parent: `group relative`; tip fades in on hover / focus-visible / focus-within
- Component: `src/components/ui/tip` (same look as SLearn `Tip`)

### 2.4 Contrast rules

- **Yellow buttons:** background `#EAB308` + text `#0A0A0A` (never yellow text on white).
- **Yellow as text:** only on dark backgrounds (black / dark gray).
- Avoid large solid yellow areas — use for CTAs, badges, mark.

### 2.5 Color test sheet

Visual reference: [`brand/palette.svg`](./palette.svg)  
CSS variables: [`brand/brand.css`](./brand.css)

---

## 3. Logo & icon

Three related assets — **do not mix icon and logo roles.**

Wordmark is **SRelay** (Sir → **S**, product **Relay**). Collapse by dropping **elay** → **SR**. User-facing chrome, prose, FAQ, and legal say **SRelay**. **Sir** appears as the company (e.g. footer `© Sir · SRelay`).

### 3.1 The three assets

| Asset | File | Background | Content |
|-------|------|------------|---------|
| **Icon** | [`icon.svg`](./icon.svg) | **White** square `#FFFFFF` (+ light border) | **SR** + progress track |
| **Logo compact** | [`logo-compact.svg`](./logo-compact.svg) | **Transparent** | **SR** + progress track |
| **Logo extended** | [`logo.svg`](./logo.svg) | **Transparent** | **SRelay** + extended track |

**Icon** = app mark (favicon, Telegram avatar, PWA). Two letters so it survives 16–32px.  
**Logo** = wordmark for UI headers — same *shape* as the icon (text above, track below) on transparent.

```
Icon (white):           Logo compact (transparent):    Logo extended (transparent):

┌──────────┐            SR                             SRelay
│   SR     │            ——●——                          ——●——
│  ——●——   │
└──────────┘
```

### 3.2 Visual rules

- Logo layout **mirrors** icon interior: text centered, 3-node track below.
- Same typography: `S` `#0A0A0A` + `R` `#CA8A04` + `elay` `#0A0A0A` on the extended mark.
- Extended track is **wider** than compact; node spacing scales with name length.
- Icon and logo are **not combined** in one file — header may show logo only, or logo + icon side by side if needed.

### 3.3 SRelay → SR

The app **swaps two SVG files** (sidebar collapse, mobile header). Do not animate icon ↔ logo.

| State | File / content |
|-------|----------------|
| **Extended** | `logo.svg` — SRelay + track |
| **Compact** | `logo-compact.svg` — SR + track |

Duration of the cross-fade in chrome: ~300ms. **Icon (`icon.svg`) stays SR.**

```
Extended:   SRelay            Compact:   SR
            ——●——                         ——●——
```

### 3.4 Files

| File | Use |
|------|-----|
| [`brand/icon.svg`](./icon.svg) | **Only** **SR** mark (white ground) — favicon, PWA, Telegram avatar source |
| [`brand/logo-compact.svg`](./logo-compact.svg) | Header collapsed / mobile → synced to `public/brand/` |
| [`brand/logo.svg`](./logo.svg) | Login, landing, header expanded → synced to `public/brand/` |
| [`brand/brand.css`](./brand.css) | Design tokens (imported by `globals.css`) |
| [`public/favicon.svg`](../public/favicon.svg) · [`public/brand/icon.svg`](../public/brand/icon.svg) | Served mark (from `brand:sync`) |
| [`public/brand/logo.svg`](../public/brand/logo.svg) · [`logo-compact.svg`](../public/brand/logo-compact.svg) | Served logos (do not edit — run `npm run brand:sync`) |
| [`public/brand/demo.webm`](../public/brand/demo.webm) | Landing demo video only |

There is **no** separate `bot-avatar.svg` — same mark as `icon.svg` (was a scaled duplicate).

### 3.5 Usage

```
Favicon / PWA / Telegram mark:     brand/icon.svg → /brand/icon.svg · /favicon.svg

Header expanded / login / landing: brand/logo.svg → /brand/logo.svg

Header collapsed / mobile:         brand/logo-compact.svg → /brand/logo-compact.svg
```

### 3.6 Clear space & size

**Clear space:** padding ≥ height of one track node around the logo.  
**Minimum logo width:** compact 56px, extended 96px.  
**Icon minimum:** 24px.  
**Do not:** add yellow background to logos; do not stretch or rotate.

### 3.7 Sync served copies

```bash
# After editing brand/*.svg logos or icon:
npm run brand:sync
```

Telegram BotFather wants a raster: export `brand/icon.svg` to PNG in Inkscape/Figma (do not ImageMagick-rasterize `<text>` — letters break).

---

## 4. Typography

| Use | Font | Fallback |
|-----|------|----------|
| UI & wordmark | **Inter** | system-ui, sans-serif |
| Monospace | **JetBrains Mono** | monospace |

| Element | Style |
|---------|--------|
| **SR** (icon + compact) | `S` black + `R` amber |
| **SRelay** (extended logo) | `S` + `R` amber + `elay` black |

SVG logos embed `Inter` with system-ui fallback until web fonts load in app.

---

## 5. Brand personality

| Trait | Expression |
|-------|------------|
| **Clear** | Short copy; no jargon |
| **Reliable** | Calm gray/white UI; yellow only draws attention |
| **Human** | Polite bot copy |
| **Light** | Small-team tool |

**Avoid:** medieval imagery, neon yellow everywhere, corporate blue default look.

---

## 6. UI patterns

| Property | Value |
|----------|--------|
| Card radius | `8px` |
| Button radius | `6px` |
| Primary button | bg `#EAB308`, text `#0A0A0A`, hover `#CA8A04` |
| Page layout | `#F7F4E9` paper, white cards, warm borders |
| Kanban | White columns on gray bg; yellow accent on In progress column header |

### Env overrides (optional)

```
BRAND_ACCENT=#EAB308
BRAND_LOGO_URL=           # optional CDN override
```

---

## 7. Telegram bot

| Field | Value |
|-------|-------|
| Display name | SRelay |
| Username | `@SirRelayBot` (finalize at BotFather) |
| Avatar | `brand/icon.svg` → export 512×512 PNG (Inkscape/Figma) |
| Description | Task relay for your team. Reply to update your work. |

---

## 8. Assets

```
brand/                 ← edit here (canonical; committed)
  icon.svg · logo.svg · logo-compact.svg · brand.css · palette.svg

public/brand/demo.webm ← committed (not generated)

public/brand/{icon,logo,logo-compact}.svg · public/favicon.svg
                       ← gitignored; created by brand:sync (dev / prebuild)
```

Import `brand/brand.css` via `globals.css`. One mark only (`icon.svg`, white ground). `check:brand` / `check:pwa` fail on drift or leftover `public/icons` / `bot-avatar`.
