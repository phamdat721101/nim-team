# 02 — The other three order-filling niches, checked

## Niche 2: UniswapX orders after their reserved window (Base)
- From the census sample ([evm/uniswapx.json](../2026-11-13-one-dollar-flash-strategy-census-four-chains/evidence/evm/uniswapx.json)): 4 of 50 Base fills (8%) over 207 min came after the exclusive window, about 1.2/h, 5–6 s after creation. Arbitrum: 0 of 50.
- **Who filled them (verified from transactions):** not the reserved filler `0xbeef…`.
  - One went to `0x9b82…a9` (itself an exclusive filler on other orders).
  - **Three went to `0xabc1…0202`** (EOA `0x6b6a…a23a`), paying **0.07–0.13 gwei priority tips**.
- **Verdict:** late orders really are open, but already contested by tip-bidding bots. These fills are atomic through `executeWithCallback`, so they need no inventory, but you need filler access to the order stream. Expect about 1/h at cents to low dollars, less once you count lost-race gas. Useful as a pipeline test, not as income.

## Niche 3: Quoting Robinhood stock tokens
- **Demand proxy:** the SPY/USDG v4 cluster alone did 1,336 swaps / ≈$760k in one hour, with retail trades of $160–940 ([Nov-12, 03](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md)). So stock-token order flow exists.
- **Missing piece:** no RFQ/intent venue on Robinhood was observed routing stock-token orders to outside quoters. UniswapX open orders on 4663 are empty, as they are everywhere because orders are private. Across routes on Robinhood carry only ETH, WETH, USDC and USDG.
- **Verdict:** unproven. The next step is finding out whether any aggregator or RFQ system on Robinhood accepts third-party quotes. If none does, this "niche" reduces to the backrun lane already measured at ≈$2/h.

## Niche 4: Stale deBridge orders
- 3,146 orders in `Created`, median age 15.2 days. The best positive margins were $2–4 absolute ([prior hunt](../2026-11-12-zero-capital-flashloan-strategy-map/07-profit-resource-inventory-and-intent-hunting.md)).
- **Verdict:** a trap. The orders are stale because filling them doesn't pay. Not re-measured.
