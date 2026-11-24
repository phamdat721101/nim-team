# 06 — The new daemons (15:24–15:35 UTC): every "actionable" point was a false positive, a hardcoded number, or dust

**Measured:** 2026-11-13, 15:42–15:50 UTC. Read-only: logs, code, Morpho API, Sui GraphQL. No process was stopped or changed.

## 1. What is running now
| PID | Process (started UTC) | Signs transactions? | Log |
|---|---|---|---|
| 23495 | `fast-multicall-evm-sentinel.ts --daemon` (15:24) | **Yes.** Base `writeContract` runs after a successful `simulateContract` (`fast-multicall-evm-sentinel.ts:277-288`); Robinhood `liquidate` likewise | `logs/fast-multi-sentinel.log` (5,030 lines from 14:09) |
| 23694 | `fast-sui-sentinel.ts --daemon` (15:26) | Alerts | `logs/fast-sui-sentinel.log` |
| 24354 | `snipe-0x3c0-immediate.ts` (15:35) | **Yes.** Sui `signAndExecuteTransaction` after a green simulation (`snipe-0x3c0-immediate.ts:145`) | `logs/snipe-0x3c0.log` |

The old `fast-morpho-strike-watcher` and `unified-tri-chain-sentinel` no longer run.

## 2. Ground truth while they ran (14:00–15:45 UTC)
| Chain | Liquidations | Value | Winner |
|---|---|---|---|
| Base (Morpho) | 0 | — | — |
| Arbitrum (Morpho) | 0 | — | — |
| Robinhood (Morpho) | 1, at 15:26:42: CRCL/USDG, borrower `0x12Be…8772` | $7 repaid, ≈ $1 gross | `0xB955…4872` (known competitor) |
| Sui NAVI (15:00–15:45) | 6 | $0.006–0.05 repaid each | `0x51227fd4…` ×4, `0x06e1ce76…` ×2 |

The market was calm. There was no real point worth more than about $1 to catch.

## 3. Why every "potential point" in the logs is not real
| Log signal | Count | What it really is | Evidence |
|---|---|---|---|
| `🚨 ACTIONABLE BASE LIQUIDATION` | 1,408 alerts on 45 addresses | **False positives.** HF is estimated as `lastUpdatedHf × livePrice / baselinePrice` (`:262-266`), mixing a stale API HF with a price ratio from a different moment. The Morpho API shows **all 45 at HF 1.0044–1.0079**, and none were liquidated | Morpho `marketPositions` query, 15:46 UTC |
| `🛡️ BASE SIMULATION SHIELD … Function "executeLiquidation" not found on ABI` | 1,496 | **Code bug.** The executor ABI has `executeMorphoMarketLiquidation`, not `executeLiquidation`, so even a real target would never simulate | `contracts/BaseFlashLoanLiquidationExecutorArtifact.ts` |
| `🎯 ACTIONABLE V4 ARBITRAGE NVDA +45bps, $100,000 flash, +$150` | 790 (14:41–15:24) | **A constant, not a measurement.** Every line is identical. The engine now has `dislocationBps = 0 // True measured steady state` (`lib/robinhood-v4-arb-engine.ts:130`, edited 15:22), so this lane can now never fire. Either way it isn't reading prices | log + code |
| Sui `ACTIONABLE … 0x98c7… HF 0.9215, $1,525 debt` | 41 alerts in 90 s | Real HF < 1, but the competitor `0x51227fd4` liquidated it at 15:23:45 for **$0.027** of debt asset 2 (bridged USDT) and HF stayed < 1. The usable repay size is cents. *Provisional:* asset 2 can't be sourced in size, which `test-target-0x98c.ts` was probing | Sui `LiquidationEvent` |
| Sniper `0x3c0…` TRIGGER MET ×13 | 13 | **Detected first:** 15:42:51.8, 7 s before `0x06e1ce76` liquidated at 15:42:58. Then every attempt aborted in simulation: `calculator::calculate_value` abort 1502 (provisional: the oracle feed for the collateral used wasn't updated) | `logs/snipe-0x3c0.log` |

### The sniper's target can't pay even when fixed
- The sniper repays **$69.50 USDC and seizes wUSDC (pool 1)**.
- On-chain, the 7 liquidations of `0x3c0…` since Nov 12 each repaid **$0.006–0.18 and seized SUI (asset 0)**, shrinking every time.
- The borrower sits right at HF 1 and only cents can be liquidated each time.
- **Prize per event ≈ $0.001.** Fixing the PTB would win dust, not dollars.

## 4. The real near-the-line targets right now (for when the market moves)
- Base: a cbBTC/USDC cluster at **HF 1.0044–1.0077**, including $3.74M, $724k, $298k and $184k of debt. A ≈ 0.45% cbBTC drop crosses the largest.
- These are Base positions, so the priority-fee auction from [04](./04-why-no-potential-points.md) applies. Without a fee bid they are measure-only.
- Robinhood: the registry had the CRCL borrower (HF 1.002, $7.31 debt), but `lastDebtUsd > 10` filtered it out. The prize was $1, so the filter cost nothing.

## 5. Fixes (code not changed; owner approval needed because Codex edits these files)
1. **Base HF:**
   - Compute HF on-chain: Morpho `position` + `market` + oracle `price()` in one multicall.
   - Alert only when HF < 1 on-chain. This removes all 1,408 false alerts.
2. **Base executor call:**
   - Use `executeMorphoMarketLiquidation` with its real argument list.
   - Add a startup check that every `functionName` exists in the ABI.
3. **V4 arbitrage lane:** replace the constant with a real quoter round trip ([Nami 02](../2026-11-13-nami-integration-instant-profit-check/02-instant-profit-test-and-integration-plan.md) method), or switch the lane off.
4. **Sui sniper:**
   - Read the borrower's actual collateral and debt assets and the maximum liquidatable amount.
   - Update every oracle feed those assets need.
   - Size the repay to what the chain allows.
   - Stop the sniper if the prize is under its gas cost, which is true for `0x3c0…` now.
5. **Sui alerts:** rank by *repayable* USD, not total debt, so cent-sized positions like `0x98c7…` stop showing as actionable.
6. **Safety:** two daemons can sign. Both are simulation-gated, so a bad call reverts in simulation, not on-chain. The owner should still confirm they are meant to be live.
