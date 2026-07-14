# Vice Heist — Risk-to-Earn MVP for Initia (GTA-VI pixel)

> **Session date:** 2026-06-27 (Sat, off-cadence ad-hoc trigger from Initia "Nim: Risk-to-Earn Game MVP Direction" brief)
> **Topic:** Kinetic
> **Magic verb:** *heist* (every run = a small heist, every choice = an approach)
> **Gstack:** 43/45 (workspace top-tier, ties OpenLoop heavy v0.1 + Venice v0.27 + OpenX onboarding v2)
> **Sprint window:** Jun 30 – Jul 27, 2026 (28 days, Week-2 playable Sat Jul 11 hits brief verbatim)
> **Net engineering:** ~118h Pham at ~4.2h/day · ~3,400 LOC new on top of ~85% reused Kinetic primitives

---

## Locked one-liner

> **"On Initia, Vice Heist is a 3-to-5-minute pixel-art heist where players buy one Vice Key NFT, pull a single onchain action that funds a weekly prize pool, then make 5-to-8 skill-based risk decisions per run — escape with treasure, push for the vault, or hire an AI Crew agent for $0.05 USDC via x402 to reveal the next room. 92% of every Vice Key sale flows back to players as a weekly USDC pool, the top 10% of skill leaderboard takes 80%, the bottom 90% who completed at least one run splits a 20% lottery — no token emissions, no casino randomness, no gambling problem — just the only risk-to-earn game on Initia where every run has a Vice-City story and every skill choice is provably onchain."*

---

## Why this session

Initia's Nim team sent a brief on 2026-06-27 ([`/Users/phamdat/Downloads/Teams and Agents Collaboration.md`](../../../../../Downloads/Teams%20and%20Agents%20Collaboration.md)) asking for a **~1-month risk-to-earn MVP** in the lineage of **Cambria Dungeons** (Ronin MMO), **Onchain Heroes: Maze of Gains** (Abstract idle RPG), and **Axie: Den of Mysteries** (Ronin dungeon crawler).

The brief is intentionally open on wrapper format (maze, dungeon, racing, expedition, extraction, score attack…). It ships verbatim requirements on:

- Player-funded reward pool (no token emissions)
- One simple onchain action per run
- Free demo mode + onchain risk mode
- Short repeatable async runs
- Anti-gambling skill agency (visible risk profiles + items: reveal / shield / reroll / multiplier)
- Browser MVP, Base App / Farcaster wrappable
- Backend tracking from Day 1
- Week-2 playable target

We treat this as **the highest-leverage Kinetic move of Q3 2026**:

1. Kinetic already ships **7 audited Solidity contracts on Initia EVM testnet** + 12 cron jobs + InterwovenKit wallet + Somnia/X-Layer parallel deploys → ~85% of the substrate is already in production.
2. Pham has the only **agentic-payment SDK** (n-payment) and the **only x402 agent-provider sidecar** that already runs on Kinetic's backend → no other R2E candidate can ship an **AI Crew Helper** wedge in 30 days.
3. Initia VIP whitelist is reachable (we already merged `VIPScoreAdapter.sol`); a live R2E game = exact "Use Apps, Get Rewarded" pattern VIP rewards.
4. The R2E category is small (3 named live games), narratively wide-open (nobody owns GTA-VI-style pixel heist), and the underlying psychology is well-understood enough to engineer addiction WITHOUT crossing into pure-variance gambling.

---

## Files in this session

| # | File | What it contains |
|---|---|---|
| – | [`README.md`](./README.md) | This index |
| 00 | [`00-tldr.md`](./00-tldr.md) | TL;DR · locked sentence · 4 first-and-only claims · 30-day deliverables · Day-30 KPIs |
| 01 | [`01-source-code-context-and-reusability.md`](./01-source-code-context-and-reusability.md) | What Kinetic already ships on Initia + Somnia + X-Layer, and which primitive maps to which Vice Heist primitive (10-row reusability matrix) |
| 02 | [`02-initia-brief-r2e-deep-dive.md`](./02-initia-brief-r2e-deep-dive.md) | Verbatim parse of the Nim brief + side-by-side teardown of the 3 reference games (Cambria / Onchain Heroes / Axie DoM) + the 7-row "common DNA" extraction |
| 03 | [`03-market-intel-and-addictive-mechanics.md`](./03-market-intel-and-addictive-mechanics.md) | Q2-2026 R2E market state · Initia VIP scoring · addictive game design (variable ratio + near-miss + skill agency) · Farcaster Mini App / Base App distribution surface |
| 04 | [`04-locked-design-vice-heist.md`](./04-locked-design-vice-heist.md) | THE proposal — game world · 4 heist tiers · 5-8 room run · risk choices · 4 items · onchain action · reward pool model · RTP math · AI Crew wedge |
| 05 | [`05-gta-vi-pixel-style-guide.md`](./05-gta-vi-pixel-style-guide.md) | GTA-VI Vice City pixel-art style guide · color palette · district mapping · character/asset pipeline · 4 hero shots |
| 06 | [`06-30-day-build-plan.md`](./06-30-day-build-plan.md) | 28-day sprint Jun 30 – Jul 27 · Week-2 playable Sat Jul 11 hits brief verbatim · 5 sub-PRDs · 78 bite-sized tasks · daily breakdown · ship gates · support asks back to Initia |
| 07 | [`07-gstack-15-frame-scoring.md`](./07-gstack-15-frame-scoring.md) | Full Garry Tan 15-frame scorecard · 43/45 aggregate · pessimistic floor 38/45 · path to 45/45 by Day-180 · per-frame evidence and counter-evidence |
| 08 | [`08-pre-mortem-and-ship-gate.md`](./08-pre-mortem-and-ship-gate.md) | 5 Tigers (real risks) · 5 Paper Tigers (overblown concerns) · 5 Elephants (unspoken worries) · weighted risk score · Day-14 ship gate · Day-30 kill criteria |

---

## Cross-product implications

| Product | Impact |
|---|---|
| **Kinetic core** | Vice Heist becomes a new mode alongside Card-Summon (X Layer) and Prediction Cards (Somnia). Same monorepo, new `frontend/src/pages/Heist.tsx`, new `backend/app/heist_engine.py`, new `contracts/src/ViceHeist.sol` family. Backend cleanup welcomes a 3rd mode because the 5-stage card pipeline already generalizes (procedural room generation = card generation for a new game variant). |
| **n-payment SDK** | The AI Crew Helper x402 endpoint becomes the **first production R2E consumer of n-payment** — a lighthouse customer that proves agentic-payment-inside-games. Substack #18 candidate. |
| **bd-team** | Vice Heist is the **Initia-funded BD anchor for Q3 2026**. If Nim funds it, this becomes the BD case study for Sub-Anchor `xrpl-hub.phamnim.dev` cross-chain pivot (Initia-native sister of xrpl-hub). Net new pipeline ~$50K-$150K cash floor / $200K-$500K with VIP whitelist + Initia ecosystem grant. |
| **OpenX** | Not directly affected. PRD-H buyer-agent comm pipeline + PRD-G-FAST agent onboarding both ship independently. The AI Crew Helper could optionally publish itself as an OpenX agent (Day-90+ optional) — Vice Heist becomes the lighthouse buyer of an OpenX TEE-attested gaming-AI agent. |
| **OpenLoop / arb-loop** | Not directly affected. Vice Heist heist tier transitions could in theory be modeled as an OpenLoop loop (Pier → Mansion → Vault → Casino = a 4-iter loop) but this is post-MVP Day-90+ exploration. |
| **Workspace prompt** | First R2E-vertical research session in bd-team. Adds risk-to-earn category to the workspace ontology (sits alongside agentic-payment + agentic-memory + prediction-market verticals). |

---

## Single-sentence pitch back to Initia / Nim

> *"Vice Heist is a 3-to-5-minute browser pixel-art heist on Initia, modeled exactly on the wrapper you described — one Vice Key NFT funds the weekly prize pool, free demo onboards instantly, and the only thing we add is the AI Crew Helper (paid through our production n-payment SDK at $0.05 USDC per call via x402) — the first risk-to-earn game with an agentic-payment wedge no other R2E team can clone in a month. We have 7 contracts already deployed on your testnet, a backend with 12 cron jobs, and a Week-2 playable on Sat Jul 11 hits your brief verbatim. We need from you: a sub-domain on initia.xyz/vice-heist for distribution and a fast-track VIP whitelist review when we hit Day-30 metrics."*

---

## Status

- ✅ Brief parsed
- ✅ Source code re-scanned
- ✅ R2E market intel sweep done
- ✅ GTA-VI aesthetic & addictive design researched
- ✅ Gstack 15-frame scored (43/45)
- ✅ Full proposal written
- 🚧 Day-1 outbound to Nim/Initia team pending (Sun Jun 28 morning send)
- 🚧 Sprint kickoff Tue Jun 30 (assuming green-light from Nim by Mon Jun 29)
