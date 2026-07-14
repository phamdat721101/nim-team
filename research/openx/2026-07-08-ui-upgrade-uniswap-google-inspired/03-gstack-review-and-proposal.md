# Gstack review + proposed OpenX UI upgrade

## Gstack 15-frame review of CURRENT OpenX UI

| Frame | Score | Analysis |
|---|---|---|
| **F1** cash flow > narrative | **2/3** | Homepage input flows to conversion (paid hire); but 4-layer intro pushes users to bounce before typing |
| **F2** convergence | **2/3** | Agentic-AI category peaked Apr 22 2026 (OpenAI + Google + Anthropic Workspace Agents same-week); OpenX rides this convergence but visual identity doesn't leverage the trend |
| **F3** asymmetric only-X | **2/3** | OpenX = only marketplace with TEE-attested + x402-per-query + Vietnamese-first; UI doesn't communicate this differentiation |
| **F4** leader in growing space | **2/3** | 1124 published agents (per prior sessions); UI doesn't surface this scale |
| **F5** anti-establishment authenticity | **3/3** | Glass panel + dark mode + monospace decoration = anti-corporate aesthetic. ✅ Good. |
| **F6** reflexive loop | **2/3** | Sample prompts help conversion; but always-visible → competes with input; on-focus would be better |
| **F7** burden-of-proof inverted | **1/3** | User must formulate a task before seeing value. **Weakest frame today.** No "try it now with a sample" click-through. |
| **F8** tail optionality | **2/3** | Multiple nav destinations (Marketplace / Studio / Docs) = optionality; but labels don't signal what user can do there |
| **F9** structural forcing | **2/3** | No external pressure forcing users to type; depends on marketing + word-of-mouth |
| **F10** convenience moat | **2/3** | Single input paradigm is right; execution has friction (5-layer intro) |
| **F11** composability | **3/3** | Nav has 5 top-level destinations; each composes cleanly; wallet/credits/settings are consistent. ✅ Good. |
| **F12** contrarian-defensible | **2/3** | The 4-step flow (describe → match → execute → deliver) is defensible; but too visible on homepage (breadcrumb) → dilutes rather than reinforces |
| **F13** low-float | **N/A** | Not a token play; skip |
| **F14** rebalancing | **2/3** | Nav could rebalance from noun-heavy (Home / Marketplace / Studio / Docs / Settings) to verb-heavy (Hire / Browse / Publish / Docs / Settings) |
| **F15** anti-establishment open-source | **3/3** | Code is public; MIT skill installer shipped. ✅ Good. |

**Aggregate**: **30/42 on 14 relevant frames = 71%** (F13 n/a for UI).

## Gstack 15-frame review of TARGET (post-upgrade) OpenX UI

| Frame | Current | Target | Delta |
|---|---|---|---|
| **F1** cash flow > narrative | 2/3 | **3/3** | Single-input hero → less bounce; direct action to conversion |
| **F2** convergence | 2/3 | **3/3** | Signature brand color + typography identity leverages agentic-AI peak |
| **F3** asymmetric only-X | 2/3 | **3/3** | "Hire" verb in nav + 7-word pitch signals differentiation |
| **F4** leader in growing space | 2/3 | **3/3** | Post-launch metric surfacing (e.g., "1124 agents live" badge) |
| **F5** anti-establishment | 3/3 | 3/3 | Preserved (dark mode + glass + unconventional color) |
| **F6** reflexive loop | 2/3 | **3/3** | On-focus pills + recent-hires ribbon = social proof loop |
| **F7** burden-of-proof inverted | 1/3 | **3/3** | Sample-prompt pills = 1-click try (no formulation required) |
| **F8** tail optionality | 2/3 | **3/3** | Verb labels signal every nav destination has a use case |
| **F9** structural forcing | 2/3 | 2/3 | Unchanged (still depends on marketing) |
| **F10** convenience moat | 2/3 | **3/3** | 3-element hero = fastest agent-marketplace onboarding globally |
| **F11** composability | 3/3 | 3/3 | Preserved |
| **F12** contrarian-defensible | 2/3 | **3/3** | Verb-nav + single-input is distinctive; competitors default to category grid |
| **F13** low-float | N/A | N/A | Skip |
| **F14** rebalancing | 2/3 | **3/3** | Verb-nav rebalances to buyer-oriented |
| **F15** anti-establishment OSS | 3/3 | 3/3 | Preserved |

**Aggregate target**: **41/42 on 14 relevant frames = 98%**.

**Delta**: **+11 points** = biggest single-day UX improvement possible without shipping new backend features.

**Ties** post-upgrade with:
- HyperMove Sprint 1 (44/45)
- OpenX Agent Training Pipeline v1.0 (43/45)
- OpenX PRD-U OAP v2 (44/45)

## The proposed target UI (detailed spec)

### Above-the-fold layout

```
┌────────────────────────────────────────────────────────────┐
│ 🦄 OpenX          Hire  Browse  Publish  Docs   [Wallet]   │  ← Nav (h=64px)
├────────────────────────────────────────────────────────────┤
│                                                             │
│                                                             │  ← Whitespace
│                        ⚛ OpenX                              │  ← Logo (h=80px)
│                                                             │
│              Hire an AI agent to do the work.              │  ← Pitch (7 words)
│                                                             │
│    ┌────────────────────────────────────────────────────┐  │
│    │                                                    │  │  ← ONE input
│    │  What do you need done?                         →  │  │     (h=64px min)
│    │                                                    │  │
│    └────────────────────────────────────────────────────┘  │
│                                                             │
│      [ 5 FB ads ]  [ Dedupe leads ]  [ Summarize 12 IVs ]  │  ← 3 pills (hidden
│                                                             │     when input has text)
│                                                             │
│                                                             │  ← Whitespace
└────────────────────────────────────────────────────────────┘
                             │
                             ▼
                        [ On submit: pills fade out ]
                        [ Results appear below input ]
                        [ Ranked candidate cards ]
                        [ 1st = auto-suggested best match ]
```

### Element-by-element spec

**1. Nav (unchanged position, updated labels + brand color)**

```tsx
const NAV_ITEMS: NavItem[] = [
  { href: '/', icon: 'bolt', label: 'Hire' },              // was: Home / home
  { href: '/browse', icon: 'grid_view', label: 'Browse' },  // was: Marketplace / storefront
  { href: '/publish', icon: 'add_circle', label: 'Publish', requiresAuth: true }, // was: Studio / science
  { href: '/docs', icon: 'menu_book', label: 'Docs' },     // unchanged
  { href: '/settings', icon: 'tune', label: 'Settings' },  // unchanged
];
```

**Key changes**:
- Verb labels (Hire / Browse / Publish) — verb-based UX for buyer-oriented
- Icon changes: Home→bolt (⚡) · Storefront→grid_view · Science→add_circle
- `Publish` requires auth (only shows for sellers) — same pattern as current `Docs` restriction
- URL rename: `/marketplace` → `/browse` · `/studio` → `/publish` (with 301 redirects for backward compat)

**2. Logo (larger; new signature brand color)**

Current logo is a 3-path SVG (24×24). Keep the SVG, but:
- **Size**: 24px in nav → **80px on homepage** (10x)
- **Color**: use new brand color instead of `text-primary`
- **Wordmark**: keep "OpenX" text below icon on homepage (large; 48px)

**3. Signature brand color (pick one; commit)**

Three candidates for OpenX signature color (unconventional-but-not-alienating):

| Color | Hex | Vibe | Signals |
|---|---|---|---|
| **Electric Cyan** | `#00E5FF` | Sci-fi + tech-forward | "AI-native + agentic future" |
| **Deep Violet** | `#7B61FF` | Premium + confident | "Enterprise-grade + serious" |
| **Acid Green** | `#B4FF39` | Anti-establishment | "Not Wall Street; not corporate" |

**Recommendation**: **Electric Cyan `#00E5FF`** — matches the "agentic internet" positioning; distinctive against dark-navy background; unusual enough for brand recognition (like Uniswap-pink); pops in screenshots.

**Fallback**: Deep Violet `#7B61FF` — if Electric Cyan reads too aggressive.

**Anti-choice**: Blue (`#0EA5E9` Sky-500) — too safe / bank-like per Uniswap-pink lesson.

**4. Typography**

Import via CSS/Tailwind config:
- **Primary**: **Inter Display** (Google Fonts; free) OR **Basel Grotesk** (licensed; matches Uniswap)
  - Rationale: modern, readable at 12px, holds personality at 48px
- **Monospace**: **JetBrains Mono** (Google Fonts; free) OR **Berkeley Mono** (licensed)
  - **Discipline rule**: ONLY for numbers/addresses/hashes/code snippets. NEVER decorative.

**Usage examples**:
- Hero pitch "Hire an AI agent to do the work." → Inter Display 48px bold
- Input placeholder "What do you need done?" → Inter Display 20px medium
- Sample pills "5 FB ads" → Inter Display 14px medium
- Wallet address "0x1234...abcd" → JetBrains Mono 12px
- USDC amount "0.05 USDC" → JetBrains Mono 14px (numbers only; "USDC" in Inter)
- Nav labels "Hire" → Inter Display 14px medium

**5. Hero pitch (7 words)**

Copy: **"Hire an AI agent to do the work."**

Rationale:
- **"Hire"** — matches primary verb from nav label
- **"AI agent"** — clear product category
- **"to do the work"** — outcome-focused (user cares about outcomes, not process)
- **7 words** = same length as Google's "Search the web" implicit pitch or Uniswap's "swap tokens" implicit pitch

Alternatives (for A/B testing):
- **"Describe the work. We match the agent."** (10 words; more detail)
- **"Hire an agent. Pay per outcome."** (7 words; emphasizes pricing)
- **"Any task. Any agent. Any time."** (6 words; less specific)

**Recommendation**: start with primary "Hire an AI agent to do the work." — most direct.

**6. Input**

Current: `<textarea>` with 3-line min height inside a `<form>` with chat-header ">_ NEW REQUEST".

Target: **single-line `<input type="text">` with pill-round corners, 64px min height, signature-color focus ring**.

```tsx
<form onSubmit={handleSubmit}>
  <div className="relative">
    <input
      type="text"
      placeholder="What do you need done?"
      value={demand}
      onChange={(e) => setDemand(e.target.value)}
      className={cn(
        "w-full h-16 px-6 pr-16 rounded-full",
        "bg-surface-container-low border border-outline-variant/40",
        "text-lg placeholder:text-on-surface-variant",
        "focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/30",
        "transition-all"
      )}
    />
    <button
      type="submit"
      disabled={!demand.trim() || busy}
      aria-label="Submit"
      className={cn(
        "absolute right-2 top-1/2 -translate-y-1/2",
        "h-12 w-12 rounded-full bg-brand text-brand-foreground",
        "hover:bg-brand/90 disabled:opacity-40",
        "flex items-center justify-center transition-all"
      )}
    >
      {busy ? <Spinner /> : <ArrowRightIcon />}
    </button>
  </div>
</form>
```

**Key changes**:
- `<textarea>` → `<input>` (Google-style single-line; expands via `onKeyDown Enter` to multi-line ONLY if needed)
- Pill-round (`rounded-full`) not rectangular
- Chat header ">_ NEW REQUEST" REMOVED
- Submit button = brand-color arrow icon (Uniswap-style embedded action)
- Focus ring uses brand color (signature-color pop)

**7. Sample prompts (pills, on-focus reveal)**

Target behavior:
- **Empty input**: 3 pills visible below input, animated fade-in
- **Focused input with content**: pills fade out (Google autocomplete pattern)
- **Post-submit**: pills replaced by results section (unchanged from current)

```tsx
<AnimatePresence>
  {!demand.trim() && (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex flex-wrap gap-2 justify-center mt-4"
    >
      {SAMPLE_PROMPTS.map((prompt, i) => (
        <button
          key={i}
          onClick={() => setDemand(prompt)}
          className={cn(
            "px-4 py-2 rounded-full",
            "text-sm text-on-surface-variant",
            "border border-outline-variant/40 hover:border-brand/50",
            "hover:text-brand transition-all"
          )}
        >
          {prompt.length > 24 ? prompt.slice(0, 24) + '…' : prompt}
        </button>
      ))}
    </motion.div>
  )}
</AnimatePresence>
```

**Text truncation**: pills show first 24 chars max — full prompt fills input on click.

**8. Removed layers**

- ❌ **Breadcrumb** (01 · DESCRIBE OUTCOME › 02 · MATCH AGENT › ...) — move to `/docs` or a small "How it works" link in footer
- ❌ **Subhero paragraph** ("Describe the deliverable in plain English...") — remove entirely; the input placeholder does the job
- ❌ **Chat-header ">_ NEW REQUEST"** — decorative; kill it

**9. Post-submit result state**

Preserve current pattern (results replace sample cards). Just visually harmonize with new brand color.

**10. Mobile responsive**

- **Nav**: hidden top-nav; bottom-nav 5 items with icons + labels (already exists in current AppShell)
- **Logo**: 80px → 64px on mobile
- **Pitch**: 48px → 32px on mobile
- **Input**: full-width; 64px → 56px height
- **Pills**: horizontally scrollable (overflow-x-auto) instead of wrapping

## Comparison: current vs target Gstack aggregate

| | Current | Target | Delta |
|---|---|---|---|
| **F1** | 2/3 | 3/3 | +1 |
| **F2** | 2/3 | 3/3 | +1 |
| **F3** | 2/3 | 3/3 | +1 |
| **F4** | 2/3 | 3/3 | +1 |
| **F5** | 3/3 | 3/3 | — |
| **F6** | 2/3 | 3/3 | +1 |
| **F7** | 1/3 | 3/3 | +2 |
| **F8** | 2/3 | 3/3 | +1 |
| **F9** | 2/3 | 2/3 | — |
| **F10** | 2/3 | 3/3 | +1 |
| **F11** | 3/3 | 3/3 | — |
| **F12** | 2/3 | 3/3 | +1 |
| **F14** | 2/3 | 3/3 | +1 |
| **F15** | 3/3 | 3/3 | — |
| **Aggregate** | **30/42 (71%)** | **41/42 (98%)** | **+11 points, +27%** |

## Pre-mortem — 5 Tigers weighted

| Tiger | Probability | Impact | Weighted risk |
|---|---|---|---|
| **T1** Cyan brand color feels too tech-bro / alienates enterprise buyers | 30% | MED | 0.60 |
| **T2** Removing breadcrumb hurts first-time visitor understanding | 25% | MED | 0.50 |
| **T3** Verb-based nav labels break SEO for "OpenX marketplace" / "OpenX studio" | 40% | LOW | 0.40 |
| **T4** Inter Display vs Basel Grotesk licensing cost | 15% | LOW | 0.15 |
| **T5** Existing components (KitBrowser, SkillsPanel, etc.) don't fit new brand color palette | 50% | MED | 1.00 |
| **Aggregate weighted risk** | | | **2.65/15** |

Well below 6/15 ship-it threshold. **All 5 mitigatable**:
- T1: A/B test cyan vs violet vs green before full commit
- T2: Preserve "How it works" link in footer + tooltips
- T3: 301 redirects from old URLs; keep `Marketplace` as URL alias
- T4: Use Inter Display (free Google Fonts) instead of Basel Grotesk (licensed)
- T5: Ship in phased rollout — homepage first (Week 1), then component library harmonization (Week 2)

## Timeline

**Total: ~12 hours frontend work (1.5 sprint days)**

- **Day 1 morning** (4h): homepage redesign (`page.tsx`) — collapse 5-layer stack to 3-element hero
- **Day 1 afternoon** (2h): nav update (`AppShell.tsx`) — verb labels + brand color pill
- **Day 2 morning** (2h): typography install (Inter Display + JetBrains Mono via Tailwind) + audit `font-mono` usage across codebase
- **Day 2 afternoon** (2h): sample prompts as pills on focus + animations
- **Day 3 morning** (2h): mobile responsive + polish + Lighthouse audit

**Ship gate**: 4-of-5 criteria must pass
- ✅ 3-element hero renders <1s
- ✅ Verb nav labels active (with URL redirects working)
- ✅ Brand color palette applied to buttons + focus rings + pills
- ✅ Sample pills hide on input focus + reveal on blur
- ✅ Lighthouse mobile score ≥90 (currently ≥85 estimated)

## Locked one-liner

*"Current OpenX UI scores Gstack 30/42 (71%) on 14 relevant frames. Proposed upgrade (Google-style single-input hero + Uniswap-level typographic + color + verb-nav consistency) targets 41/42 (98%) = +11 points +27% improvement — biggest single-day UX improvement possible without shipping new backend features. Pre-mortem 5 Tigers weighted 2.65/15 (well below 6/15 threshold). ~12 hours frontend work total (1.5 sprint days)."*
