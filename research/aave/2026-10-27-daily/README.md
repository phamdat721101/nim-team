# Aave Daily Research — 2026-10-27

> Off-cadence ad-hoc trigger (user-requested "research all latest things about defi lending," run alongside Morpho and Clearpool/Cicada same session). No prompt upgrade this session — both new signals fit cleanly under existing Rules #03/#04.

## Contents

| File | Covers |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | 2 new signals (Sentora V4 curated Hub, V3.8 flashloan-excluded reentrancy guard) + sustained items + metrics delta vs Oct 25 |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | Delta build moves on top of the Oct 25 13-product matrix |
| [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) | The reusable daily prompt, unchanged at v1.01 |

## Headline takeaways

1. **Sentora is the first external operator of a V4 Liquidity Hub** (RLUSD/PYUSD/OUSD/kBTC markets, Oct 22), with Aave DAO keeping a 48h risk-change timelock and 50% revenue share — a live template for "curator rents Aave's rails."
2. **V3.8's proposed reentrancy guard explicitly excludes flashloan entry points**, so flash-loan-triggered liquidations and our own executors' callback pattern should survive the upgrade — pending a final-ABI re-check once it leaves ARFC.
3. **AAVE price continues falling** (7d range $132.43–$160.35) while V4 TVL triples its DeFi ranking in 30 days (#71 → #25) — growth and token price are diverging.

## F2 Gstack

**Effective unlocks: 2** (prev 3 on Oct 25, off-cadence 2-day gap). **Grade: B+.** Both signals are primary-sourced (Aave governance threads + Aave Labs statements via secondary coverage), but this was a read-only news/governance sweep with no live MCP/RPC probe, so chain-state facts (tool count, `get_chains`) were not re-verified today.

## Locked sentence

*"Aave's Oct 22 Sentora Liquidity Hub is the first live proof that a third party can operate risk-managed V4 markets (RLUSD, PYUSD, OUSD, kBTC) inside Aave's governance guardrails while splitting revenue with the DAO — the exact 'curator rents the rails' pattern our own policy-layer ambitions should study — while the proposed V3.8 reentrancy guard deliberately preserves the flashloan-callback path our own executors depend on, and AAVE's price keeps falling (7d range $132–$160) even as V4 TVL quietly triples its DeFi ranking in 30 days."*
