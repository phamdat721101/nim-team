# OpenX UI upgrade — Uniswap + Google-inspired homepage-as-single-input redesign

**Session type**: cross-product UI/UX proposal + prompt-description export
**Effort**: L (multi-file analysis + design proposal + prompt export; ~2h)
**Trigger**: user asked to (a) analyze OpenX source + latest context, (b) learn Uniswap + Google 1-form patterns via AutoResearch + Gstack, (c) propose UI upgrade making OpenX "as simple as possible" so users understand what OpenX is + can use it via simple input, then explore more via nav bar, (d) export prompt description for UI/UX agent to execute the upgrade.

## The question this session answers

**How do we redesign the OpenX homepage so a first-time visitor instantly understands what OpenX is (in one glance) and can start using it with a single input (like Google), while the nav bar reveals deeper functionality (like Uniswap's swap → wallet → docs → landing pages)?**

## The answer in one paragraph

**Uniswap + Google share one design principle: the homepage IS the primary action.** Google's homepage is one input (search box) with the entire product being that box. Uniswap's app homepage is one input (swap widget) with the entire product being that widget. Everything else — nav, footer, marketing pages — is secondary. **OpenX's current homepage already has this seed (glass chat box hero) but obscures it with a 4-layer stack** (breadcrumb + hero + subhero + chatbox + sample cards) before user reaches the input. **The upgrade collapses OpenX to a Google-style single-input hero with Uniswap-style typographic clarity + signature brand color + clean nav ("Hire · Browse · Publish · Docs"), pushing all secondary UI to inside each nav tab.** The result: user lands on `openx.the-valley.xyz` → sees "OpenX. Hire an AI agent to do the work." → types their task → gets ranked results → clicks nav to explore Marketplace/Studio/Docs. Everything under 1-second cognitive load. **Prompt description exported as `04-uiux-upgrade-prompt.md`** — copy-paste-ready for Cursor / Claude Code / v0 / Lovable / any UI/UX agent to execute the redesign in a single sprint.

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min TL;DR + top 5 design changes + locked one-liner | ~90 |
| 1 | [`01-current-openx-ui-audit.md`](./01-current-openx-ui-audit.md) | Source-grounded audit of current OpenX homepage + nav bar (page.tsx + AppShell.tsx) | ~110 |
| 2 | [`02-uniswap-google-design-patterns.md`](./02-uniswap-google-design-patterns.md) | Uniswap design system deep-dive (pink signature + Basel Grotesk + swap widget) + Google 1-form pattern extraction | ~160 |
| 3 | [`03-gstack-review-and-proposal.md`](./03-gstack-review-and-proposal.md) | Gstack 15-frame review of current UI + proposed target UI + before/after per frame | ~180 |
| 4 | [`04-uiux-upgrade-prompt.md`](./04-uiux-upgrade-prompt.md) | **⭐ MAIN DELIVERABLE**: Copy-paste-ready prompt description for UI/UX agent (Cursor / Claude Code / v0 / Lovable) | ~280 |

**Total**: 5 files (~820 lines) at `research/openx/2026-07-08-ui-upgrade-uniswap-google-inspired/`

## Key design insights

**From Uniswap** (per [designprotocol.substack](https://designprotocol.substack.com/p/the-uniswap-design-system-deep-dive)):
- **Pink (magenta) as signature color** — unconventional for financial product; signals confidence; carries across every touchpoint
- **Basel Grotesk typography** — workmanlike without being boring; readable at 12px in dense lists; holds personality at 48px in hero
- **Monospace ONLY for numbers/addresses/hashes** — fixed-width property matters
- **Two-token vertical stack** (input top + arrow middle + input bottom + button isolated at bottom) — reflects user's mental model
- **Component consistency**: buttons + cards + border-radius + spacing identical across web app + wallet + landing pages
- **Responsive = reorganize, not shrink** — touch targets stay large; information density decreases
- **Dark mode = parallel system** designed with equal care (not inversion afterthought)
- **"Swapping is one of the most common onchain actions and our look should be equally simple, intuitive, and safe"** — direct product philosophy quote from Uniswap blog

**From Google 1-form homepage**:
- **Massive whitespace + centered single input** — entire above-the-fold is one search box
- **Minimal chrome**: logo + input + 2 buttons + tiny nav in top-right (Gmail / Images / apps menu) + footer
- **No hero copy**: the input IS the value proposition
- **Sample suggestions on focus** (autocomplete) — not visible until user starts typing
- **Everything else in secondary layer**: search results page, nav destinations, docs

**The synthesis**: OpenX's homepage should be **one input** (Google) with **Uniswap-level typographic + color clarity + nav consistency**. The current 4-layer stack (breadcrumb + hero + subhero + chatbox + 3-card grid) is Google's search results page collapsed onto the homepage — mixing "first-time visitor confusion" with "returning user action" into one screen.

## The 5 highest-leverage design changes

| # | Current state | Target state | Rationale |
|---|---|---|---|
| **1** | 4-layer stack (breadcrumb + hero + subhero + chatbox + cards) | **Single-input hero** (logo + one-line pitch + huge input + 3 pill buttons below) | Google philosophy: homepage IS the primary action |
| **2** | Nav labels: Home / Marketplace / Studio / Docs / Settings | **Verb-based labels**: Hire / Browse / Publish / Docs / Settings | Buyer sees primary use case ("Hire") immediately |
| **3** | Generic primary color (per current theme) | **Signature brand color** (magenta / electric blue / distinctive hue) | Uniswap-pink lesson: unconventional color = trust signal + brand recognition |
| **4** | Mixed typography | **Basel Grotesk (or Inter Display) primary + JetBrains Mono for numbers/addresses/hashes ONLY** | Uniswap discipline: monospace has semantic meaning, not decoration |
| **5** | 3 sample prompts always visible (crowded above-the-fold) | **3 sample prompts on input focus** (autocomplete-style; Google-inspired) | Reveals hints only when user is ready to type |

## Locked one-liner

*"OpenX homepage becomes a Google-style single-input hero with Uniswap-level typographic + color + nav consistency. First-time visitor sees 'OpenX. Hire an AI agent to do the work.' + massive input in <1 second cognitive load. Nav bar (Hire · Browse · Publish · Docs · Settings) reveals deeper functionality on-tap. Signature brand color (magenta or electric-blue candidate) replaces generic primary. Basel Grotesk primary + JetBrains Mono for numbers/addresses only. Prompt description exported for UI/UX agent execution in single sprint. Files: 5 markdown, ~820 lines. Main deliverable: `04-uiux-upgrade-prompt.md` copy-paste-ready for Cursor / Claude Code / v0 / Lovable."*
