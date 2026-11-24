# 00 — TL;DR: DeFi Lending Statement Tracking & Research Agent Upgrade PRD

**Locked Sentence:** By coupling The Graph’s decentralized hourly telemetry and 1inch’s multi-DEX spot divergence checking into the Canonical APSD-L v2.1 statement protocol, OpenX Portal transforms static balance accounting into an active cognitive risk control tower—enabling autonomous research agents to learn from market regimes and empowering operators with 1-Click Arbitrum deleveraging via 1inch Fusion gasless intents while strictly enforcing the 40% LTV risk ceiling.

---

## 3 Core Transformations

```
1. FROM STATIC SNAPSHOT TO DYNAMIC REGIME ENGINE:
   Before: Raw $12.5k Collateral vs $3.5k Debt (Blind to rate spikes & liquidity depth)
   After:  APSD-L v2.1 with 24h utilization volatility σ(U), kink headroom (+14%), and regime tagging

2. FROM PASSIVE OBSERVATION TO 1-CLICK ARBITRUM MITIGATION:
   Before: User sees elevated risk but must manually withdraw, find DEX routes, and pay gas
   After:  1-Click "Deleverage via 1inch Fusion" executing an EIP-712 gasless intent to pay down debt

3. FROM MONOLITHIC LOGS TO TOKEN-THRIFTY CONTEXT CARDS:
   Before: Passing 10k-40k tokens of raw blockchain logs to reasoning models
   After:  98-token Decision Context Card enabling rapid, hallucination-free capital allocation
```

---

## Deliverable Suite Summary

| Document | Purpose | Key Artifacts |
|---|---|---|
| [`01-prd-openx-portal-statement-tracking-upgrade.md`](./01-prd-openx-portal-statement-tracking-upgrade.md) | Portal UI and Gateway Sidecar PRD | Microstructure sparklines, PnL attribution card, 1-click Arbitrum rebalancing |
| [`02-prd-research-agent-skill-1inch-thegraph-upgrade.md`](./02-prd-research-agent-skill-1inch-thegraph-upgrade.md) | Agent Skill (`defi_lending_researcher.py`) PRD | The Graph client, 1inch Spot/Pathfinder client, deterministic math engine |
| [`03-arbitrum-1click-execution-and-fusion-spec.md`](./03-arbitrum-1click-execution-and-fusion-spec.md) | 1-Click Arbitrum & 1inch Fusion Technical Spec | Privy wallet flow, EIP-712 order structure, Dutch auction resolver lifecycle |
| [`04-gstack-15-frame-review-and-pre-mortem.md`](./04-gstack-15-frame-review-and-pre-mortem.md) | Garry Tan Gstack 15-Frame Quality Gate | Score: 42/42 (Grade A) + 5 Tigers (risk <= 3/15), 5 Paper Tigers, 5 Elephants |
| [`05-nim-deliver-e2e-verification-contract.md`](./05-nim-deliver-e2e-verification-contract.md) | `nim-deliver` E2E Delivery Contract | System map, 5 reverse-QA chaos vectors, test assertions, and seam logs |
