# 04 — Upgrade design: Robinhood tokenized-stock lane

Goal: replace the synthetic D6 lane with a lane that can actually catch the measured windows, using engine pieces that already exist. Every step below is read-only until the last one, and the last one needs owner approval.

## 1. Retire or relabel the synthetic lane (daemon, `scripts/`)

- Remove `evaluateRobinhoodCexRebalancing`, `evaluateRobinhoodV4EquityOpportunities` and `evaluateLever3MarketOpen` from `robinhoodTask`. As a minimum, prefix their log lines with `SYNTHETIC` and never print `STRIKE` or `🚀` from constants.
- This is a single-file change in `unified-tri-chain-sentinel.ts`, plus deleting the three `lib/` modules once nothing imports them (WR-01, WR-03).

## 2. Stock universe from the chain, not a hand list

```
factory 0x4783…c046  ── eth_getLogs(address, topic0 0xd9b0c6a1…) ──► {token, name, symbol}
   incremental from last block; 1M-block pages are allowed with an address filter
per token: totalSupply, uiMultiplier, paused         (refresh every N minutes)
pools:     DexScreener via MCP discover (≤30 tokens/call) ∪ local v4 Initialize index
v4 keys:   brute-force (fee × tickSpacing × {0x0, known hooks}) → match id
           else eth_getLogs(PoolManager, Initialize, topic1 = id) in 1M pages
cache:     .nim/v4-resolution-cache/4663.json (the path cycle-watch's integration-run already uses)
```

Resolution cost measured here: 41/41 v4 keys, most by brute force and the rest by `Initialize`-by-id at about 3–11 s each. This replaces the MCP resolver's `ARCHIVE_UNAVAILABLE`.

Where it lives: the universe build fits `src/evm/discovery.ts` / `pool-universe.ts` in the skill (both already take inventories). No new module is needed in `bd-team/scripts`.

## 3. Event-triggered evaluation instead of polling

```
subscribe (poll eth_getLogs every block, or ws if the RPC supports it):
   PoolManager Swap with topic1 ∈ hub-cluster ids    (multi-value topic, ≤100k-block ranges are fine)
   v3/solidly Swap on hub-cluster pool addresses
on Swap in cluster C at block b:
   quote only C's edges at b (≈10–20 exact quotes instead of 178)
   evaluateCycle on C's cycles; fold seed → refine → split
   if net > lane floor: build allocation-plan/1 → simulate via executor eth_call (measuredGas)
```

Start with the clusters that measured near break-even: SPY/USDG (11 venues), QQQ/SPY + QQQ/USDG, NVDA/SPY + NVDA/USDG + NVDA/WETH, and MSTR/USDG + MSTR/ETH + MSTR/WETH. Scan time drops from 36.6 s (whole universe) to well under 1 s per trigger.

## 4. Stock-aware token checks (`token-behavior/1`)

The probe returns `UNKNOWN` for beacon-proxy stock tokens. Add a stock-token branch, chosen by `code` containing beacon `0xe10b…1b00`:
- `paused() == false`
- `isBlocked(executor) == false`, `isBlocked(PoolManager) == false`, `isBlocked(pool) == false` for each v3 leg
- If all are false: `status: OK` with `method: 'stock-token-controls'`. Otherwise `BLOCKED`.

## 5. Multiplier-correct reference price (for reporting and anchoring only)

`fair_raw = P_ref × uiMultiplier`. Use it only to rank or skip routes and to detect a stale pool after a corporate action. Never use it as the admission gate; exact quotes stay the only gate. Watch `updateMultiplier` calls (selector match on transactions to stock tokens) to know scheduled `effectiveAt` times. That's an inventory lane, out of scope for flash.

## 6. Session-aware clock

Replace `setHours(21,30)` with a US-Eastern session function (regular, pre-market, after-hours, overnight, weekend-closed) and a holiday table. Use it only to label rows and to raise sampling around 09:30 ET. It must never fabricate a gap.

## 7. Admission and money (owner decisions — not done here)

| Decision | Proposed | Why |
|---|---|---|
| Lane profit floor | `minProfitUsd` $0.05 net after **measured** gas, Robinhood stock lane only | The $10 default rejects 100% of measured windows |
| Hook allowlist | Add the dynamic-fee hook in the SPY/USDG $1M pool after a code review | It appears in every positive pair |
| Executor | `NativeV4FlashExecutor` `0xc3e8…b73e` (USDG flash from Morpho, v4 legs) | Already deployed; v3/Ramses legs need the portable split executor |
| Shadow first | Record would-be backruns and compare with the next block's actual winner for ≥ 1 trading day | A bot already closes windows in 1–2 blocks |

Live sending stays gated by the existing rule: a positive shadow verdict **and** explicit owner approval.

## Build-with-products

- **n-payment / HyperMove:** expose the read-only stock-cluster scan as an x402-paid endpoint ("Robinhood stock spread feed"). This is research data, never execution.
- **OpenX:** a seller agent that returns `cycle-watch` rows for a requested stock cluster. Same verify-before-ship discipline.
- **openx-rollover:** reuse the multiplier-correct fair-value function for any position report that values Robinhood stock tokens.
