# 03 — Order filling: why big relayers win, and where a small filler can fit

> **Update (same day):** the [simulation session](../2026-11-13-order-filling-niche-simulation/README.md) shows that sub-$100 deposits are worthless (660 fills netted $5) and that profit needs about $25k of inventory plus a ≥30% win rate. Read it before acting on niche 1.

Measured 2026-11-13, about 02:20–03:30 UTC. Read-only API calls (Across, UniswapX) plus the Base/Arbitrum fill sample in [census evidence](../2026-11-13-one-dollar-flash-strategy-census-four-chains/evidence/evm/uniswapx.json).

## Why the big fillers win
| Advantage | Evidence |
|---|---|
| **Exclusivity before the public race**: they quote first, then get a private fill window | UniswapX: 100% (Arbitrum) and 92% (Base) of fills landed inside the exclusive window. One quoter `0x225a…dc17` took 31/50 on Arbitrum and 17/50 on Base. Across assigns an exclusive relayer for 3–16 s on most routes |
| **Order access**: UniswapX open orders aren't public | `v2/orders?orderStatus=open` returns `[]` on Base, Arbitrum and Robinhood; orders reach registered fillers by webhook/RFQ |
| **Inventory on every chain plus fast rebalancing** | Cross-chain fills need the output token on the destination chain; repayment arrives later on the origin chain |
| **Bonds and allowlists** | CoW solvers and 1inch resolvers need a bond or stake (known, not measured) |

You can't beat them head-on on the major routes. The openings are the corners they under-serve.

## Niches, measured

### 1. Routes with no exclusive relayer on a new chain (Robinhood) — real, needs inventory
- Across serves Robinhood: **38 routes in, 39 routes out** (ETH, WETH, USDC→USDG, USDG→USDC across 15+ chains).
- Last ~1 h of Robinhood deposits: **89 of 100 inbound and 42 of 100 outbound had no exclusive relayer**, so any relayer could race for them. All were filled.
- Inbound: 7 relayers, top 3 filled 85 (`0xbdd5…`, `0xfd03…`, `0x3943…`). Outbound: 9 relayers.
- Fees (ratio-based): median **7.3 bps in, 9.1 bps out**, p90 59–106 bps. Deposits under $100 are 48% of the count and pay 10–14 bps (≈$0.02–0.03 each).
- Inbound capacity is thinner: the max deposit **into** Robinhood is ≈$154k versus ≈$467–498k out, which suggests relayers hold less inventory on Robinhood.
- **Fit:** a small relayer holding USDG/WETH on Robinhood and USDC on one or two other chains. Not flash-able: it needs inventory (thousands, not $1) and earns bps per turnover. The edge is being present where the big relayers are thin, not being faster everywhere.

### 2. Same-chain UniswapX orders after exclusivity expires — atomic and $1-capable, but rare
- `executeWithCallback` gives the filler the input tokens before the output is due, so you can swap within one tx with no inventory.
- Base: **4 of 50 fills (8%) happened after the exclusive window**, about 1.2 per hour, 5–6 s after the order. Arbitrum: 0 of 50.
- Blockers: you need filler access to the order stream (registration). The sample doesn't show whether the late fills went to the same quoter. Expect cents to low dollars per fill.

### 3. Assets the RFQ quoters don't hold (long tail, tokenized stocks) — specialization play
- No UniswapX open orders on Robinhood (4663). Stock tokens trade through Uniswap v3/v4, Ramses, Aero and others, with 30–90 bps fee pools ([Nov-12](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/02-tokenized-stock-ground-truth.md)).
- A quoter that already tracks stock-token pools (exact quotes, `uiMultiplier`, pause/block checks) could quote pairs the generic quoters skip. Needs an RFQ integration plus a small inventory; it's unmeasured how many such requests exist.

### 4. Stale cross-chain orders (deBridge) — mostly a trap
- 3,146 orders sit in `Created` (median age 15.2 days). The best positive margins were $2–4 in absolute terms, i.e. dust ([prior intent hunt](../2026-11-12-zero-capital-flashloan-strategy-map/07-profit-resource-inventory-and-intent-hunting.md)). Stale usually means unprofitable.

## Answer for a small operator
| Niche | Capital | Expected take | Verdict |
|---|---|---|---|
| Robinhood no-exclusive Across routes | ≈$1k–10k inventory on 2–3 chains | 7–14 bps per fill, turnover-bound | **Best real niche** |
| UniswapX post-exclusivity same-chain fills | $1 (gas) + filler access | ≈1/h on Base, cents–dollars | Small; good as a pipeline test |
| Stock-token RFQ quoting | Inventory + integration | Unknown | Worth a demand check |
| deBridge stale orders | Inventory | Dust | Skip |

Not measured: Across repayment latency (sets inventory turnover), each relayer's real margin after rebalancing, CoW/1inch solver economics, and the identity of UniswapX late fillers.
