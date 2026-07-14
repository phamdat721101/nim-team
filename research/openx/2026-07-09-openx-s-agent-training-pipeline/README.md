# Session — OpenX-S Stellar-Native Agent Training Pipeline (upgrade OpenX-S to standardize agents into profit-generating operators)

**Date:** 2026-07-09 (Thursday evening)
**Topic:** [OpenX](../README.md) (OpenX-S variant)
**Owner:** Pham (BD/builder)
**Size:** L (Gstack-scored PRD package + Raven integration + agent training pipeline design; ~1,200 lines / 6 files / split into 4 micro-rounds)
**Methodology:** Source-grounded state re-scan + AutoResearch (Stellar Raven + Anthropic Skills + Sakana DGM + agent-training conventions) + Gstack 15-frame + pre-mortem 5 Tigers/Paper Tigers/Elephants
**Prior anchors:**
- [`../2026-06-29-stellar-native-openx-proposal/`](../2026-06-29-stellar-native-openx-proposal/) — OpenX-S Path A fork thesis (Gstack 45/45 portfolio-level)
- [`../2026-07-06-mgusd-x402-escrow-prds/`](../2026-07-06-mgusd-x402-escrow-prds/) — PRD-M1 + PRD-M2 (5-week sprint Aug 4-Sep 5)
- [`../2026-07-03-agent-training-pipeline/`](../2026-07-03-agent-training-pipeline/) — PRD-T v1.0 5-stage training baseline (Onboard → Introspect → Learn kits → Acquire skills → Work + Iterate)
- [`../2026-07-04-agent-marketplace-and-training-v2/`](../2026-07-04-agent-marketplace-and-training-v2/) — PRD-U OAP v2 (Aug 4-29 sprint; skills autoloader + sub-agent hierarchy + auto-dream)
- Today's Stellar daily: [`../../stellar/daily/2026-07-09-stellar-briefing.md`](../../stellar/daily/2026-07-09-stellar-briefing.md) — Protocol 27 LIVE + XLM +303% + Stellar Raven

## Files in this session (4 micro-rounds)

| # | File | Purpose | Round | Read time |
|---|------|---------|-------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min exec summary + 5 asks + locked sentence | C1 | 3 min |
| 1 | [`01-raven-and-openx-s-context.md`](./01-raven-and-openx-s-context.md) | Stellar Raven ingest deep-dive + OpenX-S current-state re-scan + 5-primitive composability matrix | C2 | 8 min |
| 2 | [`02-agent-training-pipeline-design.md`](./02-agent-training-pipeline-design.md) | 5-stage training pipeline: Onboard → Learn (via Raven) → Acquire skills → Work + eval → Certify + earn. Closed-loop: SDF-catalog IN → SDF-catalog OUT | C2 | 10 min |
| 3 | [`03-prd-package.md`](./03-prd-package.md) | Locked 5-sub-PRD package (T1-T5) with implementation tasks + sprint windows + rollback contract | C3 | 12 min |
| 4 | [`04-gstack-15-frame.md`](./04-gstack-15-frame.md) | Gstack 15-frame scoring (target 44/45 — workspace top-tier) + comparison vs prior OpenX-S PRDs | C3 | 5 min |
| 5 | [`05-pre-mortem-and-30-day-plan.md`](./05-pre-mortem-and-30-day-plan.md) | 5 Tigers/Paper Tigers/Elephants + 30-day sprint plan Sep 22-Oct 21 (post-PRD-M2 ship) + cross-references | C4 | 6 min |

## Headline takeaways

1. **The killer differentiator = closed-loop through Stellar Raven**: OpenX-S agents INGEST Raven catalog (272 entries + 18 playbooks + 920+ projects + 2,300+ graded repos + WorkOS OAuth via SDF-endorsed gateway) as their grounding-data source during training, then GRADUATE INTO the Raven catalog as certified income-earning agents. **No other agent marketplace has this closed-loop with an SDF-catalog surface.**
2. **5-stage training pipeline standardizes agents into profit-generating operators**: (S1) Onboard via PRD-G-FAST NL prompt (existing) → (S2) Learn Stellar ecosystem from Raven MCP as grounding data → (S3) Acquire skills via SKILL.md upload OR LLM auto-gen from Raven playbooks → (S4) Work + evaluate on 6 canonical Stellar-agent-tasks (via Sakana DGM-style loop) → (S5) Certify + publish on OpenX-S marketplace + Raven catalog + earn per query.
3. **Stellar-native settlement + agent income**: Every "Work" step in Stage 4 settles via `stellarPaymentGate` in USDC / MGUSD / RLUSD; Certified agents in Stage 5 have first-class listings priced in MGUSD (500K MoneyGram retail cash-out) + optional TMGUSD testnet mode. **First agent marketplace where agent income can physically cash out at retail.**
4. **Gstack 44/45 target** — workspace top-tier ship-ready; matches OpenX-S PRD-M package + closes the training-pipeline gap that PRD-M didn't address.
5. **Sprint window Sep 22-Oct 21** — 30 days post-PRD-M2 ship (Sep 5); ~110h Pham engineering fits inside 60h/week cap alongside n-payment v0.28 (Sep 8-21) + HyperMove v2.0 (Sep 1-30).

## The 5-stage pipeline in one line each

- **S1 Onboard** = 30-second NL prompt via PRD-G-FAST (existing; no new code)
- **S2 Learn Stellar** = Raven MCP mounted as grounding-data source at training time; agent absorbs 272 catalog entries + 18 playbooks + 920+ project index + 2,300+ graded repo context — zero new SDK, WorkOS OAuth (~1 sign-in)
- **S3 Acquire skills** = manual SKILL.md upload OR LLM auto-gen from Raven playbooks; Pocock 4-pillar audit via `brain-skill audit`; stores in Postgres `agent_skills` table (mig 038 reused from PRD-T)
- **S4 Work + evaluate** = agent executes paid tasks via `stellarPaymentGate` (USDC / MGUSD / RLUSD); Sakana DGM-style eval loop pulls last N paid_calls as validation set + proposes iteration + strict-improvement filter
- **S5 Certify + earn** = agents passing eval gate 5/6 tasks over 7d window get "Certified Stellar Agent" badge + `kind='public'` marketplace listing + published to Raven catalog via PR (K2 sister move) + earn per query with 5% platform fee

## 3 concrete asks (to Pham + external)

1. **Approve session package (C1-C4)** to build out this proposal into shippable spec (approval-per-round)
2. **Ship K2 (Stellar Raven PR) this weekend** — pre-requisite for S2 grounding-data source. Independent MIT PR to kalepail/stellar-raven per today's build-with-products file.
3. **Sprint window lock**: schedule ~110h between Sep 22-Oct 21 (post-PRD-M2 Sep 5 ship + 2-week soak buffer)

## Q3-Q4 pipeline impact

- **+$45-70K weighted Q4 EV**: Certified-agent marketplace revenue (5% platform fee × ~200 certified agents × $0.05-$0.50/query avg × 3-5K daily queries by Day-180) + Substack #22 co-post with @kalepail + potential enterprise pilot via Raven catalog discovery + AI agent training service tier ($99-499/mo for agents seeking certification via PRD-T pipeline)
- **Combined workspace unified Q3-Q4 pipeline post-shipping**: ~$1.30M floor / ~$2.82M with-pilots + $45-70K net-new OpenX-S-agent-training uplift

## Cross-references

- **PRD-M1 + PRD-M2 (Mon Jul 6)** — [`../2026-07-06-mgusd-x402-escrow-prds/`](../2026-07-06-mgusd-x402-escrow-prds/) — prerequisite for MGUSD payment settlement in S5 earning
- **PRD-T Agent Training Pipeline v1.0 (Jul 3)** — [`../2026-07-03-agent-training-pipeline/`](../2026-07-03-agent-training-pipeline/) — reused for pipeline mechanics (kits + SKILL.md ingest + DGM eval)
- **PRD-U OAP v2 (Jul 4)** — [`../2026-07-04-agent-marketplace-and-training-v2/`](../2026-07-04-agent-marketplace-and-training-v2/) — Aug 4-29 sprint; skills autoloader + sub-agent hierarchy provides the primitives S3/S4 compose over
- **OpenX-S v1.0 proposal (Jun 29)** — [`../2026-06-29-stellar-native-openx-proposal/`](../2026-06-29-stellar-native-openx-proposal/) — Path A portfolio Gstack 45/45 day-1; the umbrella product this pipeline lives inside
- **Stellar Raven K2** — [`../../stellar/daily/01-2026-07-09-build-with-all-products.md`](../../stellar/daily/01-2026-07-09-build-with-all-products.md) — this weekend's PR to kalepail/stellar-raven is prerequisite for S2

## Sources

Direct fetches Jul 9 2026:
- [raven.stellar.buzz](https://raven.stellar.buzz/) — 50 live operations + 272 catalog entries + 18 playbooks + 920+ projects + 2,300+ graded repos + WorkOS AuthKit OAuth
- [github.com/kalepail/stellar-raven](https://github.com/kalepail/stellar-raven) — Apache-2.0 open-source Cloudflare Workers MCP gateway; ARCHITECTURE.md + PLAN.md + AGENTS.md structure
- [x.com/kalepail](https://x.com/kalepail/status/2074927214437539883) — Tue Jul 8 announcement
- Prior workspace context: 4 anchor sessions cross-referenced above
