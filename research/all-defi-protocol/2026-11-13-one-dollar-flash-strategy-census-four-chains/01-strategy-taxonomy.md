# 01 — Taxonomy: which strategies can run on $1 plus flash loans

A strategy fits "$1 + flash loan" only if **the whole trade settles inside one transaction**. Borrowed money must come back before the transaction ends, so the only out-of-pocket cost is gas (including gas on lost races, because a reverted tx still pays).

| # | Strategy | One-tx atomic? | Flash-able with no inventory? | Main edge source | Measured in |
|---|---|---|---|---|---|
| A1 | Cross-venue / triangular DEX arbitrage | yes | yes | Price gaps > summed fees | [02 §DEX](./02-measured-census.md#dex-arbitrage) |
| A2 | Backrun a large swap (event-triggered A1) | yes | yes | Gap created by one retail trade | [Nov-12](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md) |
| B1 | Lending liquidation (Morpho, Aave, Compound absorb, Fluid, Euler, Moonwell, NAVI, Suilend, Scallop, AlphaLend) | yes (liquidate → swap collateral → repay) | yes; Morpho's `onMorphoLiquidate` callback removes the need for a flash loan | Protocol liquidation incentive | [02 §Liquidations](./02-measured-census.md#liquidations) |
| B2 | Oracle-update backrun (B1 timed to the feed update) | yes | yes | Being first after the price changes | [02 §Oracle timing](./02-measured-census.md#oracle-timing) |
| B3 | Compound v3 `buyCollateral` (protocol sells absorbed collateral at a discount) | yes | yes | storeFront discount | [02 §Compound](./02-measured-census.md#compound-v3-buycollateral) |
| C1 | PSM / NAV redemption arbitrage (instant mint and redeem at a contract rate) | only if both legs are instant | yes | DEX vs contract rate | [02 §NAV](./02-measured-census.md#nav--psm--lst-redemption) |
| C2 | LST mint-or-redeem vs DEX | only where unstake is instant | yes | DEX vs NAV | same |
| D1 | Intent filling with callback (UniswapX `executeWithCallback`) | yes | yes; the reactor sends the input before the output is required | Dutch-order decay | [02 §Intents](./02-measured-census.md#intents) |
| D2 | Bridge-intent relaying (Across etc.) | **no**: repayment arrives later on another chain | no (needs inventory) | — | [prior lesson](../../../.nim/lessons.jsonl) `intents-cannot-make-async-legs-atomic-20261112` |
| E1 | Funding / basis / perp arbitrage | no (positions span blocks) | no | — | excluded |
| E2 | Prediction markets, directional leverage | no | no | — | [hit-trade 03](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/03-one-dollar-to-five-thousand.md) (negative EV) |
| E3 | JIT liquidity around a swap | needs ordering guarantees (bundles) none of these chains sell publicly | no | — | excluded |
| E4 | Leverage looping on $1 | yes, but $1 × leverage is still about $1 | n/a | — | excluded (no edge) |
| X | Sandwiching / front-running users | — | — | harms users | **excluded on purpose** |

Every flash-able row (A, B, C1, D1) was measured on every chain where it exists.
