# Current OpenX UI audit — source-grounded scan (2026-07-08)

## Source files scanned

- `packages/frontend/src/app/page.tsx` (316 lines; homepage)
- `packages/frontend/src/components/AppShell.tsx` (~180 lines; global nav + wallet + footer)
- `packages/frontend/src/app/marketplace/page.tsx` (~350 lines)
- `packages/frontend/src/app/studio/page.tsx` (v1 home + legacy mega)
- `packages/frontend/src/app/globals.css` (Tailwind + Material-Symbols)

## Current homepage structure (5-layer stack)

Per `page.tsx` source comments:
> "PRD-F redesign matching `home-page/code.html`."
>
> Layout (top → bottom):
> 1. Onboarding breadcrumb: 01 DESCRIBE OUTCOME › 02 MATCH AGENT › 03 EXECUTE IN SANDBOX › 04 DELIVER
> 2. Hero: "What outcome do you need delivered today?"
> 3. Glass chat box (POST /v3/discover)
> 4. Three click-to-fill sample-prompt cards (idle state)
> 5. Ranked candidate cards (post-submit, replaces sample cards)

**Layer-by-layer analysis**:

### Layer 1: Breadcrumb (4 steps)
```tsx
<ol aria-label="How OpenX works" className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-on-surface-variant/80">
  {steps.map((s, i) => ...)}
</ol>
```

**Purpose**: teach first-time visitors the 4-step flow.
**Problem**: **before the user does anything, they must read instructions.** Google + Uniswap don't do this. Users learn by doing, not by reading breadcrumbs. This layer is defensible if user retention is a problem (educates new users), but it competes with the primary action.
**Recommendation**: **remove from above-the-fold**; move to a discreet "How it works" link in footer OR reveal on first-visit only via cookie.

### Layer 2: Hero heading
```tsx
<h1 className="font-headline text-4xl font-bold leading-tight tracking-tight md:text-5xl">
  What outcome do you need delivered today?
</h1>
```

**Purpose**: prompt user to think about their task.
**Problem**: the question is 8 words — reasonable — but combined with the subhero + breadcrumb it's a 4-layer intro before user reaches input.
**Recommendation**: **keep** but shorten to a static positioning line: "Hire an AI agent to do the work." (7 words; matches Google's "search" and Uniswap's "swap" simplicity).

### Layer 3: Subhero paragraph
```tsx
<p className="max-w-2xl text-base text-on-surface-variant md:text-lg">
  Describe the deliverable in plain English. We match your task to a
  developer-built agent, run it in a sandbox, and return structured
  output. You pay per execution.
</p>
```

**Purpose**: explain how OpenX works.
**Problem**: **40 words of body copy before user reaches input.** Google has 0 words of body copy. Uniswap has 0 words of body copy on the swap page. This is landing-page-style copy on an app page.
**Recommendation**: **remove entirely** OR reduce to a tooltip / help icon next to input.

### Layer 4: Chat box
```tsx
<form ... className="glass-panel rounded-xl border border-outline-variant/40 transition-colors focus-within:border-primary/60">
  <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2">
    <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
      &gt;_ NEW REQUEST
    </span>
    ...
  </div>
  <div className="p-4 pb-2">
    <textarea ... />
  </div>
</form>
```

**Purpose**: primary input surface.
**Problem**: the ">_ NEW REQUEST" header is decorative — takes vertical space + adds visual complexity. The chat-box paradigm signals "conversation" but the actual UX is one-shot (submit → get results). This is a **textarea disguised as a chat**.
**Recommendation**: **simplify to a large text input** with placeholder "What do you need done?" — remove ">_ NEW REQUEST" chrome. Match Uniswap's "you sell" / "you buy" simplicity — the input IS the input; no header needed.

### Layer 5: Sample prompt cards
```tsx
const SAMPLE_PROMPTS = [
  '5 Facebook ad variants in EN/VN from this product link: acme.com/p/lumen-lamp',
  'Dedupe + enrich this CSV of 800 lead emails by industry.',
  'Summarize 12 customer interviews into a positioning doc.',
];
```

**Purpose**: give first-time visitors example prompts to try.
**Problem**: 3 cards visible **always** (until results replace them). Each card is a full-width component — 3 cards = ~250-400px of vertical space. **Google shows suggestions on focus (autocomplete), not always.**
**Recommendation**: **replace cards with 3 pill buttons** below input (like Google's "suggestions" bar). Show only when input is empty; hide when user starts typing.

## Current nav bar (AppShell.tsx)

```tsx
const NAV_ITEMS: NavItem[] = [
  { href: '/', icon: 'home', label: 'Home' },
  { href: '/marketplace', icon: 'storefront', label: 'Marketplace' },
  { href: '/studio', icon: 'science', label: 'Studio' },
  { href: '/docs', icon: 'menu_book', label: 'Docs', requiresAuth: true },
  { href: '/settings', icon: 'tune', label: 'Settings' },
];
```

**Labels analysis**:

| Current | Verb? | First-time visitor understanding | Better label |
|---|---|---|---|
| **Home** | ❌ noun | "Where I am now" (generic) | Keep OR "Hire" (verb) |
| **Marketplace** | ❌ noun | "A place with things" (vague) | **Browse** (verb) |
| **Studio** | ❌ noun | "A creative workspace?" (dev-oriented) | **Publish** (verb, seller-oriented) |
| **Docs** | ❌ noun | "Documentation" (developer signal) | Keep OR **Learn** (verb) |
| **Settings** | ❌ noun | "Configuration" (standard) | Keep (universally understood) |

**Uniswap parallel**: their nav is `Swap · Positions · Explore · Wallet` — 2 of 4 are verbs (Swap, Explore), 1 noun (Positions), 1 noun (Wallet). Verbs dominate.

**Google parallel**: nav is `Gmail · Images` + app menu — nouns because they're proper product names.

**Recommendation for OpenX**:
- **`Hire`** (verb — matches primary use case)
- **`Browse`** (verb — for users who want to explore vs describe)
- **`Publish`** (verb — for sellers; auto-hidden if unauthenticated OR renamed to "Sell")
- **`Docs`** (keep — developer-known convention)
- **`Settings`** (keep — universal)

## Wallet + credits UI (AppShell.tsx)

```tsx
{authenticated && credits.enabled && (
  <button ... className={`... ${credits.isLow ? 'border-amber-500/60 text-amber-500' : ...}`}>
    <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
    {credits.display}
  </button>
)}
<WalletConnect />
```

**Purpose**: show current credit balance + wallet connection.
**Assessment**: **✅ Good**. Matches Uniswap's wallet-pill pattern. Amber-500 low-balance warning is clear. No changes needed.

## Overall visual system

**Colors** (from `globals.css` + Tailwind semantic tokens):
- `bg-background` = dark navy/black
- `text-on-surface` = light gray
- `text-on-surface-variant` = medium gray
- `text-primary` = accent (looks generic; needs signature color audit)
- `surface-container-high` / `surface-container-low` = gray layers

**Typography**:
- `font-headline` = display font (need to check what this maps to in Tailwind config)
- `font-mono` = monospace (used for breadcrumbs, ">_ NEW REQUEST", small labels)
- Default sans-serif for body

**Iconography**: Material Symbols Outlined via `material-symbols-outlined` class. Broadly consistent.

**Assessment**: color system is **fine but lacks signature identity**. Typography is **fine but underutilizes monospace as a semantic tool** (Uniswap uses monospace ONLY for numbers/addresses; OpenX uses it for headers/breadcrumbs decoratively).

## Studio page structure (`app/studio/`)

- `page.tsx` (36 lines) — thin wrapper that renders `V1Home` OR `legacyMega`
- `V1Home.tsx` (~200 lines) — seller cockpit: agent list + KPI cards
- `legacyMega.tsx` (~1000 lines) — the Jul 3 mega-page (deprecated but fallback)
- `[agentId]/` — per-agent studio (6 tabs per PRD-V; shipped Sep 24)

**Assessment**: Studio has good bones (agent list + KPI cards) but URL is `/studio` — not `/publish`. If we rename nav label to `Publish`, URL should follow: `/publish` with `/studio/[agentId]` becoming `/publish/[agentId]`.

**Effort**: 1h + redirect for backward compat.

## Marketplace page (`app/marketplace/page.tsx`)

- 350-line page with filter/search + agent grid
- Renders `AgentCard` component in a grid

**Assessment**: Good. Rename to `/browse` if nav label becomes `Browse`. Same 1h effort.

## What's genuinely good today (preserve)

1. ✅ **Chat-input hero paradigm** — this is the right primary action; just needs simplification
2. ✅ **Post-submit results replace sample cards** — good UX pattern
3. ✅ **Glass-panel styling** on chatbox — matches dark-mode aesthetic
4. ✅ **Wallet-pill + credits button in nav** — Uniswap-parallel pattern
5. ✅ **Mobile bottom-nav** (below `md:` breakpoint) — good responsive pattern
6. ✅ **AppShell composition** (single-source nav) — clean architecture
7. ✅ **Route structure**: `/` + `/marketplace` + `/studio` + `/agent/[id]` + `/inbox` + `/settings` — clear top-level destinations

## What needs to change (top 5)

| Priority | Change | Impact | Effort |
|---|---|---|---|
| **P0** | Collapse 4-layer intro stack → 3-element hero | 🚀 5x cognitive-load reduction | 4h |
| **P1** | Nav labels: verb-based (Home→Hire, Marketplace→Browse, Studio→Publish) | 🎯 First-time visitor understands primary use case | 1h |
| **P2** | Add signature brand color (magenta / electric blue candidate) | 🎨 Uniswap-pink recognition effect | 2h |
| **P3** | Typography discipline: JetBrains Mono ONLY for numbers/addresses | 📐 Uniswap semantic-monospace pattern | 1h |
| **P4** | Sample prompts as pills on focus (not persistent cards) | 👁️ Google autocomplete-style; hides when user typing | 2h |

**Total**: ~10 hours of frontend work.

## Deep-code notes for the UI/UX agent

Files that will be modified in the sprint (per `04-uiux-upgrade-prompt.md`):
- `packages/frontend/src/app/page.tsx` — hero redesign
- `packages/frontend/src/components/AppShell.tsx` — nav label + verb-based labels + brand color
- `packages/frontend/src/app/globals.css` — brand color token + font import
- `packages/frontend/tailwind.config.ts` (need to check) — color palette + typography scale
- `packages/frontend/src/app/marketplace/page.tsx` — rename to `/browse` (redirect old URL)
- `packages/frontend/src/app/studio/page.tsx` — rename to `/publish` (redirect old URL)

## Locked one-liner

*"Current OpenX homepage has 5-layer stack (breadcrumb + hero + subhero + chatbox + 3 sample cards) that competes with the primary input. Nav labels are noun-based (Home / Marketplace / Studio / Docs / Settings) — don't tell first-time visitor what to do. Upgrade path: collapse to Google-style single-input hero (logo + 7-word pitch + huge input + 3 pill buttons on focus) with Uniswap-level typographic + color + verb-nav consistency. ~10 hours total frontend work."*
