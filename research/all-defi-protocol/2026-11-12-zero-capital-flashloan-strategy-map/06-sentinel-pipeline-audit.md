# 06 — Running sentinel pipeline audit (2026-11-12, file rev 20:34)

**State covered:** Context + Impact. This is a code read of `scripts/unified-tri-chain-sentinel.ts` (973 lines) and its `lib/` engines, plus read-only live checks. The running daemon (PID 14130, `--daemon`) logs to a terminal only, so cycle output was not observable, and a second instance was **not** started because it holds live write paths.

## 1. Pipeline flow

```
startup
 ├─ init EVM contexts: Arbitrum / Base / Robinhood (RPC = env var, else public default:
 │    arb1.arbitrum.io · mainnet.base.org · rpc.mainnet.chain.robinhood.com)
 ├─ init Sui gRPC (fullnode.mainnet.sui.io)
 ├─ executors from live state: Base 0x68c8…384a · Arb 0xb1aa…d60f · Arcadia bidder 0x901a…776b · RH portable
 └─ gas check → banner claims "$0.00 revert guarantee / $0 capital at risk"
loop (infinite)
 ├─ every 30 s: Morpho API → positions on Base + Arb with 1.00 ≤ HF ≤ 1.08, top 100
 ├─ read latest blocks (Base, Arb, RH)
 ├─ Promise.all( D1 … D8 )   ← the cycle waits for the SLOWEST dimension
 └─ sleep 350 ms
```

## 2. Dimension by dimension

| # | Dimension | Data source | Can send a tx? | Status |
|---|---|---|---|---|
| D1 | Base Morpho | **Live on-chain** (oracle, position, market, IRM; accrues interest to the block; LIF formula) | **Yes**: simulate → `executeMorphoMarketLiquidation` on the Base executor, full position, Uniswap v3 single-pool exit | **Real.** Upgraded since the morning audit. |
| D2a | Arbitrum Morpho | Same as D1 | **Yes** | **Real** |
| D2b | Arbitrum Aave v3 | Multicall over a **hardcoded watchlist** with fixed debt/collateral tokens per user | **Yes**: `executeFlashLiquidation`, 50% close | Live HF, static targets |
| D3a | Sui tri-vector | Live quotes | **Yes**, if the simulation succeeds and profit ≥ $5 | Live |
| D3b | Sui Vector 2 (NAVI) | `getHealthFactor` is now called. **Only 1 of 4 targets is a real borrower** (`0x44389e…`, HF 1.09). The other 3 have no position. Debt is still hardcoded, and the code falls back to **HF 1.0033** if the call fails. | **Yes** (PTB execute after simulation) | Partly synthetic |
| D4 | Volatile/meme radar | Live Base quotes | **Yes**: writes a test tranche when the spread is actionable | Live |
| D5 | Arcadia v2 | Live account scan | **Yes**: `triggerLiquidation`, `executeOptimisticBid` | Live |
| D6 | Robinhood levers, v4 equity, intent suite | HIMS `extPrice × 1.0045`, synthetic intents (`now − 10`), `TOP_SCALED_WHALES` | **No**: logs only | **Synthetic display** |
| D7 | Oracle predictor | The **same spot pool `0x2a43…bc24` is used for every target**, whatever the pair | No | Mis-wired |
| D8 | Swap sniper | `getLogs` over the last 3 blocks, edge > 10 bps | No | Live, display only |

**Real live-strike paths:** D1, D2a, D2b, D3a, D3b, D4, D5. **Display-only or synthetic:** D6, D7, and parts of D3b.

## 3. Structural bottlenecks

| # | Issue | Effect |
|---|---|---|
| S1 | `Promise.all` over all 9 tasks each cycle | A Morpho liquidation check waits for the slowest task: Robinhood intent suite, Arcadia universe scan, getLogs. **The real cadence is far slower than 350 ms**, and it is unmeasured. |
| S2 | Discovery filter `healthFactor_gte: 1.00`, refreshed every 30 s from an API that lags | A position that crosses below 1.0 drops off the radar at the next refresh. The engine gets roughly one 30-second window per crossing. |
| S3 | `catch {}` on nearly every task, including simulation reverts | The operator can't distinguish "no opportunity" from "simulation reverted (bad route or size)". There is no funnel data. |
| S4 | Output goes to the terminal only, every 10th cycle | No durable record of triggers, simulations, sends, wins, or gas. |
| S5 | Exit route = Uniswap v3 single pool (`getMorphoOptimalPoolFee` by symbol), full-position size, `minProfit: 1 wei` | Large liquidations of LST/LRT collateral (which is liquid on Aerodrome, not Uni v3) are likely to revert on slippage. Gas is not included in the profit check. |
| S6 | Public RPC defaults unless env vars are set; ~100 targets × 4–5 reads per cycle | Risk of rate limits and silent read failures (swallowed by S3). Whether the env is set was not inspected. |
| S7 | Banner: "$0.00 revert guarantee / $0 capital at risk" | Simulate-then-send doesn't guarantee anything. State can change before inclusion, and reverted L2 transactions still pay gas. |

## 4. Fix order

1. **Split the loop:** run D1/D2 (the real liquidation paths) on their own block-driven loop, and move D5–D8 to a slow loop (≥ 30 s).
2. **Discovery:** query `healthFactor_lte: 1.02` (include < 1.0) and re-check the cached set on-chain every block.
3. **Observability:** append-only JSONL for trigger, simulation result (with revert reason), send, receipt, profit, and gas.
4. **Exit routing:** add an Aerodrome/aggregator route, size to exit depth, and set `minProfit` = 3× estimated gas.
5. **Truth layer:** remove the synthetic D6/D7 output and the unverified D3b targets (P0 in [03](03-build-plan.md)).
