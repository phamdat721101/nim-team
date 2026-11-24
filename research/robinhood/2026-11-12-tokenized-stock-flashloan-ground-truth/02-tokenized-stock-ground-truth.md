# 02 — Robinhood stock tokens: what is actually on-chain

All reads went to `rpc.mainnet.chain.robinhood.com`. dRPC was used for archive `eth_getCode`. Blockscout returned 403 to scripted requests and was not used.

## Issuance path

| Item | Value | How it was found |
|---|---|---|
| Factory | `0x4783c67b63de2b358ac5951a7d41f47a38f3c046` | HIMS creation tx `0x54a1…98e3` (block 20,950,062); SPY creation tx `0x68b3…2842` (block 48,294) |
| Deployer EOA | `0x5516b3451d4d6c9f63353fe7bc9537477ecce000` | `tx.from` of both creations, selector `0xb2670cc5` |
| Creation event | topic0 `0xd9b0c6a1…76d6`, data `(address token, string name, string symbol)` | factory logs |
| Beacon | `0xe10b6f6b275de231345c20d14ab812db62151b00` (immutable in each 283-byte proxy) | proxy bytecode |
| Implementation | `0xb35490d6f9163DE4F80d88dc75c3516eb64C5aE2` (11,614 bytes) | `beacon.implementation()` |
| Count | **212 created, 202 with supply > 0** | factory events, genesis → 112.67M ([evidence/stock-tokens.json](./evidence/stock-tokens.json)) |

Name pattern: `"<Company> • Robinhood Token"`. Examples: `Hims & Hers Health • Robinhood Token`, `SPDR S&P 500 ETF Trust • Robinhood Token`.

Largest supplies (raw tokens): AMC 501k · DJT 181k · CRCL 157k · NVDA 121k · GME 99k · HIMS 94k · SPCX 89k · MSTR 64k · … · SPY 25.7k · TSLA 11.8k.

## Implementation controls (selector scan of the implementation bytecode)

`paused()`, `pause()`, `unpause()`, `isBlocked(address)`, `mint(address,uint256)`, `burn(address,uint256)`, `hasRole(bytes32,address)`, `permit(...)`/`nonces`, **`uiMultiplier()`**, **`updateMultiplier(uint256,uint256)`**.

What these mean for flash arbitrage:
- **No permissionless mint or redeem**, so no flash-loan NAV or primary-market arbitrage. Every profitable route has to be AMM↔AMM.
- **A pause or a block can revert a whole route.** If the issuer pauses a token or blocks the executor or a pool, the atomic tx reverts, which is safe for capital but costs gas. `token-behavior` must read these directly ([04](./04-upgrade-design.md)). No token was paused at block 112,634,xxx.
- The token also emits a non-standard per-transfer event `0x37e7f0db…3802(from, to, amount, amount)` (32k on HIMS in the readable ranges). It looks like a share/UI-amount companion to `Transfer`.

## Corporate actions through `uiMultiplier`

56 of the 202 live tokens have `uiMultiplier ≠ 1` ([evidence/stock-tokens.json](./evidence/stock-tokens.json)):

| Kind | Examples |
|---|---|
| Splits | **CRWD ×4.0**, **SOXX ×3.0014**, **WEEK ×2.0062** |
| Dividends | CCL 1.0251 · PFE 1.0101 · SGOV 1.0095 · F 1.0085 · SCHD 1.0055 · LHX 1.0049 · ORCL 1.0048 · IBM 1.0047 · KSS 1.0046 · … |

The fair value of one raw token is **`P_stock × uiMultiplier`**. AMMs price raw tokens and never look at the multiplier, which is correct because value per raw token is conserved across the event. Any *reference* comparison that uses the plain stock quote is wrong: by 300% on CRWD and by about 1% on PFE. The daemon's D6 lane compares against a plain quote.

`updateMultiplier(newMultiplier, effectiveAt)` schedules the change. A pending update is a known future event. It needs inventory to trade, not a flash loan, because no atomic counter-leg reprices.

## Liquidity map

Of the 314 pools that DexScreener returned for 11 deep tokens, 95 hold at least $20k and have both sides in {stock tokens, USDG, WETH, ETH} ([evidence/stock-inventory-keyed.json](./evidence/stock-inventory-keyed.json)):

- Venues: Uniswap v4 (41), Uniswap v3 (28), Ramses v3 (8), Metric (6), Up v3 (4), Aero (3), Sushi v3 (2), Giga v3 (2), Alandale (1).
- v4 fee tiers (all 41 keys resolved): 500 ×9, 2500 ×6, 3000 ×6, 250, 350, 100 and 50000 ×2 each, 9000, 2100, 2400, 1500, 1000, 200, and **4 dynamic-fee hooked pools** (hooks `0xa0e8fb…`, `0x67d860…`, `0x66622f…`, `0x5eb87f…`).
- **SPY is a quote hub** for other stocks: QQQ/SPY $1.73M · GOOGL/SPY $745k · NVDA/SPY $712k · AAPL/SPY $502k · PLTR/SPY $318k · TSLA/SPY $255k · HIMS/SPY $176k (5 bps).
- The SPY/USDG cluster has 11 venues: v4 30 bps $2.66M, v4 5 bps $1.10M, v4 dynamic hooked $1.02M, v4 1 bps $223k, Metric $230k, Uniswap v3 $229k, Ramses ×2, Aero $153k, Giga $45k, and Uniswap v3 $24k.

The provider data is unreliable: one row prices NVDA/USDG on Metric at 758 when NVDA is about 166. Provider prices may rank pools, but they must never admit a trade.

## Corrections to earlier sessions

| Earlier claim | Measured |
|---|---|
| "SEASON, UNFOLD, HEXROBO, Neura: tokenized pre-IPO / innovation baskets" ([2026-11-11 file 03](../2026-11-11-quad-chain-robinhood-expansion/03-tokenized-stocks-and-liquidation-matrix.md)) | Farming Season, UNFOLD, `Hexrobo by Virtuals`, Neura: memecoins or agent tokens, not issued by the stock factory |
| Morpho USDG flash capacity $55.3M–$59.1M | `USDG.balanceOf(Morpho)` = **47,833,920** at block 112,634,659 |
| HIMS v4 pool fee 30 bps | Deepest HIMS/USDG v4 pool: **fee 9000 (0.90%)**, ts 90, no hook |
