# 2026-06-11 — Jake Brookman / CoinFund decentralized-AI thesis × cross-product upgrade

> **Session theme:** Brain-skill ingest of AI Supercycle ep 37 — Jake Brookman (CoinFund CEO) on the decentralized-AI thesis CoinFund published in Sep 2022. Apply his framework to **upgrade all 6 current products** (n-payment + OpenX + OpenLoop + arb-loop + Kinetic + bd-team) via the Gstack 15-frame lens. The single insight that reorganizes the portfolio: **harness is the missing product category**, and **co-owned trace-data → reinforcement-learned model** is the missing architectural axis.
>
> **Locked sentence:** *Jake Brookman's CoinFund decentralized-AI thesis says the supply chain of how AI products are made is going to disrupt — and the decentralizing primitive isn't compute, isn't storage, isn't rails: it's **the harness**, the layer above foundation models that collects trace data and owns the user relationship. Anthropic owns trace data today; harnesses like Hermes / OpenClaude / Claude Code don't coordinate. We have 4 nascent harnesses (OpenX queries, OpenLoop loops on Sui, arb-loop loops on Arbitrum, Kinetic prediction-cards) that should be re-framed and upgraded with one cross-cutting axis — every harness's traces feed a co-owned reinforcement-learned model, settled per-iter via n-payment SDK, with Plurales / Macrocosmos / Bittensor as routable RL backends — turning our portfolio from "marketplaces" into "the only place where the trace data accumulates into a publicly-owned model that pays its users."*

## Source

- **Brain-skill ingest:** [`_ingest/2026-06-11-www-youtube-com-watch/`](../../../_ingest/2026-06-11-www-youtube-com-watch/) — 1 chunk, 39 798 chars, full YouTube transcript
- **Title:** AI Supercycle ep 37
- **Guests:** Jake Brookman, founder/CEO of CoinFund (11-year crypto VC, now AI × decentralization focus)
- **Sponsor:** Near (near.ai)
- **CoinFund's first AI investment:** WorldCoin (Dec 2020)
- **Decentralized AI thesis published:** Sep 2022 (before ChatGPT)

## File layout (planned)

| File | Purpose | Approx lines |
|---|---|---|
| `README.md` | This index | 90 |
| `00-tldr.md` | One-screen lock — sentence + 6 insights + per-product upgrade map + Gstack 43/45 | 280 |
| `01-jake-brookman-thesis-deep-dive.md` | Synthesis of the transcript: thesis, primitives, companies named, TAM, key concepts | 280 |
| `02-decentralized-ai-ecosystem-state.md` | AutoResearch refresh on Plurales / Pearl / Macrocosmos / Bittensor / Templar / Gradient Network / Hermes / harnesses Q2 2026 | 240 |
| `03-our-products-recast-as-harnesses.md` | Re-frame: n-payment + OpenX + OpenLoop + arb-loop + Kinetic + bd-team in the harness paradigm | 280 |
| `04-six-insights-extracted.md` | The 6 insights from the transcript that re-organize our product upgrade | 240 |
| `05-per-product-upgrade-prds.md` | Per-product upgrade PRDs (6 products × 4 insights each) | 320 |
| `06-gstack-cross-product-upgrade-scoring.md` | 15-frame applied to the cross-product upgrade plan | 220 |
| `07-90-day-cross-product-upgrade-plan.md` | Week-by-week sequencing of the 6-product upgrade | 240 |
| `08-pre-mortem-and-self-review.md` | Tigers / Paper Tigers / Elephants + path 43/45 → 45/45 | 200 |

**Total:** ~10 files, ~2 400 lines.

## What this session does (and doesn't)

✅ **Does:**
- Lock the **harness category** as the new product framing for OpenX / OpenLoop / arb-loop / Kinetic
- Lock the **co-owned trace-data → RL model** as the new cross-cutting architectural axis (v0.2 add-on across all 4 harnesses)
- Identify Plurales / Macrocosmos / Bittensor / Gradient Network as the routable RL backends
- Flag Pearl-style merge mining as v0.3 cost-reduction strategy
- Flag local-LLM + sovereign-buyer-agent as v0.2 onboarding path
- Apply Gstack 15-frame to the cross-product upgrade plan
- Sequence a 90-day implementation across 6 products

❌ **Doesn't:**
- Re-write the existing OpenLoop / arb-loop / OpenX PRD packages (those stay; this session adds an upgrade layer on top)
- Build a new product (this is a cross-cutting upgrade, not a 7th product)
- Cover Anthropic / OpenAI / Google's strategy in detail (out of scope; we're focused on the decentralized side)
- Cover WorldCoin / agentic identity primitives in depth (referenced; logged for v0.3+)
- Replace the bd-team's own brain-skill rollout (that 2026-06-09 session stays; this builds on it)

## Locked design choices entering this session

| Choice | Why locked |
|---|---|
| Harness is the new product category | Jake's transcript names it explicitly; market is converging on this framing |
| Trace data → co-owned model is the architectural axis | Plurales' model-parallel training is the answer; it's the only publicly-known path that solves the "open weights = unmonetizable" problem |
| n-payment is the agentic-payment substrate, NOT a harness | Same SDK serves all 4 harnesses + bd-team; preserves the multichain rail abstraction |
| bd-team is our own internal harness | Already has brain-skill + skills + skill-chains pattern shipped; this is the internal proof-of-pattern |
| Cross-product session, not topic per product | Insight is cross-cutting; per-product PRDs are deltas, not new products |
| Sequence after OpenLoop + arb-loop sprints | Both sprints already committed; v0.2 upgrades land Q4 2026 |
| Single feature flag per upgrade per product | Standard convention |

## Source references

Internal:
- [`_ingest/2026-06-11-www-youtube-com-watch/`](../../../_ingest/2026-06-11-www-youtube-com-watch/) — primary source (this session)
- [`../../openloop/2026-06-11-prd-package-v1/`](../../openloop/2026-06-11-prd-package-v1/) — Sui-native loop marketplace v1 (the harness we'll upgrade)
- [`../../arb-loop/2026-06-11-prd-package-v1/`](../../arb-loop/2026-06-11-prd-package-v1/) — Arbitrum-native loop marketplace v1
- [`../../openx/2026-06-10-venice-privacy-ai-integration/`](../../openx/2026-06-10-venice-privacy-ai-integration/) — Venice as 3rd inference backend
- [`../2026-06-09-ai-native-upgrade-plan/`](../2026-06-09-ai-native-upgrade-plan/) — bd-team brain installation (the internal harness pattern)
- [`../2026-06-07-ai-as-employee-business-frame/`](../2026-06-07-ai-as-employee-business-frame/) — Dan Martell's frame
- [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/) — Gstack 15-frame source
- [`../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/`](../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/) — XRPL contribution loop (Tequ playbook)

External primary:
- AI Supercycle ep 37 (YouTube `jMd14Nd4fak`)
- coinfund.io (Jake Brookman's firm)
- near.ai (sponsor; userowned-AI thesis)
- pluralis.ai (model-parallel decentralized training)
- bittensor.com (subnet ecosystem; Macrocosmos 100B-param leader)
- pearl.network (merge mining for AI; CoinFund-mentioned)
- nous-research.com (Hermes harness)
- venice.ai (private-uncensorable ChatGPT; already integrated v0.27)

## How to read this session

For a **30-second read:** open `00-tldr.md`.
For a **5-minute read:** open `00-tldr.md` + `04-six-insights-extracted.md`.
For a **build read (engineer who will execute):** open `04-` → `05-per-product-upgrade-prds.md` → `07-90-day-cross-product-upgrade-plan.md`.
For a **partner pitch (Plurales / Macrocosmos / Bittensor / Pearl DevRel):** open `00-` + `02-decentralized-ai-ecosystem-state.md`.
For a **VC pitch (CoinFund tier — apply the thesis to our portfolio):** open `00-` + `01-jake-brookman-thesis-deep-dive.md` + `03-our-products-recast-as-harnesses.md`.
