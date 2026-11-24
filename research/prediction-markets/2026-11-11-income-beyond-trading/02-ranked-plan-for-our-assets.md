# 02: Ranked plan: which methods fit what we already have

## Our assets

| Asset | Where |
|---|---|
| OpenX (agent marketplace, x402 per query) and HyperMove (WebMCP + x402 paid endpoints) | Core products |
| n-payment SDK (x402/MPP settlement, 27 chains) | RAIL |
| Proven data pipeline: Binance 1s TWAP proxy (99/99 venue agreement), odds tables, read-only book recorder | `.nim/limitless-late-window-20261111/`, `.nim/binance-sim-backtest-20261111/` |
| Reverse-engineering and security tooling (REA, `/cso`) plus a Limitless contract inventory | [REA session](../2026-11-07-limitless-rea-profit-opportunities/README.md) |
| Vietnamese DevRel rooms (sqrDAO, APAC DAO HCMC, Superteam VN, Risein) and Substack | Workspace conventions |

## Ranking

Scored on evidence of real money, fit with our assets, capital needed, and time to first $.

| Rank | Method (catalog #) | Why it ranks here | First concrete step (local, no external write) |
|---|---|---|---|
| 1 | **Probability + book-tape feed, sold per call via x402** (2.1, 2.2, 2.3) | We already produce data no vendor has for Limitless/Base (no history API exists). The fair-value tables are validated. It is a direct HyperMove use case | Extend the recorder to continuous Limitless capture; define 3 x402 endpoints (`/fair`, `/book-tape`, `/late-window`) in the HyperMove probability-feed PRD |
| 2 | **Builder-coded prediction agent on OpenX** (1.1, 1.3) | The only A-grade path where small teams demonstrably clear $50k/yr (PolyGun, Kreo). Agents route flow, and the builder fee plus x402 pay us | Verify current Polymarket and Limitless builder-fee terms, then spec an OpenX "prediction concierge" agent: read markets, quote fair value, route orders with a builder code. **No insider-copy features** |
| 3 | **Grants + hackathons** (4.1–4.4) | Non-dilutive. Rank 1 and 2 are exactly what these programs fund (Polymarket Builders, Kalshi Builders on Solana/Base, Gate $3M) | Draft one application package (problem, demo, metrics) reusable across the 3 programs; list open hackathon deadlines |
| 4 | **Security bounties** (3.1–3.3) | Large payouts; we have the tooling. But 1,048 Polymarket findings were already submitted, so focus on newer, less-reviewed targets (UMA adapters, HIP-4 deployer contracts, Limitless fee modules) | Scope review of the Polymarket Cantina program and Limitless contracts. Static analysis only, in scope |
| 5 | **Referral + education funnel** (5.1, 5.4) | Converts DevRel reach into fee share. Polymarket referral needs $10k own volume; Kalshi is US-only | Legal check for Vietnam first. Then a Vietnamese tutorial series that teaches the tools from rank 1–2 rather than gambling |
| 6 | **Services to HIP-4 deployers / new venues** (6.3, 6.7, 3.3) | Deployers need templates, resolution ops, data and audits. We can't afford the 500k HYPE stake, but we can sell to those who can | Map HIP-4 deployers once mainnet is confirmed; package data + audit + resolution-template offer |
| — | UMA disputing (6.5) | Opportunistic: half of $750 per wrong proposal | Optional monitor built on the rank-1 data pipeline |
| ✗ | UMA proposing (6.4) | Closed: Polymarket whitelist | — |
| ✗ | HIP-4 deploying (6.1), passive capital (7) | Needs $1M–$30M capital | — |
| ✗ | MM-as-a-service with our own inventory (6.7) | Our measured adverse selection says we'd be the loser | — |

## How the top 3 reinforce each other

```
recorder data ──► x402 feed (HyperMove) ──► used by ──► OpenX prediction agent ──► builder fees
      │                                                        │
      └──────────── demo + metrics ──► grants / hackathons ◄───┘
```

## Proposal (owner approval needed before any external write)

1. Approve ranks 1–3 as the prediction-market workstream. Trading capital stays paused except the recorder-gated fade test.
2. Next session: write the probability-feed x402 endpoint spec and the OpenX prediction-agent spec (local drafts only).
3. Legal check on Vietnam before any referral or front-end aimed at Vietnamese users.
