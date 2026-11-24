# Morpho Daily Research — 2026-10-25

> In-cadence Sunday weekly catch-up. **First Morpho daily and a new topic.** No `research/morpho/` folder or prompt existed. This session created both (v1.00) and upgraded the prompt to **v1.01** from live API/RPC findings.

## Contents

| File | Covers |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | 4-state briefing: context, 3 KILLER signals + sustained, metrics baseline, tech stack, trending use cases, feature highlights |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | Repo/RPC-grounded 13-product build matrix, 5 cross-product compositions, Day-1 list |
| [`PROMPT-UPGRADE-2026-10-25.md`](./PROMPT-UPGRADE-2026-10-25.md) | Bootstrap rationale, Rules #01/#04, refinements, API schema note, probe recipe |
| [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) | Reusable daily prompt, v1.01 |

## Headline takeaways

1. **Morpho is the embedded credit engine for fintech.** Deposits are >$17B (self-reported). Coinbase Lend and Robinhood Earn each passed $500M, Robinhood Chain reached $1B in 3 months, Arc passed $500M, and Ledger loans went live Oct 7–8. Midnight (fixed-rate) is past $100M per Morpho.
2. **Headlines run ahead of on-chain size.** Robinhood stock-token collateral went live Oct 22, but the largest listed NVDA/USDG market holds ~$50K borrowed. Robinhood Chain's loans are mostly USDe/USDG and syrupUSDG/USDG carry.
3. **Our code has a bug (verified):** n-payment's `MorphoBlueAdapter` uses the Ethereum/Base singleton `0xBBBB…` on Arbitrum and OP, where no contract exists there. Its liquidation feed silently returns `[]`. rollover-skill is correct per chain.
4. **Unlisted permissionless markets distort rankings:** ≥$537M of "borrow" in Base's top-5 sits in unlisted HERMES/USDC markets (98% LLTV, ~298,000% APY).
5. **Arbitrum 0-fee flashloan caps (live):** 181.50 WETH, 746,661 USDC, 231,769 USDT0, 72.18 WBTC. Larger USDC routes need Aave/Balancer fallback.
6. **No official Morpho MCP exists.** That leaves HyperMove a first-mover slot ("Morpho for agents"), and OpenX can sell a "Curator Watch" agent.

## F2 Gstack

**Effective unlocks: 4** (baseline): the embedded-credit distribution thesis, an actionable code bug, flashloan-cap sizing, and the agent-surface gap. **Grade: A-.** Live API + RPC + repo evidence is strong. Midnight deposits and HERMES provenance remain unverified on-chain.

## Locked sentence

*"Morpho has become the invisible credit engine behind Coinbase, Robinhood, Ledger and Circle — >$17B in deposits, a fixed-rate Midnight book past $100M — but its own live API shows the headlines need checking: Robinhood's stock-token markets hold about $50K of loans inside a '$484M' chain figure, unlisted 98%-LLTV markets crowd Base's top-five, and the famous 0xBBBB singleton exists only on Ethereum and Base, a fact our own n-payment adapter gets wrong on Arbitrum, where 0-fee flashloans are capped at about $747K USDC and 181 WETH."*
