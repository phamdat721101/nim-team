# TL;DR — OpenX UI upgrade (Uniswap + Google-inspired)

## Question

**How do we redesign the OpenX homepage so a first-time visitor understands what OpenX is + can start using it via a single input, with nav bar as the escape hatch to deeper functionality?**

## Answer

Collapse the current **4-layer stack** (breadcrumb + hero + subhero + chatbox + sample cards) into a **Google-style single-input hero** with **Uniswap-level typographic + color + nav consistency**. Everything above-the-fold is ONE thing: the input.

## The core design philosophy

**Uniswap's philosophy** (Uniswap blog Nov 2023):
> "Swapping is one of the most common onchain actions and our look should be equally simple, intuitive, and safe."

**Applied to OpenX**:
> "Hiring an agent is the most common action on OpenX and our look should be equally simple, intuitive, and safe."

**Google's philosophy** (implicit, since 1998):
> The input IS the product. Everything else is a nav destination.

**Applied to OpenX**:
> The demand-input IS the product. Marketplace / Studio / Docs / Settings are nav destinations.

## Current state (source-grounded, `packages/frontend/src/app/page.tsx`, 316 lines)

```
┌────────────────────────────────────────────────────┐
│ [OpenX logo]  Home Marketplace Studio Docs Settings │  ← nav (5 items)
│                                       [Wallet]      │
├────────────────────────────────────────────────────┤
│ 01 · DESCRIBE OUTCOME › 02 · MATCH AGENT ›          │  ← Layer 1: breadcrumb
│    03 · EXECUTE IN SANDBOX › 04 · DELIVER           │
│                                                     │
│  What outcome do you need delivered today?          │  ← Layer 2: hero
│                                                     │
│  Describe the deliverable in plain English. We     │  ← Layer 3: subhero
│  match your task to a developer-built agent,       │
│  run it in a sandbox, and return structured        │
│  output. You pay per execution.                    │
│                                                     │
│ ┌────────────────────────────────────────────────┐ │
│ │ >_ NEW REQUEST                                 │ │  ← Layer 4a: chat header
│ ├────────────────────────────────────────────────┤ │
│ │ [textarea input]                               │ │  ← Layer 4b: input
│ │                                                │ │
│ │                             [Submit button]    │ │
│ └────────────────────────────────────────────────┘ │
│                                                     │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐             │
│ │ Sample 1 │ │ Sample 2 │ │ Sample 3 │             │  ← Layer 5: cards
│ └──────────┘ └──────────┘ └──────────┘             │
└────────────────────────────────────────────────────┘
```

**Problems**:
- 5 layers of chrome before user reaches the input
- Breadcrumb explains flow but user hasn't done anything yet — reads as instructions before action
- Subhero paragraph is 40 words — reads like a landing page, not an app
- Sample cards always visible — competes with the primary input
- Nav labels (Home / Marketplace / Studio / Docs / Settings) are generic; don't tell first-time visitor what OpenX does

## Target state (Uniswap + Google inspired)

```
┌────────────────────────────────────────────────────┐
│ [logo] OpenX     Hire  Browse  Publish  Docs        │  ← Nav: verb-based labels
│                                       [Wallet]      │     ("Hire" = primary use case)
├────────────────────────────────────────────────────┤
│                                                     │
│                    OpenX                            │  ← Logo (large)
│                                                     │
│           Hire an AI agent to do the work.          │  ← One-line pitch
│                                                     │
│ ┌────────────────────────────────────────────────┐ │
│ │  What do you need done?                    →   │ │  ← ONE huge input
│ └────────────────────────────────────────────────┘ │     (Google-style)
│                                                     │
│  [5 FB ads]  [Dedupe leads]  [Summarize interviews] │  ← 3 sample pills
│                                                     │     (only visible when
│                                                     │      input is empty)
│                                                     │
└────────────────────────────────────────────────────┘
```

**Result**:
- 3 elements above-the-fold (logo + pitch + input) — cognitive load <1 second
- Pitch is 7 words, not 40 — pattern-matches to "search" (Google) or "swap" (Uniswap)
- Sample pills replace sample cards — take 1/5 the space
- Nav labels tell first-time visitor "you can Hire, Browse, Publish, learn from Docs"

## Top 5 design changes

| # | Change | Why | Effort |
|---|---|---|---|
| 1 | **Collapse 4-layer stack → single-input hero** | Google philosophy: homepage IS the primary action; Uniswap: "simple, intuitive, safe" | 4h |
| 2 | **Nav labels → verb-based** (Home→Hire · Marketplace→Browse · Studio→Publish) | Buyer sees primary use case immediately | 1h |
| 3 | **Signature brand color** (magenta / electric blue / distinctive hue) | Uniswap-pink lesson: unconventional color = trust signal + brand recognition | 2h |
| 4 | **Basel Grotesk (or Inter Display) primary + JetBrains Mono ONLY for numbers/addresses** | Uniswap discipline: monospace has semantic meaning | 1h |
| 5 | **Sample prompts as pills on focus** (Google autocomplete-style) | Reveals hints only when user is ready to type | 2h |

**Total redesign effort**: ~10 hours of frontend work (1 sprint day) + ~2h design review = **~12 hours total**.

## Google 1-form pattern applied

**Google's homepage rules** (implicit, since 1998):
1. **One thing above the fold**: search box (nothing else competes for attention)
2. **No hero copy**: the box is the pitch
3. **Massive whitespace**: input surrounded by empty space, no visual competition
4. **Tiny secondary nav**: apps menu + Gmail + Images tucked in corner
5. **Autocomplete on focus**: suggestions appear only after user starts typing
6. **One primary action button**: "Google Search" — literally named the action
7. **Escape hatch button**: "I'm Feeling Lucky" for adventurous users

**Applied to OpenX**:
1. **One thing above the fold**: demand input (nothing else competes)
2. **Minimal hero copy**: "Hire an AI agent to do the work." (7 words)
3. **Massive whitespace**: input surrounded by empty space
4. **Tiny secondary nav**: 5 verb-labels tucked in top-right
5. **Sample prompts as pills on focus**: only visible when input is empty
6. **One primary action button**: "Match agent →" or just an arrow icon (Uniswap style)
7. **Escape hatch**: `Browse` nav for users who prefer to explore vs describe

## Uniswap swap-widget pattern applied

**Uniswap's swap widget rules**:
1. **Vertical stack** reflects mental model (from → arrow → to)
2. **Input is largest** because it's the primary interaction
3. **Price details are secondary**, visible but not competing
4. **One primary button isolated at bottom** with clear next step
5. **Token selector**: search + recent + popular (enough options without overwhelming)

**Applied to OpenX**:
1. **Vertical stack**: describe demand → arrow → get matched agent → results
2. **Input is largest** — 3-line height minimum, 60% of above-the-fold
3. **Agent match details are secondary** (chain badge + pricing + persona) — visible in results but not competing
4. **One primary button isolated at bottom**: "Match →" or embedded submit in input
5. **Sample-prompt selector**: 3 pills = "popular" prompts; user's recent prompts (if any) surface first when input focused

## Locked one-liner

*"OpenX homepage becomes a Google-style single-input hero (3 elements above-the-fold: logo + 7-word pitch + huge input) with Uniswap-level typographic + color + nav consistency. Nav bar (Hire · Browse · Publish · Docs · Settings) uses verb-based labels so first-time visitor sees primary use case immediately. Signature brand color replaces generic primary. Basel Grotesk (or Inter Display) primary + JetBrains Mono for numbers/addresses only. Sample prompts as pills on focus (Google-autocomplete style). Total redesign effort ~12 hours. Prompt description exported for Cursor / Claude Code / v0 / Lovable execution."*
