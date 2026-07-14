# Session — Virtuals × OpenX × HyperMove: XRPL Builder Onboard Partnership Proposal

**Date:** 2026-07-09 (Thursday)
**Topic:** [Virtuals](../README.md)
**Owner:** Pham (BD/builder)
**Size:** XL → decomposed to ≤L slices (context refresh → AutoResearch → Gstack-scored proposal → deal-flow), run in sequence per [effort-sizing](../../../.claude/rules/effort-sizing.md)
**Methodology:** Source-code state re-scan ([`_brain/product-state.md`](../../../_brain/product-state.md)) + AutoResearch (ACP overview + Virtuals GitHub org + XRPL-partnership press + Joey Lau) + [Gstack 15-frame](../../../.claude/skills/gstack-review/SKILL.md) + pre-mortem + approval-gated deal-flow DM
**Prior anchor:** [`../2026-05-26-bd-brief/`](../2026-05-26-bd-brief/) — 6-week baseline

> **⚠ This session was corrected mid-run.** The first draft framed XRPL as an "empty ACP chain seat." Fresh Jul 9 research falsified that — Virtuals + T.54 + RippleX brought ACP to XRPL on 20-Mar-2026 (live). The corrected thesis (builder-onboarding + discovery layer, not settlement) is stronger and matches the "onboard XRPL builders" ask. All files below reflect the correction.

## Files in this session

| # | File | Purpose | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min exec summary + ranked theses + 3 asks + locked sentence | 3 min |
| 1 | [`01-virtuals-and-acp-refresh.md`](./01-virtuals-and-acp-refresh.md) | ACP v2 spec + the T54/RippleX XRPL-live correction + GitHub org + team + 4-state matrix | 8 min |
| 2 | [`02-integration-thesis.md`](./02-integration-thesis.md) | The 3 deal theses **ranked** + the composition + only-X | 8 min |
| 3 | [`03-prd-package.md`](./03-prd-package.md) | V1–V5 PRD (~40h Aug 4–15; no new XRPL adapter — reuse t54) + rollback | 10 min |
| 4 | [`04-gstack-and-pre-mortem.md`](./04-gstack-and-pre-mortem.md) | Gstack 15-frame (39/42) + 5 Tigers/Paper Tigers/Elephants | 6 min |
| 5 | [`05-deal-flow-dm.md`](./05-deal-flow-dm.md) | Deal-flow packet + 3-DM sequence to Joey Lau — **approval-gated, not sent** | 4 min |

## Headline takeaways

1. **The XRPL settlement seat is already filled** — Virtuals × T.54 × RippleX, live 20-Mar-2026, XRP + RLUSD via t54's x402 facilitator. Any proposal that pitches "add XRPL as a chain" is dead on arrival.
2. **The real gap is one layer up** — no human App Store, no 5-min agent-callable onboarding, no APAC builder funnel. That is precisely OpenX + HyperMove + n-payment + Pham's 4 DevRel rooms.
3. **We're already on their rail** — n-payment v0.28–0.30 ships t54 x402 (canonical) + RLUSD. Wire-compatible today; zero settlement rework. Scope shrank vs the first draft (no `virtuals-acp-adapter` needed).
4. **Ranked theses**: (1) bridge XRPL builders into ACP [primary] · (2) onboard Virtuals agents onto OpenX/HyperMove · (3) n-payment multi-chain extension beyond XRPL [phase 2].
5. **Deal-flow lead**: Joey Lau (@0xjoeylau, TG `joeylaujy`) — Virtuals DevRel who authored the ACP Job Lifecycle docs. Backup: @buildonvirtuals + a warm T.54 intro.

## The 3 concrete asks to Virtuals

1. **Docs listing** — recommend OpenX + HyperMove as the ACP builder-onboarding + discovery front-end; list n-payment as a compatible SDK alongside `acp-node-v2`.
2. **Co-run an XRPL→ACP builder onboarding program** via Pham's APAC DevRel (400K+ reach) — net-new Provider supply, zero eng on Virtuals' side.
3. **Co-marketing at Ripple Swell / Apex NYC (Oct 27–29)** — joint on-stage demo of the full loop.

## What Pham commits to ship (Aug 4–15, ~40h, MIT)

V1 `@n-payment/acp-client` · V2 HyperMove `/registry/acp` · V3 OpenX PRD-U6 Virtuals-ACP federation target · V4 live cross-ecosystem demo · V5 MIT PR to `acp-cli-demos` + Substack #22. Every item ships standalone without Virtuals' acceptance.

## Scores

- **Gstack 39/42** (F13 N/A) — workspace 2nd-tier ship-ready; path to top-tier = land the demo + ≥3 live XRPL Providers.
- **Pre-mortem 4.0/15** — ship-it with mitigations; top risk = XRPL builder-supply cold-start (seed registry with Pham's own agents first).

## Q3–Q4 pipeline impact

**+$25–40K weighted EV** (reference-partner credit + XRPL builder cohort + Swell/Apex co-marketing + Substack #22).

## Cross-references

- [`../../n-payment/`](../../n-payment/) — Virtuals = BD target #5; t54/RLUSD shipped v0.28–0.30
- [`../../openx/2026-07-04-agent-marketplace-and-training-v2/`](../../openx/2026-07-04-agent-marketplace-and-training-v2/) — PRD-U6 federation-broadcast → ACP directory
- [`../../hypermove/2026-07-08-ios-concept-error-handler-prds/`](../../hypermove/2026-07-08-ios-concept-error-handler-prds/) — v2.0 platform layer / Provider observability
- [`../../xrpl/2026-07-09-daily/`](../../xrpl/2026-07-09-daily/) — XRPL agentic-payment traction (Provider cohort)
- [`../../cross-product/2026-07-08-polystation-partnership-proposal/`](../../cross-product/2026-07-08-polystation-partnership-proposal/) — same MIT-open + reference-credit + zero-capital pattern

## Sources

Fetched Jul 9 2026:
- [os.virtuals.io/acp/overview](https://os.virtuals.io/acp/overview) — ACP v2 spec
- [github.com/Virtual-Protocol](https://github.com/Virtual-Protocol) — org repos + activity
- [livebitcoinnews.com — Virtuals brings agent commerce to XRP Ledger](https://www.livebitcoinnews.com/virtuals-protocol-brings-agent-commerce-to-xrp-ledger/) — T54/RippleX 20-Mar-2026
- [whitepaper.virtuals.io — ACP](https://whitepaper.virtuals.io/about-virtuals/agent-commerce-protocol-acp)
- X: `@buildonvirtuals`, `@0xjoeylau` (auth-walled — profile via LinkedIn `laujoeying` + docs authorship)
- Baseline: [`../2026-05-26-bd-brief/01-virtuals-bd-brief.md`](../2026-05-26-bd-brief/01-virtuals-bd-brief.md)

## Locked sentence

*"Virtuals didn't leave an XRPL seat empty — they filled it on 20-Mar-2026 with T.54 and RippleX, so XRP/RLUSD agent settlement is already live via t54's x402 facilitator; the real gap is one layer up (no human App Store, no 5-minute Provider onboarding, no APAC builder funnel), which is exactly OpenX + HyperMove + n-payment (already t54-native) + Pham's four DevRel rooms — a 2-week Aug sprint, MIT-open, Gstack 39/42, demoable at Ripple Swell + Apex NYC Oct 27–29, deal-flow DM to Joey Lau (@0xjoeylau) drafted and approval-gated."*
