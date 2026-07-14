# Gladium v3 — Garden Cup 🌱

> **A plant-tournament game.** You grow a plant. Every day, 3 quick taps. Every Sunday, your plant enters the Bloom Cup against 3 others. Winner's plant grows the most legendary form in the garden.

---

## The pitch in one sentence

> **You raise a plant. Water it, feed it, sun it each day. Sundays, it competes in the Bloom Cup. Best plant wins.**

That's it. That's the whole game.

## Read order

**If you have 2 minutes** → [`00-tldr.md`](./00-tldr.md). Answers red's 5 questions on one screen + a Sunday-in-the-garden walkthrough.

**If you have 10 minutes** → read `00-tldr.md` then [`01-the-game.md`](./01-the-game.md). The game in visceral detail — what a Tuesday morning feels like, what choices matter, why you'd come back.

**If you're deciding whether to ship** → also read [`02-mvp-sprint-gstack.md`](./02-mvp-sprint-gstack.md). MVP scope + 2-week sprint + Gstack 15-frame scoring + how v3 beats v2 lanista and v0.1 infra-first.

## Why v3 exists

Gladium v0.1 (Jun 29) was infra-first: AI translator agents in a bracket, TEE-attested, on-chain reputation. Red pushed back Jun 30: *"feels like AI-agent system with game mechanics added on top."*

Gladium v2 (Jul 1 AM) reframed as a Roman gladiator school with a lanista. Still too much cognitive lift — required Roman lore + trainer identity + 5-min daily minimum.

**Gladium v3 (this session, Jul 1 PM) throws out both frames and starts from what a 6-year-old understands: you have a plant, you take care of it, it competes.** Universal metaphor. 15-second daily floor. Vietnamese mobile-gaming culture LOVES farming games. Sunflower Land + Hay Day + Aavegotchi validate the primitive. The AI/crypto part runs invisibly underneath.

## What's in this folder

| File | Purpose | Length |
|---|---|---|
| [`README.md`](./README.md) | This file — doc map | ~50 lines |
| [`00-tldr.md`](./00-tldr.md) | 2-min executive summary + 5-question answers + Sunday walkthrough | ~180 lines |
| [`01-the-game.md`](./01-the-game.md) | Player POV in visceral detail: fantasy, daily loop, weekly cup, progression, hooks | ~280 lines |
| [`02-mvp-sprint-gstack.md`](./02-mvp-sprint-gstack.md) | MVP scope + 2-week sprint plan + Gstack 15-frame scoring + comparison to v1/v2 | ~260 lines |

## What's NOT in this folder (deliberately)

- Solidity contract specs → still uses `research/cross-product/2026-06-29-gladium-mvp-proposal/02-onchain-spec.md` unchanged
- Onchain gas analysis → same as v0.1 (~$0.02 per Cup)
- TEE attestation flow → same as v0.1 (Phala production infra)
- x402 payment integration → same as v0.1 (n-payment SDK)

**v3 is a game-design and player-POV proposal, not an infra proposal.** Everything infra-side stays exactly where v0.1 left it — the only thing that changes is what the player sees and does.

## Ship-or-skip decision

Read `00-tldr.md` (2 min).

**If red says yes** → sprint Jul 15-28 exactly as scoped in `02-mvp-sprint-gstack.md`. Same 2 weeks. Same ~50h Pham. Same infra.

**If red says no** → we've now tried 3 frames (v0.1 infra / v2 lanista / v3 plant). If plant doesn't land, Gladium isn't a game we should ship. Kill the product. Redirect Pham time to OpenX buyer growth + n-payment v0.30 marketplace federator.

**This is the final reframe attempt.** If plant fails, it's honest to walk away.

## Prior sessions (reference only)

- [`../2026-06-29-gladium-mvp-proposal/`](../2026-06-29-gladium-mvp-proposal/) — v0.1 (infra-first) + v2 (lanista reframe). Both superseded by v3.
- [`../2026-06-28-risk-to-earn-gaming-brainstorm/`](../2026-06-28-risk-to-earn-gaming-brainstorm/) — the original R2E brainstorm that spawned Gladium.
