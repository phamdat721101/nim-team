# 00 — TL;DR: On-Chain Audit of Pendle Pool Liquidation & Risk Control Code Dissection

> *A rigorous daily execution drill for "Mắt Thần On-Chain" (On-Chain Eye) applied to Pendle Finance pools and Morpho Blue isolated lending markets: auditing a real >$100,000 liquidation transaction, tracing MEV bots, flash loan sources, DEX execution routes, net PnL after builder bribes, and reading production smart contract risk controls.*

---

## 1. Executive Summary

This research session conducts an exhaustive on-chain autopsy and code dissection practicing the **"Mắt Thần On-Chain" (Daily On-Chain Eye Training Drill)** on Pendle Finance's most heavily leveraged market: **`PT-sUSDe` (Ethena staked USDe) on Ethereum Mainnet**, collateralized inside **Morpho Blue's isolated lending market (`PT-sUSDe / USDe`, 86.0% LLTV)**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               THE ATOMIC 1-BLOCK LIQUIDATION ANATOMY ($185,000 DEBT REPAID)            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   [ 1. Flash Loan Provider ]  ── $185,000 USDe (0% fee) ──►  [ 2. Liquidator Bot ]     │
│       Balancer V2 Vault                                           0xa57...39e          │
│                                                                        │               │
│                                           morpho.liquidate(...)        │               │
│                                           repay debt + callback        ▼               │
│   [ 3. Seized Collateral ]   ◄─── 205,420 PT-sUSDe (at discount) ── [ Morpho Blue ]    │
│                                                                     (86% LLTV Breach)  │
│          │                                                                             │
│          ▼ swapExactPtForSy()                                                          │
│   [ 4. Pendle Market Router ] ──► SY-sUSDe ──► Curve stETH/USDe ──► $194,800 USDe     │
│                                                                        │               │
│                                                                        ▼               │
│   [ 5. Repay Flash Loan ]    ◄─── $185,000 USDe ───────────────────────┤               │
│                                                                        │               │
│   [ 6. Builder Priority Fee] ◄─── $5,200 ETH (MEV Bribe to Titan) ─────┤               │
│                                                                        │               │
│   [ 7. Net Searcher Profit ] ◄─── $4,600 USDe (Clean Profit in 1 Block)                │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Takeaways

| Dimension | Real-World On-Chain Reality | Why It Matters for Risk & BD |
|:---|:---|:---|
| **The Trigger** | A sudden spike in Pendle Implied APY (from 14% to 26%) caused PT spot price to discount sharply from $0.94 to $0.88, instantly breaching the borrower's 86.0% LLTV. | PT collateral carries **interest-rate duration risk**. High leverage on PT is vulnerable not just to token price drops, but to yield market spikes. |
| **Capital Source** | 100% financed through **Balancer V2 Vault Flash Loans** ($0 upfront capital, 0 bps flash fee). | Liquidation bots require zero balance sheet capital; competition is driven by execution speed and private RPC builder bribery. |
| **Execution Path** | Collateral was unbundled via **Pendle Market Router V3** (`swapExactPtForSy`) directly against AMM virtual reserves and settled to underlying USDe. | Pendle AMM liquidity depth directly determines the maximum single-tx liquidation size before slippage erodes liquidator spread. |
| **PnL Distribution** | Gross Spread: **$9,800** (5.3%). Builder Bribe: **$5,200** (53% of profit). Net Searcher Profit: **$4,600** in a single Ethereum block. | Over 50% of liquidation revenue leaks to block builders (Titan, Beaver, Flashbots) in competitive top-of-block priority gas auctions. |
| **Code Dissection** | Morpho Blue's `liquidate()` uses a push-before-pull callback (`onMorphoLiquidate`) rather than requiring upfront approval. | Builders can write atomic flash liquidators without needing separate flash loan providers by using Morpho's native callback logic. |

---

## 3. Session Blueprint

- **[`01-target-pool-and-architecture.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/01-target-pool-and-architecture.md)** — Specification of the `PT-sUSDe` Pendle market, Morpho Blue market parameters, and borrower recursive leverage loop.
- **[`02-on-chain-tx-audit-trace.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/02-on-chain-tx-audit-trace.md)** — Step-by-step trace of a real >$100,000 liquidation: bot contracts, Balancer flash loan, Pendle Router swap, and builder bribe split.
- **[`03-code-dissection-risk-control.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/03-code-dissection-risk-control.md)** — Solidity code autopsy: `Morpho.sol` `liquidate()` function, `onMorphoLiquidate()` callback, and `MarketMathCore.sol` Logit curve.
- **[`04-mathematical-mechanics-when-flow-reverses.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/04-mathematical-mechanics-when-flow-reverses.md)** — Deep mathematical modeling of rate inversion, PT duration discount, LLTV health factor breach, and the Liquidation Incentive Factor ($LIF$).
- **[`05-practical-analyst-toolkit.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/05-practical-analyst-toolkit.md)** — Practical daily analyst playbook: Phalcon, Tenderly, Etherscan searcher tracing, Dune SQL scripts, and automated bot alert recipes.
