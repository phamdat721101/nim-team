# 2026-06-06 — OpenX YC-Standard Pitch Deck (AI Agent Marketplace positioning)

**Topic:** OpenX
**Date:** 2026-06-06
**Slug:** yc-standard-pitch-deck
**Owner:** Pham
**Methodology:** Gstack 15-frame universal playbook (Garry Tan / YC) + AutoResearch market intel
**Trigger:** User request to reposition OpenX from "cognitive memory marketplace on Sui" (existing 14-slide deck under `fhe-ai-context/docs/pitch/`) to a **broader "AI Agent Marketplace"** narrative aligned with the YC 10-slide standard for generalist VC audiences. The headline payment story changes too: card + x402 + MPP from Tempo (instead of the existing 6-rail Sui-native crypto-only story).

## TL;DR — the locked one-liner

> **OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — pay with card, x402, or MPP from Tempo, find the right agent by chatting with our LLM concierge, and the seller publishes once with a prompt manifest + memory layer baked in. Powered by n-payment SDK (1,000+ developer downloads).**

## Why this session exists

The existing deck at `/Users/phamdat/privacy/fhe-ai-context/docs/pitch/` (14 slides, dossier score 44/45) is **technically excellent for Sui Overflow / Mysten DevRel / hackathon-judge audiences**. It leads with "cognitive memory marketplace on Sui" — narrow, deep, defensible with Walrus Memory composition.

For a **YC / generalist VC audience (Garry Tan style)**, the same product needs:

1. **Broader positioning** — "AI agent marketplace" lands with non-crypto VCs. Memory marketplace is a sub-category.
2. **Domain examples** — marketing / finance / research instead of "skills/brains/workflows on Sui."
3. **Card payment** — non-crypto buyers can pay. Crypto rails (x402, MPP-Tempo) add to it, don't replace it.
4. **LLM concierge** as the hero UX — buyers chat to find agents, not search a catalog.
5. **n-payment as the substrate** — 1,000+ npm downloads is the cleanest "developers love this" signal.
6. **YC 10-slide canonical structure** — Title · Problem · Solution · Market · Product · Business Model · Traction · Competition · Team · Ask.

This session ships that deck. The existing 14-slide deck stays in `fhe-ai-context/docs/pitch/` for the hackathon path; this one goes to investors.

## What's in this session

| # | File | Purpose |
|---|---|---|
| 1 | [`README.md`](./README.md) | This index |
| 2 | [`00-deck.md`](./00-deck.md) | The 10-slide deck — visuals + headlines + bullets + speaker notes (v2.1 — agentic-only + deepened AI-domain pain points + OpenX-managed memory framing) |
| 3 | [`01-script.md`](./01-script.md) | Read-aloud script optimized for 12-15 min YC pitch |
| 4 | [`02-gstack-15-frame-mapping.md`](./02-gstack-15-frame-mapping.md) | Frame-per-slide mapping with score targets |
| 5 | [`03-style-guide-phong-thuy.md`](./03-style-guide-phong-thuy.md) | Slide design system — Earth-element-harmonized palette, typography, layout, numerology (1998 + 1989 phong thuỷ tuned) |

## v2 → v2.1 deltas (this iteration)

Per founder feedback, three further upgrades on top of the v2 (agentic-only) baseline:

| Area | v2 (baseline) | v2.1 (this iteration) |
|---|---|---|
| **Slide 2 buyer pain** | "ChatGPT writes copy but won't research / Salesforce-OpenAI lock-in / Upwork 3 days / no way to discover" | Deepened to AI-agent-domain-specific issues: **standalone tools can't run multi-step workflows / walled-garden lock-in across providers / agent-quality is unverifiable / human freelancer is the only "discoverable" option** |
| **Slide 5 memory section** | "5-tier persistent memory layer (L1 episodic → L5 reflective)" | "**OpenX-managed agent memory (5-stage learning loop)** — sellers never run a vector database, never manage embeddings; OpenX runs the entire loop end-to-end. Each agent **automatically gets** L1 episodic capture → L2 semantic consolidation → L3 procedural bundling → L4 workflow synthesis → L5 reflective rules. After 30 days, the agent is a **compounding asset that gets smarter from every customer interaction**." |
| **Visual style** | Generic "dark slide / light slide" implied | Full design system in `03-style-guide-phong-thuy.md`: Earth-element palette (cream, taupe, gold, terracotta), typography (Cormorant + Inter), layout (symmetric/grounded), numerology adjustments ($1.5M → $1.8M raise; $99 → $98/mo premium; $25M → $23M ARR target). Tuned for founder team birth years 1998 (Mậu Dần) + 1989 (Kỷ Tỵ) — both Earth element. |

## How this deck is positioned

```
Existing 14-slide deck      →   This 10-slide YC deck
fhe-ai-context/docs/pitch/      bd-team/.../yc-standard-pitch-deck/
─────────────────────────       ──────────────────────────────────
Audience: Mysten DevRel,        Audience: YC partners, generalist
hackathon judges, Sui              VCs, growth-stage operators
Foundation grant readers
─────────────────────────       ──────────────────────────────────
Hook: "Walrus Memory             Hook: "Hire any AI agent —
remembers; OpenX                    marketing, finance, research —
monetizes the remembering"          and pay with card or crypto"
─────────────────────────       ──────────────────────────────────
Length: 14 slides, ~9 min        Length: 10 slides, ~12-15 min
─────────────────────────       ──────────────────────────────────
Lead anchor: cognitive           Lead anchor: cross-domain
memory L1→L5                        agent marketplace
─────────────────────────       ──────────────────────────────────
Payment story: 6 crypto         Payment story: card + x402 +
rails (x402, MPP, Sui-USDC,        MPP-Tempo (3 headline rails);
Stellar, XRPL, FHERC20)             6 supported total under hood
─────────────────────────       ──────────────────────────────────
Discovery story: tri-           Discovery story: LLM concierge
marketplace catalog                 chat → match → execute
─────────────────────────       ──────────────────────────────────
Frame score: 44/45               Frame score: ~42/45 (estimated)
```

Both decks share the same product. They differ only in the framing layer.

## Cross-references

- **Source codebase:** [`/Users/phamdat/privacy/fhe-ai-context/`](../../../../../../privacy/fhe-ai-context/)
  - `README.md` — public-facing product story
  - `docs/PROJECT_CONTEXT.md` — engineering snapshot, 31 surfaces lifecycle
  - `docs/USP_BRIEF.md` — product north star
  - `docs/pitch/01-positioning.md` — existing 14-slide deck slide 1
- **Existing OpenX research sessions:**
  - [`../2026-06-04-memwal-openx-deep-integration/`](../2026-06-04-memwal-openx-deep-integration/) — 8 PRDs + Gstack 44/45
  - [`../2026-06-04-cognitive-memory-marketplace-on-sui/`](../2026-06-04-cognitive-memory-marketplace-on-sui/) — Walrus Memory pivot
  - [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/) — original positioning thesis
- **n-payment substrate (the traction artifact):**
  - [`../../n-payment/`](../../n-payment/) — n-payment topic
  - [`../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/`](../../n-payment/2026-06-06-rlusd-wormhole-ntt-integration/) — latest v0.22 work
- **Gstack universal playbook:** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Read OpenX source code + docs | ✅ done | Pham |
| Read all OpenX bd-team sessions | ✅ done | Pham |
| AutoResearch agentic marketplace landscape | ✅ done | Pham |
| Gstack 15-frame scoring on YC re-framing | ✅ done — 42/45 estimated | Pham |
| Compose 10-slide deck | ✅ done — `00-deck.md` | Pham |
| Compose read-aloud script | ✅ done — `01-script.md` | Pham |
| Frame mapping + score check | ✅ done — `02-gstack-15-frame-mapping.md` | Pham |
| Verify n-payment 1000+ downloads claim | TODO before pitch (npm-stats CLI) | Pham |
| Update topic README + workspace README | ✅ done | Pham |
| Convert deck to slides (Pitch.com / Keynote / Figma) | TODO | Pham |
| Pitch to first VC | TODO this week | Pham |
