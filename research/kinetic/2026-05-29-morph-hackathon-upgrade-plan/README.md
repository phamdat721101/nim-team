# Session — Kinetic Morph Hackathon Upgrade Plan

**Date:** 2026-05-29 (Friday)
**Topic:** [Kinetic](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** Direct repo audit of `/Users/phamdat/initia/signal/` + signal-* knowledge-base search + cross-read with Morph research session ([`../../morph/2026-05-29-hackathon-and-ecosystem/`](../../morph/2026-05-29-hackathon-and-ecosystem/))

## Sources

- **Repo:** `/Users/phamdat/initia/signal/` (read May 29)
  - `README.md`, `docs/MORPH-DEPLOY.md`, `docs/PROPOSAL-Kinetic-WorldCup-Wedge.md` (recent strategy doc)
  - 40+ Python backend modules including `morph_payment.py`, `x402_payment.py`, `x402_settler.py`
  - `contracts/src/SomniaAgentMarket.sol` + Initia EVM contracts
- **Live URLs:** `https://ai.overguild.com`, `https://ai.overguild.com/morph-api`, `https://ai.overguild.com/.well-known/morph-skill.json`
- **Knowledge bases queried:** `signal-backend`, `signal-frontend`, `signal-contracts`, `signal-docs`, `signal-agentic-research`
- **Cross-input:** [`../../morph/2026-05-29-hackathon-and-ecosystem/`](../../morph/2026-05-29-hackathon-and-ecosystem/)

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-current-product-audit.md`](./01-current-product-audit.md) | What Kinetic actually ships today: 3 card types, 5,816 resolved predictions @ 60.8%, 8 paid x402 routes, 3 rails (Base/Morph/X Layer), live Skill Hub manifest, Uniswap v4 hook. Honest one-liner: "agentic-payments product mis-marketing as v4 card game." | 9 min |
| 2 | [`02-morph-fit-map.md`](./02-morph-fit-map.md) | Track-by-track scoring (1–25 axes ×5). Track 5 = 25/25 bullseye. Maria Reyes Cebu OFW persona invented. Secondary remittance frame. Track 5 = the open Morph slot with no live partner. | 8 min |
| 3 | [`03-gap-analysis.md`](./03-gap-analysis.md) | Per-rubric gap analysis with effort hours: Technical 9h, Use Case 10h, UX 7h, Innovation 2h, Demo 8h, Build-in-Public 3h. Total ~39h. Highest-leverage gap = the 2-min video. Things Kinetic already has (don't redo). Risk register. | 8 min |
| 4 | [`04-upgrade-plan.md`](./04-upgrade-plan.md) | Concrete shipping schedule (Block A=8h today, Block B=4h tomorrow, Block C=6h weekend). Code changes (5 small diffs). Scope discipline (NOT do list). Score projection: 74 → 95. The hackathon is the interview, not the prize. | 10 min |
| 5 | [`05-submission-strategy.md`](./05-submission-strategy.md) | Copy-pasteable artifacts: 200-word write-up (198 words), 2-min video script, 6 build-diary post templates, README replacement, submission form mapping, accelerator pitch skeleton, 18-item pre-submit checklist. | 12 min |

**Recommended reading order:**
- If executing the plan: read 04 → 05 first (action). 01–03 are appendix.
- If briefing someone: read 02 (fit map) → 04 (plan).
- If skeptical Kinetic can win: read 01 (audit) → 03 (gaps).

## Headline takeaways

1. **Track 5 (x402 Agentic Payments) is the lane.** Score: 25/25. No competition.
2. **Kinetic already has the hard parts.** Three live rails, Morph Rails deployed, Skill Hub manifest, 5,816 resolved predictions. The work is repositioning, not rebuilding.
3. **~39 hours of focused work** to go from 74/100 baseline to 95/100 ceiling. 18 hours if 2-person parallel.
4. **The single highest-leverage artifact = the 2-min video.** It's what judges rewatch.
5. **Maria Reyes persona** (Cebu OFW, ₱18,000/mo, can't afford $24K/yr Bloomberg signals) anchors the PH/SEA story without inventing new product.
6. **The dual-revenue framing** — agents pay so retail rides free — is the differentiated narrative.
7. **The accelerator intro call is the real prize**, not the $1,200 grand prize cash.

## Open follow-ups

Carried over to the topic-level [Kinetic README](../README.md):

- Submission deadline timing confirmation.
- Person A/B assignment.
- BGB integration scope.
- Tagalog UI ship/defer.
- v4 hook content placement in repositioned README.

## Cross-references

- **Morph topic** — the entire ecosystem context this plan is built against. See [`../../morph/2026-05-29-hackathon-and-ecosystem/`](../../morph/2026-05-29-hackathon-and-ecosystem/).
- **n-payment topic** — Kinetic's agentic-payments thesis aligns with n-payment SDK. See [`../../n-payment/2026-05-27-sdk-and-hackathons/`](../../n-payment/2026-05-27-sdk-and-hackathons/).
- **Source code:** `/Users/phamdat/initia/signal/`

## How this session was produced

```
Repo directory read + signal-* knowledge-base searches
   ↓
Morph research session as primary input (the rubric to score against)
   ↓
5 markdown files in increasing actionability (audit → map → gaps → plan → templates)
   ↓
This README — session index
```
