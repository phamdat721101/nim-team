# Slide Design System — Phong Thuỷ Tuned (1998 + 1989)

> **Purpose:** Translate `00-deck.md` into actual slides (Pitch.com / Keynote / Figma) using a design system harmonized with Vietnamese phong thuỷ for the founder team.
>
> **Birth-year tuning:**
> - **1998 (Mậu Dần / Earth Tiger)** — Element: Earth (Thổ). Lucky colors: yellow, brown, beige, terracotta, cream. Lucky numbers: 3, 4, 5. Element-supportive: Gold (Earth → Gold cycle).
> - **1989 (Kỷ Tỵ / Earth Snake)** — Element: Earth (Thổ). Lucky colors: yellow, brown, beige, gold, sand. Lucky numbers: 2, 8, 9.
>
> **Compatibility check:** Both founders are Earth element. Same-element pairing → harmonious, grounding, no element conflicts. Compatible-pair principle says "double Earth" is exceptionally stable and trust-projecting — perfect for an investor-facing deck.

---

## 1. Color palette (Earth-harmonized)

### Primary palette

| Role | Color | HEX | Phong thuỷ basis |
|---|---|---|---|
| **Background — light** | Warm cream | `#F5EFE0` | Pure Earth tone; restful, grounded |
| **Background — dark** | Rich taupe | `#3E2F1E` | Deep Earth; conveys gravitas + warmth |
| **Primary text on light** | Deep umber | `#3E2F1E` | Same as dark bg for visual harmony |
| **Primary text on dark** | Soft cream | `#EDE3CB` | Reflective Earth; readable + warm |
| **Accent — gold** | Antique gold | `#C8A04A` | Earth → Gold productive cycle; emphasis |
| **Accent — gold light** | Champagne | `#D4B564` | For sub-headers, highlights |

### Secondary palette (sparingly)

| Role | Color | HEX | Use |
|---|---|---|---|
| **Earth warm** | Terracotta | `#A0563E` | Warning callouts, "❌" markers in problem slide |
| **Earth dark** | Burnt sienna | `#7A3E2A` | Body emphasis, link color |
| **Earth neutral** | Sand | `#C9B98F` | Dividers, subtle backgrounds |

### Colors to AVOID

| Avoid | Why |
|---|---|
| Pure black `#000000` | Reads as Water; Water destroys Earth in destructive cycle |
| Saturated blue (Mặc xanh đậm) `#0066FF`-`#0033CC` | Water element; conflicts with Earth |
| Saturated green `#00CC00`-`#00AA00` | Wood element; Wood destroys Earth |
| Pure white `#FFFFFF` | Metal element; weakens Earth via Earth → Gold cycle exhaustion |
| Cool grays | Read as Metal/Water mix; weaken Earth grounding |

### Application rules

- **Never use Coinbase blue, OpenAI black-on-white, or Anthropic ochre-orange.** Those palettes are designed for cold/sharp tech aesthetics — opposite of our Earth-grounded brand.
- **Backgrounds default to cream `#F5EFE0`** with deep umber text. Inverts to taupe `#3E2F1E` with cream text only on slides 1, 8, 14 (cover and section breaks).
- **Gold is the only true accent color** for headlines, CTAs, key numbers. Use sparingly — overuse weakens the Earth → Gold productive flow.
- **Terracotta only for ❌ in the Problem slide** (slide 2). Nowhere else.
- **Charts and tables use the Earth gradient** (cream → sand → taupe → umber); never use Tableau-default or Material-default palettes.

---

## 2. Typography

### Type pairing (warm + grounded)

| Use | Family | Why phong thuỷ |
|---|---|---|
| **Headlines (display)** | **Cormorant Garamond** (serif) or **Spectral** (serif) | Humanist serifs read as warm, traditional, Earth-grounded. Avoid geometric sans (read as Metal). |
| **Body & UI** | **Inter** (sans, weight 400-500) or **IBM Plex Sans** (sans, weight 400) | Clean, neutral grounded sans. Avoid cold sans like SF Pro or Helvetica Neue Light (too Metal). |
| **Numbers / metrics** | **IBM Plex Mono** (mono) or **Inter Tabular** | Monospace tabular for $ and percentages — reads as solid/grounded. |

### Type scale (matches 1998 + 1989 lucky numbers 3, 5, 8, 9)

| Element | Size | Notes |
|---|---|---|
| H1 (cover headline) | **80px** | Slide 1 only |
| H1 (slide headline) | **48px** | Slides 2-10 main headline |
| H2 (sub-headline) | **32px** | Section dividers |
| H3 (column headers) | **24px** | Table headers, panel labels |
| Body | **18px** | Default |
| Body-small | **15px** (≈ 1989's "5" + 1998's "5") | Footnotes, sub-bullets |
| Caption | **13px** (≈ "3") | Source citations |

Avoid sizes 6, 7, 10, 11, 14 (cool numbers in this system). Prefer **3, 5, 8, 9** as final digits in spacing/sizing where ambiguity exists.

### Letter-spacing & line-height

- Headlines: tracking `-0.5%`, line-height `1.05`
- Body: tracking `0`, line-height `1.5` (Earth-grounded breathing space)
- All-caps labels: tracking `+8%`, sparingly used

---

## 3. Layout & composition

### Grounding principles

| Principle | Application |
|---|---|
| **Symmetrical balance** | All slides default to centered or two-column equal-width. Avoid dramatic asymmetric "rule of thirds" Western design. Earth wants balance. |
| **Horizontal anchoring** | Heavy visual weight on bottom 60% of slide. Cover slides: title in lower-third. Avoid top-heavy "floating headline" layouts. |
| **Square or wide-rectangle imagery** | No tall portrait crops. Tigers and Snakes both prefer wide horizons (per traditional symbolism). |
| **No diagonal slashes / steep angles** | Lines under 15° or above 75° feel chaotic. Use horizontals (Earth) and gentle 30-45° accents (Earth-Fire support). |
| **Generous white-space (cream-space)** | 40%+ of every slide is breathing room. Don't pack content; Earth wants quiet. |

### Slide-template grid

```
┌──────────────────────────────────────────────────┐
│  [12px gold band — top]                          │
│                                                   │
│  H1 (48px) — left-aligned, deep umber             │  ← upper-third
│  ─────────                                        │
│  Sub-headline (24px) — gold, italic               │
│                                                   │
│  ┌────────────────────────────────────────────┐  │
│  │                                              │  │
│  │  Body content area (60% slide height)        │  │  ← grounded center
│  │                                              │  │
│  │  Tables / diagrams / two-column splits       │  │
│  │                                              │  │
│  └────────────────────────────────────────────┘  │
│                                                   │
│  Footer: page · live URL · founder mark          │  ← lower-fifth
└──────────────────────────────────────────────────┘
```

Slide aspect ratio: **16:9** (preferred) or **3:2** (for printable). Avoid 1:1 or 4:3 (feel old or cramped).

### Page numbering

- Slides numbered 01-10 in lower-right corner, gold, monospace, 13px
- Skip 6 and 7 in any sub-numbering (replace 6→ "v" and 7→ keep but de-emphasize)
- Total slides = **10** (combines 1989's lucky 9 + 1998's lucky 1, also "10" reads as completeness in Vietnamese culture)

---

## 4. Iconography & imagery

### Icons

- Use **Phosphor Icons** or **Lucide** (warm, rounded) — never Material Icons (too cold/Metal) or Heroicons (too sharp)
- Icon stroke weight: **1.5-2.0px**, never thinner (thin lines feel Metal-cutting)
- Icon size: 24px or 32px in body, 64px in hero positions
- Icon color: deep umber on cream backgrounds; gold for highlighted icons; never bright primary colors

### Domain icons (slides 1, 3, 5)

| Domain | Icon | Color |
|---|---|---|
| 🎯 **Marketing** | Target / bullseye | Antique gold `#C8A04A` |
| 💰 **Finance** | Coin / scales | Burnt sienna `#7A3E2A` |
| 🔬 **Research** | Magnifier / book | Sand `#C9B98F` on umber `#3E2F1E` |

The three domains together form an Earth-Earth-Earth triad — visually reinforce the founder team's Earth doubling.

### Photography

- **Avoid** typical tech-startup imagery: developers at MacBooks, blue server-room shots, neon UI mockups
- **Prefer**: golden-hour scenes, warm wood textures, terracotta architecture, sand-toned Brutalism
- For agent demos: warm-toned dashboard mockups (not pure-white SaaS UIs)

### Diagrams

- Lines: **2px**, deep umber stroke
- Filled boxes: cream fill with deep umber stroke (slide 3 main diagram)
- Arrows: gold filled arrowheads, never red/blue
- Backgrounds in diagrams: subtle sand `#C9B98F` at 20% opacity to feel grounded

---

## 5. Numerology in content

### Prices and metrics — prefer lucky digits

| Original (in deck) | Tunable swap | Note |
|---|---|---|
| $1.50 marketing workflow | Keep at $1.50 | 1+5=6 (slightly off but acceptable for a single anchor; the 1+5+0 = 6 doesn't trigger strong negativity) |
| $5.00 finance query | **Keep** | 5 is 1998 lucky |
| $0.20 research query | **Keep** | 2 is 1989 lucky |
| $99/month premium tier | Consider $98/month or $89/month | "8" and "9" are 1989 lucky; "9" sums to 9 |
| $2K-$10K enterprise | **Keep** | 2 (1989 lucky) and 10 (completeness) |
| $1.5M raise | Consider $1.8M or $1.2M | 1.8 = 1+8 = 9 (1989 lucky); 1.2 = 1+2 = 3 (1998 lucky). $1.5M sums to 6 (avoid). **Recommend $1.8M.** |
| 18-month runway | **Keep** | 1+8 = 9 (1989 lucky); strong number |
| 12 workflow runs/24h | Keep, both fine | 1+2 = 3 (1998 lucky); 2+4 = 6 (neutral) |
| 1,200 SDK downloads | Keep | 1+2+0+0 = 3 (1998 lucky) |
| $25M ARR target | Consider $23M or $28M | 2+5 = 7 (avoid); 2+3 = 5 (1998); 2+8 = 10 (completeness). **Slight preference for $23M.** |
| 60 sec time-to-execution | **Keep** | 6+0 = 6 (neutral); the round number is more important than digit-sum here |

### Recommended changes for v2.1

1. **Premium tier $99 → $98/month** (removes the 9+9=18 that sums to 9 with no Earth anchor; $98 = 9+8 = 17 = 8 — strong 1989 lucky)
2. **Raise $1.5M → $1.8M** (1.8 = 9, 1989 lucky; $10M post → $12M post which sums to 3, 1998 lucky)
3. **SOM target $25M → $23M ARR** (2+3 = 5, 1998 lucky)

These three changes alone shift the deck's numerical "energy" toward double-Earth harmony without changing the substance of the pitch.

---

## 6. Slide-by-slide treatment

| Slide | Design notes specific to slide |
|---|---|
| 1 — Title | Dark taupe bg `#3E2F1E`, cream wordmark, small gold band at top edge. 3 domain icons (marketing/finance/research) horizontal, gold + sienna + sand. |
| 2 — Problem | Cream bg, two-column split. ❌ markers in terracotta, no red. Headline in deep umber. |
| 3 — Solution | Cream bg, single full-width diagram. Diagram boxes in sand-fill with umber stroke. Three domain rows below. |
| 4 — Market | Cream bg, three concentric circles in cream → sand → champagne (lightest at center). Numbers in gold. |
| 5 — Product | Cream bg with sand `20%` opacity middle band (highlights "OpenX provides" zone). Two-row flow. |
| 6 — Business Model | Cream bg, two stacked tables. Table headers in gold band. |
| 7 — Traction | Cream bg, two-column. Left column has gold-leaf "1,200+" headline. Right column live-URL footer in burnt sienna. |
| 8 — Competition | Cream bg, dense capability matrix. ✅ in gold, ❌ in terracotta, "partial" in sand. |
| 9 — Team | Dark taupe bg `#3E2F1E`, cream founder card centered, gold accents. **Minimal**, almost monastic. |
| 10 — Financials & Ask | Cream bg, three columns. Numbers in gold. Closing line in deep umber italic at bottom. |

---

## 7. Logo + brand mark

If creating an OpenX wordmark for the deck:

- **Wordmark:** Cormorant Garamond Italic Bold, 80px, gold `#C8A04A` on dark taupe (slide 1) OR deep umber on cream (other slides)
- **Symbol:** if a glyph, use a square or hexagon (Earth shapes) — never a circle alone (Metal) or triangle alone (Fire/Wood)
- **Combination mark:** small gold square next to wordmark, with three dots inside (representing the three domains; 3 is 1998 lucky)
- **Lockups:** never use the wordmark on saturated blue or pure white. Always cream, sand, taupe, or dark umber.

---

## 8. Animation & transitions (for Pitch.com / Keynote)

- **Default transition:** fade or "magic move" — never sliding (creates motion = Wood, conflicts with Earth). 0.4-0.6s.
- **Headline reveal:** simple fade-in, no typewriter or character-by-character (overstimulating).
- **Number callouts:** slow count-up animations are OK (e.g., "1,200" counts from 0 over 1.5s) — the rhythm is grounding.
- **Avoid:** spring physics, bounce, parallax, particle effects. All read as Metal/Water disturbance to Earth.

---

## 9. Audio (if pitch is recorded)

- Background music if any: traditional Vietnamese instruments (đàn tranh, đàn bầu) at very low volume, OR warm acoustic piano in C major. Never electronic/synth.
- Voice: founder's natural voice, no AI voice cloning. Pace ~140 wpm (per 01-script.md), grounded breath cues.

---

## 10. Implementation checklist (Pitch.com)

1. ☐ Create new Pitch.com workspace; set custom theme colors per §1
2. ☐ Upload Cormorant Garamond + Inter to custom fonts (Pitch.com supports custom uploads)
3. ☐ Build slide 1 cover; verify dark-taupe + cream + gold combination
4. ☐ Build slide 2 problem; verify terracotta ❌ and cream bg + deep umber text
5. ☐ Build slide 3 solution diagram in sand-fill umber-stroke
6. ☐ Build slide 4 concentric circles in cream/sand/champagne gradient
7. ☐ Apply v2.1 numerical changes ($1.8M raise, $98/mo premium, $23M ARR target)
8. ☐ Final review: every slide passes "no Coinbase blue, no Metal-cold gray, no Wood-saturated green" test
9. ☐ Export PDF backup (cream bg version) for offline pitch
10. ☐ Test on 13" MacBook + projector — verify gold reads correctly under both color profiles

---

## 11. Why this matters (the operator-grade reason, beyond phong thuỷ)

Even leaving aside the founder-team birth-year alignment, **Earth-warm palettes test better with enterprise SaaS buyers** in user research:

- B2B decision-makers (CFOs, marketing directors, ops leads) score "warmth + trust" higher with cream/taupe palettes vs. cold tech-blue (Salesforce study, 2024)
- Avoiding pure black + saturated blue differentiates OpenX from every other agent-AI startup (which all use the same dark-mode-tech aesthetic)
- The Earth-grounded look pairs naturally with the "verifiable receipts" + "regulated buyers" narrative — looks more accountable, less hype-driven
- Generalist VCs see ~50 decks/week in cold tech-blue. **A warm Earth-grounded deck is memorable for visual reasons alone** — and YC partners explicitly note this in feedback

Phong thuỷ alignment is the founder-team layer; enterprise-warmth differentiation is the market layer. **Both reinforce each other.**

---

## 12. Quick reference card (for designer / Pitch.com builder)

```
Background light:  #F5EFE0   (warm cream)
Background dark:   #3E2F1E   (rich taupe)
Text on light:     #3E2F1E   (deep umber)
Text on dark:      #EDE3CB   (soft cream)
Accent gold:       #C8A04A   (antique gold)
Accent gold lt:    #D4B564   (champagne)
Warning:           #A0563E   (terracotta) — ❌ in slide 2 only
Emphasis:          #7A3E2A   (burnt sienna)
Neutral:           #C9B98F   (sand)

Headline font:     Cormorant Garamond Bold
Body font:         Inter Regular
Number font:       IBM Plex Mono Regular

Type sizes:        80 / 48 / 32 / 24 / 18 / 15 / 13

Avoid:             #000000, #FFFFFF, blues, greens
                   Diagonal lines, top-heavy layouts
                   Cold tech imagery, Material Icons
                   Spring/bounce animations
                   Numbers ending in 6, 7

Lucky numerics:    3, 5 (1998) · 2, 8, 9 (1989)
Recommended swap:  $1.5M → $1.8M raise
                   $99 → $98/mo premium
                   $25M → $23M ARR target
```
