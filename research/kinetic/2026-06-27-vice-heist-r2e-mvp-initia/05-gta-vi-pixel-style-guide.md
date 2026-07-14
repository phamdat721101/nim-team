# 05 — GTA-VI pixel style guide

> Every screenshot from Vice Heist should make a non-crypto-gamer player say: *"Wait, this is a real game."*

## Part A — The aesthetic anchor

### A1 — Source DNA

| Element | GTA VI / Vice City | Vice Heist (Pixel) |
|---|---|---|
| **Era visual** | 80s synthwave + 2020s neo-Miami | Same: synthwave-revival pixel |
| **Palette anchor** | Pink + teal sunset gradient | Identical 4-color base palette |
| **Cityscape** | Ocean Beach + Little Cuba + Tisha-Wocka + cruise port | 4 districts = 4 Heist tiers |
| **Atmosphere** | Heat haze, palm shadows, neon reflection on wet asphalt | Pixel particle effects: heat, smoke, rain |
| **Time of day** | Predominantly golden-hour / dusk | Locked golden-hour (single time-of-day for art consistency) |
| **Music** | Synthwave + Latin freestyle + 80s deep cuts | Original chiptune synthwave 8-track score |
| **Heroes** | Lucia (Latina protagonist) + Jason | Pixel crew sprite picker (4 archetypes) |

### A2 — The 4 districts → 4 Heist tiers

| Tier | District (Vice City callback) | Vice Heist district | Aesthetic notes |
|---|---|---|---|
| 🌅 **Pier** | Ocean Beach Boardwalk | "Marina Sunrise" | Wood pier, fishing boats, neon arcade, pelicans. Golden palette. Easy difficulty visual: bright, open. |
| 🏛️ **Mansion** | Tisha-Wocka Hills | "Tisha Hills Estates" | Gated mansion, palm-lined driveway, mid-century-modern interior, white marble. Pink-teal sunset palette. Medium difficulty: warm, deceptive. |
| 🏦 **Vault** | Downtown Vice (Federal Reserve) | "Vice Reserve Bank" | Concrete bunker, vault door, security lasers (neon green grid), guards. Deep blue + emergency red palette. Hard: tense, industrial. |
| 🎰 **Casino** | Little Cuba district | "Casino Vice Royale" | Marble floor, gold chandeliers, slot machines (the ironic touch), neon pink "VICE" sign. Pink + black + gold palette. Brutal: glamour-noir. |

### A3 — The 4 player archetypes (crew sprites)

Players pick 1 of 4 starting sprites (free, cosmetic only — does NOT affect gameplay):

| Archetype | Sprite | Vibe |
|---|---|---|
| 🌴 **The Local** | Hawaiian shirt + cargo shorts + sunglasses | Pier specialist; chill aesthetic |
| 💃 **The Showgirl** | Cocktail dress + diamond necklace + heels | Casino-flavored; high-fashion |
| 🕴️ **The Suit** | Dark suit + slim tie + briefcase | Vault-flavored; business mode |
| 🏎️ **The Wheelman** | Leather jacket + driving gloves + headphones | Mansion-flavored; getaway specialist |

All 4 sprites are 32×32, 16-color, 4-frame walk cycle. Aseprite source files maintained in `/frontend/public/heist/sprites/players/`.

## Part B — Color palette

### B1 — Core 16-color palette (NES/SNES era + neon-injection)

We use a **constrained 16-color palette** for pixel-art discipline. Inspired by **PICO-8 + DB16** but custom-shifted for Vice City:

| # | Hex | Name | Used for |
|---|---|---|---|
| 1 | `#0A0518` | Vice Midnight | Background / shadow base |
| 2 | `#1F0D3F` | Deep Royal | UI panel base |
| 3 | `#3D1E5F` | Velvet | Mansion walls |
| 4 | `#FF6BB5` | Vice Pink | Neon signage, primary brand |
| 5 | `#00E1FF` | Vice Teal | Secondary brand, water, glass |
| 6 | `#FFD700` | Gold | Treasure, jackpot, Don tier |
| 7 | `#FFB3B3` | Sunset Coral | Sky gradient (lower band) |
| 8 | `#FF9000` | Sun Orange | Sky gradient (upper band) |
| 9 | `#1A6BFF` | Deep Sky | Vault palette |
| 10 | `#22CC55` | Emerald Laser | Vault security beams |
| 11 | `#FF3030` | Alarm Red | Failure, hot pursuit |
| 12 | `#F0E0C0` | Cream | Marble, paper, light skin tone |
| 13 | `#8B6F47` | Bronze | Boardwalk wood, rust |
| 14 | `#FFFFFF` | Pure White | Stars, highlights, headlights |
| 15 | `#5F4F8F` | Lavender | Hawaiian-shirt fabric |
| 16 | `#FF00B5` | Hot Pink | Casino accent, jackpot pop |

Every sprite must use only this 16-color palette. This is the **aesthetic discipline lever** that makes the game feel like a real pixel-art title and not a stock-asset-flip indie clone.

### B2 — Palette per tier

| Tier | Dominant colors | Mood |
|---|---|---|
| Pier | Orange + Teal + Cream + Bronze | Warm, open, optimistic |
| Mansion | Pink + Velvet + Gold + Cream | Glamorous, deceptive |
| Vault | Deep Sky + Emerald Laser + Pure White + Alarm Red | Tense, industrial |
| Casino | Hot Pink + Gold + Velvet + Pure White | Decadent, glamour-noir |

## Part C — Asset bill of materials (BOM)

| Asset class | Count | Where used | Source |
|---|---|---|---|
| **Player sprites** | 4 × (idle + walk × 4 frames + action × 2 frames) = 28 sprites | All tiers | Aseprite, custom |
| **Room tile sets** | 60 base room templates × 4 tiers × ~8 tiles avg = 1,920 tile pieces | All tiers | Aseprite procedural set + Tiled |
| **Item icons** | 16 × 32×32 + 4 × 16×16 inventory pixel = 20 | Item bar, drop animations | Aseprite, custom |
| **AI Crew Helper "Stiletto" portrait** | 8 expressions × 64×64 = 8 sprites | Modal | Aseprite, custom |
| **Vice Key NFT art** | 4 tiers × 256×256 = 4 NFT keys | NFT metadata | Aseprite + Photoshop overlay |
| **District splash screens** | 4 × 1920×1080 = 4 hero shots | Landing, tier selection | Aseprite (upscaled) + manual touch-up |
| **UI elements** | Buttons, panels, modals, icons ≈ 80 | Whole UI | Aseprite + Figma export |
| **Sound effects** | 24 × .wav (room enter, choice click, success, fail, item drop, bank, jackpot, etc.) | Whole game | Bfxr + manual mixing |
| **Music** | 4 tracks × ~2 min loops = 4 chiptune synthwave | Per tier | LMMS or commission ($500-$1500 budget) |
| **Total assets** | ~2,150 individual sprite assets | – | – |

### C2 — Asset production pipeline

```
Day 1-7:   Pham + 1 pixel artist (contract, ~$1500-$2500 budget)
           produce 60 room templates + 28 player sprites + 20 items
           + 4 NFT keys + 4 district splashes
           
Day 8-14:  UI assembly in React + Tailwind v4 + sprite atlas
           CSS pixel-perfect rendering via image-rendering: pixelated
           
Day 15-21: Sound + music in parallel with AI Crew Helper backend
           
Day 22-28: Polish + final district art touch-up + Farcaster Mini App icons
```

### C3 — Pixel artist hire strategy

Pham hires 1 contract pixel artist via:

1. **Lospec** ([lospec.com/jobs](https://lospec.com/jobs)) — top pixel-art-specific job board
2. **r/pixelartjobs** — Reddit community, fast-turnaround indie pixel artists
3. **Twitter** — direct DM to 3-5 artists Pham follows (rates ~$30-$60/hr)
4. **Behance** — for portfolio-driven artists

Budget: $1500-$2500 for 28 days, ~50 hours of dedicated pixel-art work.

Specs: Aseprite source files mandatory + 16-color palette discipline + 32×32 base sprite size.

## Part D — UI/UX design rules

### D1 — Pixel-perfect rendering

- `image-rendering: pixelated` on all sprite img tags
- Vite build outputs sprites un-compressed (no AVIF/WebP — those de-pixelate)
- Tailwind `bg-[url('...')] bg-no-repeat` for sprite atlases
- CSS pixel-grid: `transform: scale(2)` for mobile zoom (sharp)

### D2 — Typography

- Body: **DePixel Schmal** or **PixelMplus** (8px sharp pixel font, dual-language compatible)
- Headlines: **VT323** (Google Fonts, monospace-pixel, 24px)
- Emphasis: **Press Start 2P** (canonical 8-bit retro feel; reserved for boss-fight moments like Jackpot)

### D3 — Sound design rules

- 8-bit retro hits: success "ding", coin pickup "blip", item drop "twinkle"
- LDW-prevention rule: **no fanfare on failed runs** — failure plays a single descending tone, then silence. We don't engineer false-celebration sounds.
- AI Crew Helper "Stiletto" speech: 8-bit voice-pitch synthesis (think Bandcamp chiptune) — distinct character feel.

### D4 — Animation rules

- All transitions ≤ 200ms
- Idle sprite animations: 2-frame loop at 4 FPS (low-CPU, pixel-art-correct)
- Walk cycles: 4-frame at 8 FPS
- Particle effects: simple 8-particle bursts for treasure, items, smoke
- Screen shake on Casino jackpot: 200ms, 4-pixel amplitude (the only screen-shake event)

### D5 — Mobile-first responsive

- Min viewport 360×640 (small Android)
- Pixel-perfect at 1×, 2×, 3× scale
- Touch targets ≥ 44×44 pixels (Apple HIG)
- Bottom-sheet pattern for run UI on mobile (room choices stack vertically)
- Top-bar for desktop (room choices in 3-column grid)

## Part E — Vice Key NFT art

Each tier's Vice Key is a **256×256 ERC-721 image** stored on IPFS (or Initia's preferred storage like Aribitos). 4 designs:

```
🌅 PIER VICE KEY
  Pink rotary key with palm-tree fob
  Background: orange sunset gradient
  Engraving: "OCEAN BEACH 01"

🏛️ MANSION VICE KEY
  Gold ornate key with diamond inset
  Background: pink + teal sunset
  Engraving: "TISHA HILLS"

🏦 VAULT VICE KEY  
  Bronze brass key, weathered patina
  Background: deep blue + emerald
  Engraving: "VICE RESERVE 14"

🎰 CASINO VICE KEY
  Black ceramic key with gold leaf
  Background: hot pink + black checkerboard
  Engraving: "CASINO ROYALE"
```

Each key NFT has metadata:

```json
{
  "name": "Vice Key — Casino #1234",
  "description": "One-time use to enter a Casino-tier heist in Vice Heist on Initia.",
  "image": "ipfs://Qm.../casino-1234.png",
  "attributes": [
    {"trait_type": "Tier", "value": "Casino"},
    {"trait_type": "Mint Number", "value": 1234},
    {"trait_type": "Used", "value": "Yes"},
    {"trait_type": "Run ID", "value": "0x..."},
    {"trait_type": "Banked Treasure", "value": "12.4×"}
  ]
}
```

The key's metadata **updates after the run** to record the player's result — turning each Vice Key into a **collectible run receipt** that the player keeps in their wallet forever. Some keys become rare collectibles (e.g., the key from the first-ever Casino jackpot win).

## Part F — 4 hero shots (mock storyboard for Initia pitch)

These are the 4 screenshots Pham produces by Day 8 for the Nim/Initia review:

| # | Scene | Style |
|---|---|---|
| 1 | Landing page hero: Ocean Beach pier at golden hour, neon-lit "VICE HEIST" sign, pixel-art player sprite walking toward camera | Pink + teal + orange palette, animated GIF (palm tree sway + flickering neon) |
| 2 | In-run UI mockup: Mansion tier Room 3 with 3-choice picker visible, item bar, treasure counter, AI Crew Helper call button | Pink + velvet + gold palette, static PNG |
| 3 | Replay viewer: Vault tier complete run timeline with 7 rooms, choice paths visualized, banked/failed indicator per room | Deep blue + emerald palette, scroll-reveal animation |
| 4 | Casino tier jackpot moment: pink VICE neon sign exploding, screen shake, treasure counter going 12× → 8000× | Hot pink + gold + white, full screen shake animation |

These 4 shots go into the Sunday Jun 28 outbound to Nim.

## Part G — Why this aesthetic matters

The Nim brief asks for a **simple browser wrapper that proves the R2E loop**. Most teams would ship Comic-Sans casino UI or generic-dungeon-crawler tiles.

**Vice Heist's bet:** A real AAA-game aesthetic (GTA VI is the most anticipated game in history) maps perfectly to a heist narrative AND is achievable at 32×32 pixel-art scale with 1 contract artist + ~50 hours. The aesthetic is the **emotional moat** that makes the game shareable, replayable, and memorable — all things the brief's 7 testing questions implicitly need.

When Nim/Initia evaluates this at Day-14 demo, they should be able to take a 5-second screenshot, paste it into their Discord, and have someone say *"wait, what is this?"* That curiosity = product-market-fit signal Nim explicitly wants to test.

---

**Bottom line for the style guide:** 16-color palette discipline + GTA-VI Vice City district mapping + Aseprite-only sprite pipeline + DePixel/VT323 typography + bfxr-generated 8-bit SFX + 4 commissioned chiptune tracks + 4 Vice Key NFT designs. Total cost: ~$2000-$3000 art budget. Total time: ~50 hours of contractor work over 28 days. The aesthetic is the most under-appreciated lever in the R2E category — and we own it.
