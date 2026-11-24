# 01 — Build with all products: Oct 8-9 decision week

> **Source of product truth:** refreshed 2026-10-05 snapshot (_brain/product-state.md). Missing repos get contracts only, never code claims.

## The lane

Ship a **decision-week capability registry**: two dated amendment checkpoints (Oct 8 delegation, Oct 9 batch) plus two read-only market cards (XRPN listing, ETF record week), all feeding a simulated RLUSD agent-payment demo. Nothing broadcasts until live evidence says so.

## Product matrix

| Product | Current state | Next move |
|---|---|---|
| n-payment | Live 0.31.0; XRPL/T54 surface present. | Add amendment-aware canBroadcast for Batch + delegation-key path; fail closed on stale evidence. |
| HyperMove | Live 0.1.0; WebMCP + x402. | Expose xrpl.capabilities read-only tool; simulated RLUSD payment with evidence link. |
| OpenX | Live marketplace stack. | Provenance card: triple-window timestamps + XRPN listing snapshot as task context. |
| OpenX-S | Missing locally. | Contract only; no code claim. |
| Kinetic | Missing locally. | Research artifact only. |
| openx-rollover | Live 0.1.0 read-only intel. | Add XRPN debut card + ETF-week snapshot card (source-linked, no yield math). |
| brain-skill | Missing locally. | Ingest spec: CoinPaper/Cointelegraph/CryptoBriefing URLs as secondary; amendment RPC as primary. |
| openx-builder-skill | Missing locally. | Future scaffold starts simulation-only. |
| payment-skill | Live 2.1.0; read-only vault tools. | Add amendment-status explainer tool (3 amendments, Oct 8-9 windows). |
| agent-payment | Live 3.0.0. | Policy: delegation keys usable only post-Oct-8 confirmation; Batch only post-Oct-9. |
| test-payment | Live reference app. | Fixtures: pending/enabled/stale for each of the 3 amendments + XRPN pre/post-listing. |
| openx-deep-research-analyst | Missing locally. | Evidence schema in research package only. |
| OverGuild Page | Live community portal. | Draft VI quest: amendment lifecycle + how to read a secondary timestamp vs live proof. |

## Three compositions

1. **Checkpoint-gated n-payment.** getXrplCapabilityStatus() returns per-amendment {name, window, observedAt, source, state, canBroadcast}. Batch paths require Oct-9 enabled-confirmed; delegation paths require Oct-8 enabled-confirmed.
2. **HyperMove decision-week demo.** Intent -> Oct-8/9 evidence check -> RLUSD simulation with transparent pending banner; success output is never a submitted tx.
3. **openx-rollover event radar.** XRPN listing card (473M XRP, ~300M cash, backers) + ETF card (110.49M week, 1.79B cum, issuer split) + amendment countdown card; all labeled secondary/observed.

## Day-one execution list

1. Align capability fields + freshness TTL across n-payment, HyperMove, payment-skill.
2. Read-only fixtures first; no tx code before Oct-9 evidence.
3. Schedule cron re-checks for Oct 8 21:25 UTC and Oct 9 14:12/14:46 UTC windows.

## What not to build

- Sponsor-funded Mainnet onboarding (amendment inactive).
- Delegated-key execution assuming Oct-8 outcome in advance.
- RLUSD lending/yield from reserve totals.
- XRPN/ETF analytics implying flows drive price.
