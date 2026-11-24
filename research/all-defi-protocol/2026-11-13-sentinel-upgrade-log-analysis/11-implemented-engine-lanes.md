# 11 — Implemented: oracle lanes, feed trigger, bid policy, oracle-switch watcher, watchdog

**Built:** 2026-11-14, 12:00–12:20 UTC. **Status:** new, opt-in modules in `scripts/`. They are **not wired into the running daemons**, because the Codex session (PID 37713, started 06:38 UTC) was actively editing `fast-multicall-evm-sentinel.ts` (479 → 709 lines, last edit 11:52 UTC) to implement points 2–5 from [08](./08-still-no-points-and-radar-expansion.md).
- No process was stopped or restarted. No transaction was sent. No `.env` was read.
- All modules take an injected viem `PublicClient`, add no dependencies, and type-check under `--strict`.

## 1. What was built
| File | Responsibility | Why (evidence) |
|---|---|---|
| `scripts/lib/oracle-classifier.ts` | Classifies each Morpho oracle as `svr` / `push` / `fixed` / `exchange-rate` / `custom` / `unknown`, follows **primary/backup wrapper** oracles, and flags `svrDelivered` | ~95%+ of today's Base value was SVR ([07](./07-base-cascade-missed-svr-oracle.md), [08](./08-still-no-points-and-radar-expansion.md)). Markets must be routed to a lane that can win them |
| `scripts/lib/feed-update-trigger.ts` | Polls `AnswerUpdated` on the push aggregators being watched and returns the oracles whose price just changed | Push markets are won in the update block; the sentinel re-checks at most every 60 s |
| `scripts/lib/bid-policy.ts` | `computePriorityBid` (share of expected profit as the priority fee, viability after gas) and `minProfitFloor` | The sentinel sends with the default fee and `minProfit: 0n` |
| `scripts/lib/oracle-switch-watcher.ts` | Plans the event lane for wrapper oracles: stage (`calm` / `deviant` / `challenged` / `switchable`), switch ratio, unlock time, positions that break after a switch | $559M of near-line debt sits behind USDe wrappers (§2) |
| `scripts/sentinel-watchdog.ts` | Alerts (stdout, `logs/watchdog.log`, macOS notification) when a daemon log goes quiet | 05:00–07:00 UTC outage today, unnoticed |
| `scripts/engine-lane-map.mts` | Classifies every oracle in `logs/borrower-registry.json` and writes `logs/oracle-lanes.json` | Routing table for the lanes |
| `scripts/smoke-engine-lanes.ts` | Live smoke test of all of the above | — |

**Smoke test (`npx tsx smoke-engine-lanes.ts`): all pass.**
| Check | Result |
|---|---|
| Classifier vs hand-verified oracles | Base cbBTC → `svr`; Base cbETH → `push`; RH USDe → `fixed` + wrapper (backup `svr`); RH syrupUSDG → `exchange-rate` (`svrDelivered`); RH DELTA → `custom` (Uniswap V3 pool price leg) |
| Bid policy | $50 liquidation, 600k gas, 0.01 gwei base fee → priority 13.2 gwei, net 0.0185 ETH; dust rejected |
| Feed trigger (Base, last ~3,000 blocks) | Caught 2 live cbETH `AnswerUpdated` events (blocks 57339120, 57341671) |
| Watchdog | **Found the Sui sentinel log silent for 75 min** while its process was running. Also flagged the EVM log quiet for 6 min (likely a Codex restart) |
| Switch watcher | Both USDe wrappers `calm`; details in §2 |

### Bugs the tests caught while building
- The USDe oracle reverted on every MorphoChainlinkOracleV2 getter. It's an EIP-1167 clone of a **primary/backup wrapper** (`currentOracle`, `backupOracle`, `challenge`, `acceptChallenge`, …). Added wrapper recursion.
- syrupUSDG's exchange-rate feed is delivered by a `DualAggregator`. The economic type (exchange rate) now wins, and SVR delivery is a separate flag.
- DELTA has a DEX-priced leg plus an SVR quote leg. Any non-Chainlink leg now makes the market `custom`, because it's manipulable.

## 2. The lane map (live registry, 12:10 UTC)
| Chain | Lane | Positions | Debt | At HF < 1.05 |
|---|---|---|---|---|
| Base | **fixed + wrapper** (USDe/USDC) | 9 | **$235.0M** | 9 ($235.0M) |
| Base | svr | 265 | $7.2M | 265 |
| Base | exchange-rate | 61 | $1.8M | 61 |
| Base | push / custom | 13 / 13 | $5k / $1k | — |
| Robinhood | **fixed + wrapper** (USDe/USDG) | 66 | **$324.0M** | 30 ($279.7M) |
| Robinhood | exchange-rate | 54 | $88.4M | 30 ($72.7M) |
| Robinhood | **custom** (DEX-priced legs) | 36 | $50.3M | 4 ($41.0M) |
| Robinhood | unknown (oracle not readable by the classifier) | 169 | $2.3M | 10 |
| Robinhood | svr | 61 | $0.5M | 1 |

**Wrapper switch state** (`planOracleSwitch`):
| Market | Deviation / threshold | Backup ÷ primary | Timelock | First position breaks at |
|---|---|---|---|---|
| Base USDe/USDC (`0xF4b17C79…`) | 0.052% / 0.5% | 0.99948 | 57,600 s (16 h) | −0.60% |
| Robinhood USDe/USDG (`0xE64849bd…`) | 0.049% / 0.5% | 0.99951 | 57,600 s (16 h) | −0.55% |
| Base JitoSOL/USDC (`0x78F772F5…`, $69k) | **0.52% / 2%** | 0.9948 | 10,800 s (3 h) | — |

- `challenge()` reverted only with `MODT: Deviation threshold not met` when called from a random address. This suggests it's permissionless (*provisional*).
- **If USDe trades more than 0.5% below 1 long enough for a challenge to pass, the switch is public 16 h ahead.** At a 1% switch, $26.5M breaks on Robinhood; at 2%, $241M breaks.
- Exit depth for USDe on Robinhood is only about $1.17M across pools, so liquidation size must follow depth.

## 3. How Codex (or the owner) wires this in
Each step is independent. Steps 1–4 and 6 are behaviour changes; the last needs explicit owner approval for transactions.
1. **Routing at startup.** Run `OracleClassifier.classifyAll(...)` on registry oracles (or load `logs/oracle-lanes.json`). Skip `svr` markets in the public `simulateContract` loop; they can't be won that way. This removes most of the 2,252 `POSITION_HEALTHY` aborts.
2. **Push lane.** For `push` markets, `trigger.watch(aggregator, oracle)` for each `updateSources` entry. Each tick, `const { oracles } = await trigger.poll()`, and for borrowers whose `oracleAddress` is in `oracles`, run the exact on-chain HF check (Codex's `computeExactMorphoHealth`) **ignoring the 60 s cooldown**.
3. **Bid.** Before `writeContract`, compute `expectedProfitWei` from the simulated seize − repay (converted to ETH) and `gasUnits` from simulation. Then `computePriorityBid(...)`: send only if `viable`, passing `maxPriorityFeePerGas` and `maxFeePerGas`, and set `minProfit: minProfitFloor(simProfit)` in place of `0n`.
4. **Drift and wrapper lanes.** For `fixed` and `exchange-rate` markets, use Codex's `computeTimeToLiquidation`. For `fixed + wrapper`, poll `planOracleSwitch` every few minutes. When `stage` becomes `deviant`, alert; when `challenged`, schedule the liquidation list (`liquidatableAfterSwitch`) for `switchableAt`, sized to USDe exit depth.
5. **Watchdog.** Run `npx tsx sentinel-watchdog.ts --interval 60 --max-silence 300` as its own process.
6. **Needs explicit owner approval:** any `challenge()` / `acceptChallenge()` transaction, enabling sends on new lanes, and SVR/Atlas bonding.

## 4. Still open
- The SVR/Atlas lane (bond atlETH, solver contract, gateway) needs owner approval and onboarding.
- The 169 "unknown" Robinhood positions need a reader for their oracle types.
- USDe exit-depth quoting (Robinhood v4 0.01% pool) to size wrapper-lane liquidations.
