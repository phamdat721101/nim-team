# Session — Morph Hackathon and Ecosystem deep-dive

**Date:** 2026-05-29 (Friday)
**Topic:** [Morph](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** 5-URL fetch + GitHub repo analysis + cross-cohort pattern read against existing bd-team Stellar research

## Sources

Five primary URLs, fetched in full on 2026-05-29:

| Source | URL |
|---|---|
| Hackathon blog post | https://blog.morph.network/build-in-payments-hackathon-build-what-moves-money/ |
| Morph homepage | https://morph.network/ |
| GitHub org | https://github.com/morph-l2 |
| Morph monorepo | https://github.com/morph-l2/morph |
| Morph docs repo | https://github.com/morph-l2/morph-doc |

Plus cross-references to:
- `docs.morph.network` (linked from the docs repo)
- `morph.network/accelerator` ($150M Payment Accelerator program)
- `morph-rails-hoodi.morph.network/x402` (hackathon faucet + facilitator)

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-morph-network-overview.md`](./01-morph-network-overview.md) | What Morph is technically + strategically: RVP architecture, partner stack, 6 funded domains, BGB role, GitHub footprint, content strategy | 10 min |
| 2 | [`02-build-in-payments-hackathon.md`](./02-build-in-payments-hackathon.md) | The hackathon deep-dive: 5 tracks, timeline, $3,500 prize structure, judging rubric, submission requirements, the unstated optimization function | 8 min |
| 3 | [`03-ecosystem-priorities-and-domains.md`](./03-ecosystem-priorities-and-domains.md) | What and who Morph is funding: domain ranking, pattern recognition from live partners, 6 product archetypes (incl. dark-horse "stablecoin-rails embedded in non-payment app") | 8 min |
| 4 | [`04-judging-criteria-and-scoring-playbook.md`](./04-judging-criteria-and-scoring-playbook.md) | Tactical rubric breakdown per criterion + score-projection sheet (74 → 95) + Pareto-optimal effort allocation for a 24-hour sprint | 9 min |
| 5 | [`05-build-patterns-and-stack.md`](./05-build-patterns-and-stack.md) | Engineering brief: stack defaults, 5 reference patterns (x402 endpoint, Skill Hub manifest, dual-asset checkout, sanctions check, idempotent settle), 1-line architecture description that lands | 8 min |

**Recommended reading order:** if you have 10 minutes, read just `02-build-in-payments-hackathon.md` end-to-end. If you have 30 minutes, read 01 → 02 → 04 → 05. The full hour is needed for the ecosystem priorities synthesis (file 03).

## Headline takeaways

1. **Morph is the stablecoin payments chain.** Six explicit funded domains. Anything off-thesis loses by default.
2. **Track 5 (x402 Agentic Payments) is the open lane.** No live Morph partner serves it yet → first credible builder takes the slot.
3. **Hackathon → ecosystem spotlight → $150M accelerator.** The $1,200 grand prize is incidental; the accelerator intro is the real value.
4. **The judging rubric is 55% Technical + Use Case.** Lock those two and you have the math.
5. **A 95/100 submission requires only ~24 hours of focused work** if the team applies the score-projection playbook.
6. **Reference architecture for Morph builds:** USDC + Soroban-equivalent EVM contracts + Morph Rails (HMAC) + Skill Hub manifest + Bitget Wallet + sanctions/idempotent settle hygiene.

## Open follow-ups (queued for next sessions)

Carried over to the topic-level [Morph README](../README.md):

- Morph mainnet USDC equivalent? Named accelerator alumni? BGB-as-gas integration path? Bitget Wallet co-marketing channel?

## Cross-references

- **Kinetic topic** — directly applies this Morph research. See [`../../kinetic/2026-05-29-morph-hackathon-upgrade-plan/`](../../kinetic/2026-05-29-morph-hackathon-upgrade-plan/).
- **Stellar topic** — strikingly similar SCF Demo Day pattern (audit → mainnet → spotlight → accelerator). See [`../../stellar/`](../../stellar/).
- **n-payment topic** — Morph is BD outreach target #4. See [`../../n-payment/2026-05-27-sdk-and-hackathons/`](../../n-payment/2026-05-27-sdk-and-hackathons/).

## How this session was produced

```
5 URLs fetched in parallel via web_fetch
   ↓
Cross-read against Stellar SCF research for ecosystem patterns
   ↓
Synthesis into 5 markdown files using gstack/Garry Tan voice
   ↓
This README — session index
```
