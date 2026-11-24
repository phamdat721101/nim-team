# 01 — Flashloan system as built (findings so far)

> Status: read-only research. Nothing here was executed on-chain in this session. Line references are to the repo state on 2026-10-04.

## Sources

- Working log: [`.nim/agent-support-log.md`](../../../.nim/agent-support-log.md) (2026-10-03 cont. 9–16)
- Main script: [`scripts/execute-arbitrum-dex-arbitrage.ts`](../../../scripts/execute-arbitrum-dex-arbitrage.ts) (2,621 lines)
- RPC and config: [`scripts/lib/live-config.ts`](../../../scripts/lib/live-config.ts)
- Executor contract: [`contracts/src/ArbitrumFlashLoanExecutor.sol`](../../../contracts/src/ArbitrumFlashLoanExecutor.sol) (815 lines)
- Earlier sessions: [`2026-09-30-flashloan-execution-and-route-allocation`](../2026-09-30-flashloan-execution-and-route-allocation/README.md), [`2026-10-01-onchain-signal-detection-and-feed-upgrades`](../2026-10-01-onchain-signal-detection-and-feed-upgrades/README.md)

## Pipeline

```mermaid
flowchart LR
  RPC["Arbitrum RPC (viem http, polling)"] --> S1["Channel 1: Aave / Morpho / UniV4 liquidation signals"]
  RPC --> S2["Channel 2/2b: DEX tick spread + real-quoter multi-hop"]
  RPC --> S3["Channel 3/4: Pendle basis, CoW surplus (report-only)"]
  S1 & S2 --> G["Gates: depth, min-profit, sizing ladder"]
  G --> SIM["simulateContract (preflight, eth_call)"]
  SIM -->|pass and --live| TX["writeContract to ArbitrumFlashLoanExecutor"]
  TX --> MB["Morpho Blue flashLoan (0 bps), strategy, repay, sweep profit"]
```

## Layers

| Layer | As built | Evidence |
|---|---|---|
| Chain connection | One `viem` public client and one wallet client over HTTP. Default RPC `https://arb1.arbitrum.io/rpc`, polled every `POLL_INTERVAL_MS`. No WebSocket, no sequencer feed, no RPC failover. `eth_getLogs` calls are batched. | `lib/live-config.ts` L112-122 |
| Signals | Aave `getUserAccountData` health factor (HF) on the hardcoded `AT_RISK_BORROWERS`. Morpho `position()` / `market()` HF on `MORPHO_WATCHLIST`. Uniswap v3 / Camelot tick spread (`1.0001^tick`). Real `QuoterV2` / Camelot quoter multi-hop. Uniswap v4 `V4Quoter`. Pendle and CoW are report-only. | script L1815-2197, L1072, L972 |
| Verify and simulate | Spread `bps = (abs(pA - pB) / min(pA, pB)) * 1e4`; net = spread minus round-trip fee. Depth gate: `balanceOf` of the flash token on both pools must be at least $1,000. Sizing ladder tried largest first, each size through `simulateContract` with `minProfit` enforced by the contract. | script L616-760, L2314-2456 |
| Liquidation math | Aave: HF below 1, 50% close factor, estimated profit `debt * 0.5 * 0.045`. Morpho: `LIF = min(1.15, 1 / (0.3 + 0.7 * LLTV))`. | script L1845-1868, L385 |
| Executor contract | One owner-only contract. Each strategy starts with `Morpho.flashLoan` and reverts with `InsufficientProfit` if the profit floor is missed. Six entrypoints: `executeFlashLiquidation`, `executeFlashLiquidationSplit`, `executeMorphoMarketLiquidation`, `executeV4SwapArbitrage`, `executeDexPairArbitrage`, `executeFlashArbitrage`. Admin: `sweepToken`, `sweepETH`, `setTreasury`. | contract L110-815 |

## Real outcomes (from the working log)

- About 24 lifetime executions, about $0.017 total profit, 0 reverts, 0 principal loss.
- A live run at a $10 target mined 3 transactions that earned about $0.0034 and cost about $0.075 in gas (net negative).
- The $10-floor scans (cont. 3, 12, 15, 16) made 0 broadcasts. No Aave or Morpho borrower crossed HF 1.0.
- Executor redeployed at `0x093e98a6e2e278426adc7161b61bb2132e0ad192` (cont. 15).

## Defects and risks

1. `WETH_PRICE_USD = 2720` is hardcoded and repeated in sizing and profit conversion. There is no oracle.
2. The watchlists are hardcoded. Dynamic borrower indexing exists only in demos.
3. Aave `estProfitUsd` is a heuristic, and in dry-run the function returns `success: true`, which can end a watcher early.
4. `catch { continue }` hid a missing `MORPHO_BLUE` constant for a full run. The spec needs structured error classes.
5. `scripts/tsconfig.json` does not include the main script, so `tsc --noEmit` gives a false green.
6. The split-liquidation selector was absent from the old deployed executor. It is unverified for the new address.
7. `MIN_EXECUTION_PROFIT_USD = 100` is declared as an invariant, but the runtime floor is a CLI or `.env` value ($10). Which one is enforced is unreconciled.

## Locked sentence

The current system is a safe-by-construction scanner with a contract-enforced profit floor, but its inputs (prices, watchlists, single polled RPC) are too weak to call it a standardized skill yet.
