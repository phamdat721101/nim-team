# 01 — Why new LP managers keep appearing, and how they earn

## Why there are so many (inferences from this week's measurements plus public docs)
1. **Pool creation costs almost nothing now.** Uniswap v4 is a singleton: a pool is one `initialize` call. Robinhood Chain alone has **1,147,005 v4 pools** ([Nov-12 index](../2026-11-12-tokenized-stock-flashloan-ground-truth/README.md)), most from token launches.
2. **Every new token needs liquidity, and concentrated liquidity is hard for retail.** Managers sell the UX: shapes (spot, curve, bid-ask), ladders, limit orders, one-click "Stakes".
3. **Creator and community fee-sharing.** Token communities lock liquidity and route fees to holders. Delta ships a `PONS_LOCKER` and `ClaimerFactory` (fee claimers → splitter/locker) for exactly this.
4. **New chains need bootstrap liquidity.** Delta calls itself "the liquidity layer of Robinhood". Its Stakes vaults are mostly WETH/memecoin plus WETH/NVDA, TSLA and AAPL stock tokens.
5. **Fees sit on volume, not TVL.** A manager earns as long as its users' pools trade, without holding the capital itself.

## Revenue models
| Model | Who | Rate (source) |
|---|---|---|
| Cut of claimed swap fees | **Delta** Stakes and ladders | **7.5% of fees claimed** (ladder managers v8–v9; v1–v7 1%). Never from principal ([docs](https://deltaliquidity.app/docs)) |
| Fee on filled limit orders | **Delta** range orders | **1% of filled principal**; unfilled principal free. `feeBps()` = 100 on the live manager (measured) |
| Vault fee | Delta vaults (`feeBps` = 100 on all 21 vaults, measured) | 1% |
| Performance fee on vault yield | Beefy CLM 9.5%; Arrakis 10–20%; generic vaults 2%/20% | Third-party sources, not verified here |
| Rewards | Delta pays rewards in ETH, streamed over 7 days; "nothing is minted" | Docs |

The LP's own return is the pool's swap fee. So every manager's revenue is downstream of **trading volume in its pools**, the same flow a trader or arbitrageur interacts with.

## Delta's scale today (measured on-chain 2026-11-13)
- Last ~29 h of contract events: **ladder manager v9 only, 12 transactions**. Limit-order manager, vault factory, farm factory and position builder: **0 events**.
- Limit orders ever placed: **213** (`nextOrderId`); executable right now: **1**.
- Vaults: **21**, mostly tiny WETH/memecoin positions.
- Recent ladders: PONS/USDG (39 rungs, 0.3% fee; all 39 positions closed ~7.3 h later, blocks 112,551,032 → 112,810,027) and USDG/NET (8 rungs, 0.9% fee).
- DefiLlama-reported TVL: about $8.9k now, versus a September review citing about $1.95M ([search sources in README](./README.md#sources)).
