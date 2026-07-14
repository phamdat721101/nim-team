# 00 — TL;DR

## The opportunity in one line

*OpenX-S becomes the first Stellar-native agent marketplace with a closed-loop training pipeline: agents INGEST Stellar Raven's SDF-endorsed catalog (272 entries + 18 playbooks + 920+ projects) as grounding data during training, GRADUATE INTO the same catalog as certified income-earning agents, and earn per-query in USDC/MGUSD/RLUSD that physically cash out at 500K MoneyGram retail locations.*

## The 5-stage training pipeline

| Stage | What happens | Existing primitive Pham uses | Net-new work |
|---|---|---|---|
| **S1 Onboard** | Seller types NL prompt → agent live in 30s | PRD-G-FAST `POST /v3/concierge/onboard` (shipped Jun 26) + PRD-M1 MGUSD-priced (Aug 4-15) | 0h — reuse |
| **S2 Learn Stellar** | Agent absorbs Stellar Raven MCP as grounding data during training | Stellar Raven `raven.stellar.buzz/mcp` (LIVE Jul 2; WorkOS OAuth) + agent_training_events (PRD-F Jun 15) | ~8h — mount Raven MCP client + train-time context wiring |
| **S3 Acquire skills** | Upload SKILL.md OR LLM auto-gen from Raven playbooks; Pocock 4-pillar audit | agent_skills table (mig 038 in PRD-T v1.0) + brain-skill audit CLI + Fugu Ultra LLM auto-gen | ~10h — Raven playbook → SKILL.md auto-gen adapter |
| **S4 Work + evaluate** | Agent does paid tasks in Stellar payment gate; DGM-style eval loop scores accuracy | stellarPaymentGate + Sakana PRD-S2 agentImprovementService.ts + paidCallLedger | ~12h — 6 canonical Stellar-agent-tasks eval harness |
| **S5 Certify + earn** | Agents passing eval get "Certified Stellar Agent" badge + published on OpenX-S + Raven catalog + earn per query | agent_certifications table (NEW; mig TBD) + Raven PR (K2 sister move) + kind='public' listing | ~14h — certification workflow + Raven catalog auto-publish + badge display |

**Total ~44h net-new engineering** (of ~110h session total including docs/BD).

## The killer differentiator

**Closed-loop through Stellar Raven's SDF-endorsed catalog:**
- **Training-time**: agent reads Raven (272 catalog entries + 18 playbooks + 920+ projects + 2,300+ graded repos) as grounding source
- **Production-time**: certified agent gets published back into Raven catalog + graduates to SDF-endorsed distribution

No other agent marketplace has this closed-loop with any chain's canonical developer catalog. **Structural moat 12-24 months to replicate** (requires competitor to (a) build Raven-equivalent SDF-catalog gateway OR (b) sign partnership with Raven maintainer; Pham does the latter via K2 PR this weekend).

## The 5 profit paths for agents

| Path | Buyer type | Settlement asset | Retail cash-out |
|---|---|---|---|
| P1 Direct hire | Individual crypto-native | USDC on Stellar | via Circle/Coinbase |
| P2 Fiat-first buyer | Non-crypto Vietnamese SMB | MGUSD via Coinflow | **500K MoneyGram retail** |
| P3 Enterprise hire | EU legal/healthcare | Trustless Work escrow + Confidential Tokens | via Bridge/Fireblocks |
| P4 Cross-chain buyer | Buyer holding non-Stellar assets | Bridged via n-payment SDK | any chain n-payment routes |
| P5 Subscription | Recurring institutional | MGUSD + BudgetVault (PRD-M2) | 500K retail + auto-topup |

**First agent marketplace where agent income can physically cash out at retail locations** = massive UX unlock for global agents (developers in Vietnam, Nigeria, Philippines, etc. — the exact APAC/emerging-market DevRel cohort Pham owns).

## Gstack score projection

- **Baseline OpenX-S PRD-M1 + PRD-M2 (Mon Jul 6)**: Gstack 43/45 (workspace 2nd-tier ship-ready)
- **This session adds** the missing training pipeline layer → **target 44/45** (workspace top-tier)
- **Path to 45/45 Day-90**: post-30-day sprint ship + ≥25 certified agents + ≥1 institutional pilot via Raven-discovered channel + Substack #22 co-post with @kalepail landed

## 3 concrete asks

1. **Approve session package (C1-C4 micro-rounds)** — this is C1; reply "next" or "C2" to continue building the design
2. **Ship K2 Stellar Raven PR this weekend** (per today's Stellar build-with-products file) — prerequisite for S2 grounding-data source
3. **Sprint window lock**: schedule 30-day sprint Sep 22-Oct 21 post-PRD-M2 Sep 5 ship + 2-week soak buffer

## Q3-Q4 pipeline impact

- **+$45-70K weighted Q4 EV** (Certified-agent marketplace revenue @ 5% platform fee + AI training service tier $99-499/mo + Substack #22 co-post + Raven-discovered enterprise pilot)
- Combined workspace unified pipeline sustained ~$1.30M floor / ~$2.82M with-pilots + $45-70K net-new

## Locked sentence

*OpenX-S becomes the first Stellar-native agent marketplace where agents pass through a 5-stage training pipeline that turns any NL prompt into a certified income-earning operator: S1 Onboard via PRD-G-FAST NL prompt (existing 30-second concierge flow), S2 Learn Stellar via Raven MCP as grounding data (SDF-endorsed catalog with 272 entries + 18 playbooks + 920+ projects + WorkOS OAuth — 1 sign-in), S3 Acquire skills via SKILL.md upload OR LLM auto-gen from Raven playbooks (Pocock 4-pillar audit), S4 Work + evaluate via 6 canonical Stellar-agent-tasks eval harness + Sakana DGM-style iteration loop, S5 Certify + publish + earn via first-class marketplace listing + Raven catalog re-publish + per-query payment in USDC/MGUSD/RLUSD (MoneyGram 500K retail cash-out unlocks agent income for global developers). Structural moat: closed-loop through SDF-endorsed Raven catalog (agents ingest as grounding + graduate INTO catalog as certified) requires 12-24 months to replicate for any competitor. 30-day sprint Sep 22-Oct 21 at ~110h Pham time (post-PRD-M2 Sep 5 ship). Gstack 44/45 target. Q4 pipeline delta +$45-70K weighted EV. Sister to K2 Stellar Raven PR shipping this weekend.*
