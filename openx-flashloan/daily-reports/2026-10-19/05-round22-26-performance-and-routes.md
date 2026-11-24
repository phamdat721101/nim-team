# R22–R26 performance and route update

This update extends the prior 31-receipt audit to **36 unique receipts**: 21 Arbitrum and 15 Sui. It covers all later round directories found during this session, not exhaustive wallet history. Earlier chronology, strategy comparison and asset-selection rationale remain in the [history](../2026-10-18/01-history-strategy-and-routes.md).

## Realized performance

| Round | Trade surplus before gas | Gas | Economic result | Swaps |
|---|---:|---:|---:|---:|
| ARB-R22 | 2.70030166e-09 WETH | ~6.68e-06 ETH | ~-6.67729969834e-06 ETH equivalent | 2 |
| ARB-R23 | 6.8286046283e-08 WETH | ~1.4044e-05 ETH | ~-1.39757139537e-05 ETH equivalent | 4 |
| SUI-R24 | 225182 MIST | 7408546 MIST | **-7183364 MIST** | 16 |
| SUI-R25 | 919345 MIST | 7317391 MIST | **-6398046 MIST** | 15 |
| SUI-R26 | 551570 MIST | 5520730 MIST | **-4969160 MIST** | 14 |

Sources: [Arbitrum verification](./evidence/arb-r22-r23-verified.jsonl), [Sui decoded effects](./evidence/sui-round24-26-summary.json), [native raw R24](./evidence/sui-r24-native-raw.json), [R25](./evidence/sui-r25-native-raw.json), [R26](./evidence/sui-r26-native-raw.json). Native sender deltas include gas. WETH/ETH comparison uses their 1:1 denomination relationship; Arbitrum gas is rounded by the existing verifier. No prefund was found in its 2000-block inspection window; this is not a proof of all-time executor inventory. USD outputs from that verifier use a collection-time ETH mark and are not historical realized USD values.

R24–R26 together lost **-18550570 MIST (0.018550570 SUI)**. The audited R18–R21 plus R24–R26 native deltas total **-22872059 MIST**. Earlier eight Sui rows have incomplete native accounting; a lifetime portfolio return is unknown.

All five transactions included successfully; the gas-adjusted economic win rate of this new five-transaction sample is 0/5. This is not an opportunity hit rate: eligible signals and rejected attempt counts are not complete. Latency, drawdown, Sharpe, opportunity frequency and predictive precision remain unmeasured.

## Strategy and asset comparison

| Round | Strategy and selection | Executed allocation | Interpretation |
|---|---|---|---|
| ARB-R22 | Small WETH/USDT0 cross-venue spread; fresh assets were scanned but absent from the actual route | 0.0001 / 45 WETH = 0.000222222% | Two swaps earn less than gas |
| ARB-R23 | rETH fee-tier cycle plus WETH/USDT0 cycle; fresh rETH included | 0.000105 / 45 WETH = 0.000233333% | Four swaps; aggregate surplus masks the losing rETH branch |
| SUI-R24 | Fresh wrapped USDC/USDT/BTC targets, aggregator-selected paths | 0.030 / 50000 SUI = 0.00006% | BTC cycle loses before gas; aggregate quotes overstate proceeds |
| SUI-R25 | USDC, MUSD, SPRING_SUI target cycles; connectivity introduces OCEAN/CETUS/WAL/ALKIMI | 0.00006% | Target labels conceal long intermediate paths |
| SUI-R26 | FLX, CERT and claimed TETH target; mixed AMM/CLMM venues | 0.00006% | Full type identity matters for generic COIN symbols |

Selection rationales come from the dated round findings and execution source, not a demonstrated causal advantage. Freshness restricts the candidate universe; it does not establish spread, depth or net profitability. Borrow size does not measure traded exposure. None of these executed allocations meets 95% deployment.

## Exact executed routes

Arbitrum R22: WETH → USDT0 through Uniswap `0x42161084…`, then USDT0 → WETH through Pancake `0x389938cf…`. The intermediate **242335 raw units = 0.242335 USDT0**, not 242335 USDT. R23 adds WETH → rETH via Uni `0x4ceb1974…` → WETH via Uni `0x09ba302a…`, then WETH → USDT0 via Pancake → WETH via Camelot `0x7cccba38…`. The rETH branch returns 4999662259201 wei for 5000000000000 wei input: **−337740799 wei** before gas. The stable corridor subsidizes this loss. [Receipt-derived route records](./evidence/arb-r22-r23-verified.jsonl).

| Round / cycle | Assets in actual order | Hops | Surplus MIST |
|---|---|---:|---:|
| SUI-R24 / 1 | SUI → USDC → DEEP → COIN@5d4b3025 → USDC → DEEP → SUI | 6 | 347622 |
| SUI-R24 / 2 | SUI → USDC → DEEP → COIN@c0600061 → USDC → DEEP → SUI | 6 | 106984 |
| SUI-R24 / 3 | SUI → COIN@027792d9 → USDC → DEEP → SUI | 4 | -229424 |
| SUI-R25 / 1 | SUI → OCEAN → CETUS → USDC → WAL → ALKIMI → SUI | 6 | 367964 |
| SUI-R25 / 2 | SUI → COIN@0ee60b25 → MUSD → SUI | 3 | 430478 |
| SUI-R25 / 3 | SUI → USDC → CERT → SPRING_SUI → STSUI → USDC → SUI | 6 | 120903 |
| SUI-R26 / 1 | SUI → BLUB → BEASTIES → FLX → USDC → DMC → SUI | 6 | 260807 |
| SUI-R26 / 2 | SUI → COIN@c0600061 → USDC → CERT → DEEP → SUI | 5 | 137522 |
| SUI-R26 / 3 | SUI → COIN@0ee60b25 → MUSD → SUI | 3 | 153241 |

The [decoded JSON](./evidence/sui-round24-26-summary.json) retains full coin types, ordered venues, router pool metadata IDs, raw amounts and non-sender balances. It distinguishes six router calls from 16, 15 and 14 actual swaps. Distinct physical pools remain unresolved where metadata does not prove identity.

## Quote quality and hop decisions

| Round | Saved claimed gain MIST | Actual cycle surplus MIST | Actual minus claimed MIST |
|---|---:|---:|---:|
| SUI-R24 | 895676 | 225182 | -670494 |
| SUI-R25 | 944843 | 919345 | -25498 |
| SUI-R26 | 566510 | 551570 | -14940 |

R24 quote capture is about 25.1%; R25 about 97.3%; R26 about 97.4%. These compare saved claimed gain to effects, not verified matched-block quote experiments. Drift can reflect quote age, shared route state, fees or rounding; this evidence does not isolate causes.

More hops can reduce impact when they access deeper pools, but fees, gas, tick crossings and stale/shared state can erase the benefit. Compare direct, hub and split candidates at the same input, state and complete transaction cost. Here the many-hop strategy has no matched direct-route baseline proving lower slippage or better net returns. A route with fewer hops may still lose more to thin liquidity. [Detailed hop economics](../2026-10-18/01-history-strategy-and-routes.md).

## Locked sentence

R22–R26 show successful inclusion and positive aggregate swap surplus, while every new transaction loses after gas; future route choice needs a prospective matched-cost comparison.
