# Aave v3 — liquidation census (Base, Arbitrum, Ethereum Core) · 2026-11-16 ~13:30 UTC

**Method:** fully on-chain (Aave's official API has no global borrower or liquidation feed). One `eth_getLogs` pass on each Pool collects `LiquidationCall` (7 days) and `Borrow` (borrower discovery). Every discovered borrower then gets a `getUserAccountData` multicall. Positions at HF ≤ 1.10 are broken down per reserve with `getUserReserveData`. All prices come from the Aave oracle. Script: [`evidence/aave/aave-census.ts`](./evidence/aave/aave-census.ts); full tables: [`evidence/aave/aave-summary.txt`](./evidence/aave/aave-summary.txt).

| Chain | RPC (free) | Borrower window | Borrowers checked | 7d liquidations | Last 48 h | Last 34 h | Liquidators |
|---|---|---|---:|---:|---:|---:|---:|
| Base | base-rpc.publicnode.com (50k-block logs, about 14 days of history) | 14 d | 10,100 | 248 · $2.11M | $0.997M | **$0** | 29 |
| Arbitrum | arb1.arbitrum.io (100k-block logs) | 30 d | 5,295 | 338 · $1.34M | $0.878M | **$29** | 27 |
| Ethereum (Core) | rpc.mevblocker.io (9k-block logs) | 30 d | 7,380 | 529 · $36.07M | $15.75M | **$304** | 42 |

Same regime as Morpho: a big wave from Nov 13 to 15, then essentially nothing for 34 hours.

## Live book (HF ≤ 1.10, debt ≥ $50)

- **Most of the near-liquidation debt is correlated loops**, where collateral and debt move together: Base cbETH/WETH $82M (HF 1.01–1.10, 7.5% bonus), Ethereum wstETH/WETH $1.86M and weETH/WETH $0.53M at HF 1.00–1.01. These liquidate only on an LST-rate or oracle depeg, not on a market dip.
- **Volatile collateral against stablecoin debt is thin and needs about −2% to −4%:**

| Chain | Pair | Bonus | First trigger | Debt by −3% / −5% |
|---|---|---|---|---|
| Base | WETH/USDC | 5% | **−1.9%** (ETH ≈ $1,763) | $15.4k / $21.9k |
| Arbitrum | WBTC/USDC, WBTC/USD₮0 | 7% | −3.1% / −3.2% | ~$0 / $18.4k |
| Base | cbBTC/USDC | 6% | −3.6% (BTC ≈ $61.8k) | $0 / $72k |
| Ethereum | weETH whale (single position) | 7% | −3.7% | $0 / **$1.24M** |
| Arbitrum | WETH/USDC, WETH/USD₮0 | 5% | −4.0% to −4.1% | $0 / $35.6k |
| Ethereum | WBTC/USDC (single position) | 5% | −4.9% | $0 / $123k |

## What it means for hunting
- **The Aave bonus (5–7.5%) beats Morpho's on blue chips (4.4%), but competition is heavy:** 24 liquidators on Ethereum WETH/USDC and 23 on Base WETH/USDC in 7 days. The 7-day top payouts are large one-off Ethereum fills (USDC/USDT $55k, WETH/USDC $51k, wstETH/USDT $50k bonus).
- **Best Aave targets today:**
  1. **Base WETH/USDC**, $15k from −1.9% ETH. Same trigger as Morpho WETH, so arm both together.
  2. **The Ethereum weETH whale, $1.24M at −3.7%.** One position; ~$43k bonus at a 50% close factor. Ethereum gas plus 42 competing bots make this a race only a private-orderflow bundle can win.
  3. **Arbitrum WBTC at −3.1%,** which fires together with the Morpho cbBTC wall at BTC ≈ $62k.
- **Coverage caveats:** the borrower set comes from recent `Borrow` events (14 days on Base, 30 on Arbitrum and Ethereum), so dormant older loans are missed. Ethereum Prime, EtherFi and Horizon markets are not included. Gross bonus uses current oracle prices, not event-time prices. A "?" debt column means the debt reserve read failed.
