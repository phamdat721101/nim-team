# 02 — Can Nami give the flash-loan engine an instant profit? Measured answer and integration plan

## 1. Arbitrage test (Base, read-only quotes, ≈ 3 min of sampling)
For each pair I quoted a full round trip in both directions at $100, $500 and $2,000. The trip is buy on one venue and sell on the other, funded the way a flash loan would fund it.
- **Nami side:** exact `QuoterV2.quoteExactInputSingle` (`0x262E…bD0`).
- **Crypto pairs:** Uniswap v3 `QuoterV2` (`0x3d4e…76a`) for the other side.
- **Stock pairs:** the other side is the deep **Aerodrome Slipstream** pool, priced at spot × (1 − fee). That is generous to the trade, because it ignores Aero slippage.

| Pair | Reference venue (TVL) | Spot gap Nami vs reference | Round trips quoted | Positive | Best |
|---|---|---|---|---|---|
| WETH/USDC, cbBTC/USDC | Uniswap v3 0.05% | −18 to 0 bps | 48 | **0** | −$0.07 |
| NVDAc, MSTRc, GOOGLc, METAc / USDC | Aerodrome Slipstream ($0.7–1.9M; MSTRc $23.6M volume a day) | −11.7 to +17.1 bps | 72 | **0** | −$0.23 |

**Why the trades lose:**
- Fees are about 5 bps on Nami and 1.5–18 bps on Aero, and Nami has almost no depth at the current price.
- The only real gap (MSTRc, +13–17 bps) can't be traded: $100 already loses $0.94.
- Gaps are closed within seconds by the bots already trading these pools (§2 in [01](./01-what-nami-is-and-measured-state.md)).
- The docs also say an MEV-X plugin keeps arbitrage value for the protocol *(claim; plugin behavior not verified)*.

**NAMI token pools:** a few tiny Uniswap NAMI pools ($374, $36, $0.08 TVL) price NAMI 4–20% above the Nami pool. That is enough for a one-off profit of a few dollars at most, then it's gone.

## 2. Every instant-profit path, checked
| Path | Base | Robinhood | Arbitrum | Verdict |
|---|---|---|---|---|
| DEX arbitrage (Nami ↔ Uniswap/Aerodrome) | Gaps exist but are smaller than fees + depth; 0 of 120 quotes positive | No liquidity | Not deployed | ❌ for now |
| Liquidations (Nami Credit) | Not launched; designed with **no price-based liquidations** | — | — | ❌ by design |
| Launch sniping (NAMI/ogNAMI, new pools) | Anti-snipe plugin blocks trading before start and taxes early trades | — | — | ❌ blocked |
| Flash source (Algebra `flash`) | Pools too thin; Morpho/Balancer flash is 0% and deeper | — | — | Not useful |
| **Genesis LP rewards** | Up to 100k NAMI (≈ $860k at today's $8.6) to LPs until Nov 26 | — | — | **Not instant.** Needs capital × time and NAMI price risk. A flash loan can't capture points |

**Answer:** Nami has no instant flash-loan profit today on Base, Robinhood or Arbitrum. Its money right now goes to LPs over time (Genesis points), plus a little to the bots already keeping its prices in line.

## 3. What to integrate anyway (cheap, read-only first)
1. **Add Nami as a quote venue in the engine's router/scanner** (Base). Use `AlgebraFactory 0xf450…5b83` and `QuoterV2 0x262E…bD0`, with `deployer = 0x0` for default pools. Price dislocations show up on volatile days or at stock-market open and close. A $0-capital, Morpho-flash-funded Nami ↔ Aerodrome trade only needs **gap > fees + Nami slippage**, which can now be checked automatically. Log every positive quote to the miss ledger ([sentinel 05](../2026-11-13-sentinel-upgrade-log-analysis/05-sui-missed-cascade-and-four-chain-upgrade.md) U4) before arming execution.
2. **Watch the Robinhood factory** for `Pool` events. Robinhood ordering is first-come, so the first stock-token pools Nami opens there are the most likely to be mispriced against Uniswap V4 / Synthra.
3. **Watch Nami Credit's launch.** Without price-based liquidations there's no liquidation lane. Its USDC lending vault is a yield source, not an instant one.
4. **Optional, needs capital and owner approval:** Genesis LP in a stock pool with "Max Points". Size it by points per dollar vs NAMI price risk, before 2026-11-26.

Engine code wasn't changed. Steps 1–2 touch the scanner files that the Codex session also edits, so they wait for owner approval.
