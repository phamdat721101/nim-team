# 2026-06-29 — OpenX Non-Tech Buyer Flow Upgrade (PRD-K)

**Topic:** OpenX · buyer-side UX · non-technical persona
**Trigger:** Mon Jun 29 00:41 VN — user invocation immediately after the Sun Jun 28 seller-side `openx-builder-skill` session. Buyer side is structurally under-served in workspace history (12 of 13 OpenX sessions touched seller / publishing / payment-rail axes; only 2026-06-08 AgentCash + 2026-06-22 Toku market intel touched the buyer side directly).
**Magic verb:** **hire** (Toku's verb; beats "run" / "query" / "execute" for non-tech).
**Gstack:** **44/45 locked design** (workspace top-tier; ties OpenLoop heavy v0.1 + onboarding v2 + Venice v0.27 + PRD-H v2 + `openx-builder-skill` v0.1).
**Sprint window:** **Mon Jul 13 – Fri Jul 24 2026** (12 days; sits after `openx-builder-skill` v0.1 ships Jun 29 + PRD-G-FAST + PRD-H v2 already shipped Jun 26 + 2-week buffer for production stabilization).
**Pham budget:** ~58 h engineering + ~12 h comms = **~70 h over 12 days at 5.8 h/day average**.
**Locked design:** PRD-K = 4 sub-PRDs (K1 card-to-USDC topup via Privy + Coinflow / K2 marketplace-wide credit pool layered over existing FHE billing / K3 result-delivery channels email + Zalo + push / K4 "Hire" verb + Job tracker UX).

## Source-grounded state finding (Mon Jun 29 00:41 VN)

The buyer side is **80 % built**. The home page `/` already runs natural-language demand discovery via `POST /v3/discover` (returns ranked candidates + signed bundle, public endpoint, no wallet). The free-demo tier at `/agent/[id]/run` works end-to-end with file upload + seller-async polling. PRD-H v2's `/inbox` aggregates buyer-facing messages + paid calls + task updates. The `/v4/billing/*` prepaid-balance system exists behind `FEATURE_FHE_PAY=true` (per-user × per-agent FHE-encrypted balance handle on Fhenix CoFHE).

What's missing for **non-tech buyer** to use OpenX end-to-end with no developer friction:

1. **A credit-card → USDC topup path.** Today, the buyer's only fund-in path is "have USDC on Base/Arbitrum-Sepolia in your Privy wallet" — non-tech buyers don't.
2. **A marketplace-wide credit pool** so buyers don't have to pre-fund per agent. The existing `/v4/billing/*` is per-agent-FHE which is overkill UX-wise.
3. **Result delivery off-page** (email / Zalo / browser push) for seller-async pipelines that take > 60 s.
4. **"Hire" verb + job tracker** semantics — non-tech buyers think "hire," not "POST /run."

## Files

| # | File | What it is |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | Two-screen summary + locked sentence + 4-PRD overview |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | Inventory of every buyer-facing surface; existing `/v4/billing/*` prepaid scaffolding |
| 02 | [`02-market-state-non-tech-buyer.md`](./02-market-state-non-tech-buyer.md) | AutoResearch — agentic-checkout industry stack Jun 2026, Privy+Coinflow proven pattern, Toku UX |
| 03 | [`03-current-buyer-flow-walkthrough.md`](./03-current-buyer-flow-walkthrough.md) | Click-by-click of today's flow with friction tags |
| 04 | [`04-five-personas-walkthrough.md`](./04-five-personas-walkthrough.md) | 5 non-tech personas + click-by-click + drop-off probabilities |
| 05 | [`05-gap-matrix-buyer-side.md`](./05-gap-matrix-buyer-side.md) | 14-cell gap matrix (OpenX vs Toku vs Anthropic vs Stripe Agentic vs Airwallex Airi) |
| 06 | [`06-locked-design-PRD-K.md`](./06-locked-design-PRD-K.md) | 4 sub-PRDs (K1-K4) with API contracts + Move/SQL/TS deltas |
| 07 | [`07-implementation-tasks.md`](./07-implementation-tasks.md) | ~58 bite-sized writing-plans tasks T-001 → T-058 |
| 08 | [`08-gstack-15-frame-scoring.md`](./08-gstack-15-frame-scoring.md) | 15-frame scoring → 44/45 |
| 09 | [`09-pre-mortem-and-self-review.md`](./09-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + ship-gate |

## The locked sentence

> *Today, a non-tech buyer can land on openx.so, type "translate this Vietnamese contract to English" in natural language, get a ranked agent, click "try it free" once, get a real answer in 30 seconds — and OpenX is genuinely better at the discovery step than Toku, AgentCash, BlockRun, or any other agentic marketplace because the home page IS a chat box and the result page has zero web3 vocabulary. But the moment a buyer wants to run the same agent a second time, the flow demands: connect Privy → bridge USDC to Arbitrum-Sepolia → sign EIP-3009 — three steps no lawyer, no hospital admin, no Vietnamese SMB owner, no journalist, no busy parent will ever complete. PRD-K closes the remaining 20 %: Mon Jul 13 – Fri Jul 24, ~58 h Pham time, ~3 200 LOC + 1 migration (037_buyer_credits.sql), behind `FEATURE_BUYER_CREDITS=false` master flag. K1 adds card-to-USDC topup via Privy's Coinflow adapter (already in production for Moreta cross-border payments since May 2026) — buyer pays $10 by Apple Pay, gets $10 OpenX credit. K2 layers a marketplace-wide credit pool over the existing /v4/billing/* FHE scaffolding so one topup covers every agent (no per-agent pre-funding). K3 adds email + Zalo + browser-push result delivery so buyers can close the tab while seller-async pipelines run for 2-15 minutes. K4 swaps "Run" → "Hire" verb across the buyer-facing surface and adds a `/jobs` tracker page mirroring Toku's pattern. After PRD-K ships Jul 24, OpenX is the only TEE-attested agent marketplace where a non-tech buyer can complete a paid hire end-to-end without ever seeing the word "wallet," "USDC," "x402," or "sign transaction" — and the agentic-checkout pattern Stripe Sessions 2026 just declared the consensus stack lives natively on every public agent.*
