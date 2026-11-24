# 01 — How the flashloan engine runs today

## Two processes, two code bases

### A. The running daemon: `scripts/unified-tri-chain-sentinel.ts --daemon`

- PID 14130, started 2026-11-12 20:36 (+07) from terminal `s002`. Its logs go to that terminal only.
- One loop (`while (infinite || cycle < maxCycles)`) runs 8–9 "dimensions" concurrently through `Promise.all`, then sleeps `pollIntervalMs`. [Today's audit, S1](../../all-defi-protocol/2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md) found that this couples every lane to the slowest one.
- Write paths (`simulateContract` → `writeContract`) exist only in the Base/Arbitrum Morpho, Aave and Arcadia dimensions. **The Robinhood dimension (D6) never signs.**

The D6 call chain, every cycle (heavy parts every 10th cycle):

```
robinhoodTask
├─ scanRobinhoodRadar          → operator balances + balanceOf(token, PoolManager)
├─ auditLever2Capacity         → USDG.balanceOf(Morpho); "spread needed for $5k"
├─ evaluateLever3MarketOpen    → setHours(21,30) local; HIMS price 18.92 hardcoded; gap 200 bps hardcoded
├─ evaluateRobinhoodCexRebalancing   → impliedOnChainPrice = extPrice * 1.0008
├─ evaluateRobinhoodV4EquityOpportunities → impliedPrice = extPrice * 1.0045 // simulated dislocation
└─ evaluateAll4IntentUpgrades  → synthetic intents (see lesson synthetic-cow-intents-…-20261112)
```

Defects that make D6 unable to find real profit:

| # | Defect | Where | Effect |
|---|---|---|---|
| D6-1 | Reference prices are constants (`HIMS: 18.92`, `SEASON: 0.00045`, …) | `lib/robinhood-v4-arb-engine.ts`, `lib/robinhood-cex-rebalancer.ts`, `lib/unified-lever-2-3-engine.ts` | No live signal. |
| D6-2 | The on-chain price is `ext × 1.0045` or `ext × 1.0008` | same | The "dislocation" is a constant. The v4 lane always reports +45 bps, which fails its own 35 bps + $15 gate only because of the fixed 30 bps fee model. |
| D6-3 | "Pool reserve" = `token.balanceOf(PoolManager)` | `lib/robinhood-scanner.ts:105` | v4 is a singleton, so this is the sum over **every** pool holding the token (HIMS sits in 15+ pools). |
| D6-4 | Pool key guessed as fee 3000 / ts 60 / no hook | `buildRobinhoodV4PoolKey` | The real deep HIMS/USDG key is **fee 9000 / ts 90**. The guessed id is a different, likely nonexistent pool. |
| D6-5 | Token set: HIMS, SEASON, UNFOLD, HEXROBO, Neura | `ROBINHOOD_TOKENS` | Only HIMS is a stock token ([02](./02-tokenized-stock-ground-truth.md)). |
| D6-6 | Market-open clock is local 21:30 | `evaluateLever3MarketOpen` | Correct only during US EST (Nov–Mar) for UTC+7. It ignores weekends, holidays, and Robinhood's 24/5 session. |
| D6-7 | `catch {}` around the whole task | sentinel | RPC failures look like "no opportunity". |

### B. The real engine: `~/.flashloan-agent/flashloan-skill` (v8, `main` @ `d8fc9d5`, 1 behind `origin/main` `90b5005`)

`cycle-watch` (`src/evm/cycle-watch.ts`) is read-only and never signs:

```
inventory (MCP pools) ──► classifyPools: runtime shape (slot0/globalState/getAmountOut/getReserves)
                          + classifyV4: verified PoolKey (pool_key or Initialize scan), extsload slot0/liquidity
        ──► per block: exact quote of a $probe on every directed edge
              (ExactSwapQuoter via code override; V4StateQuoter runs the real PoolManager swap, so hook fees count)
        ──► findCycles(edges, flash starts, maxHops) ranked by log-rate edge
        ──► evaluateCycle: fold closed-form seed → golden-section refine → per-hop split across parallel pools
        ──► gas (model or executor eth_call) → net; liveAdmission (hook allowlist, token-behavior, measured gas)
        ──► JSONL row per scan; TokenBandit updates next seeds
```

On Robinhood the profile is `feeModel: 'bundled'`, the wrapped native token is WETH `0x0bd7…ad73`, the flash starts are WETH and USDG, the v4 manager comes from `config/robinhood-mainnet.json`, and `NativeV4FlashExecutor` is deployed at `0xc3e8…b73e`.

Operational blockers found in this session:

1. **The installed CLI can't start.** `dist/liquidity/state.js` imports `@mysten/sui`, but that package isn't in `node_modules` (87 packages; the repo has uncommitted `package.json`/lockfile edits). This session ran `cycle-watch` from a scratch copy that linked the dependency from `bd-team/scripts/node_modules`. The installed skill was not modified.
2. **The MCP resolver can't map Robinhood v4 ids.** `flashloan_resolve_pool_inventory_v1` returned `ARCHIVE_UNAVAILABLE` for all 4 HIMS v4 pools, and `capabilities` lists robinhood as `research:false, quote:false`. Keys had to be resolved locally ([04 §2](./04-upgrade-design.md)).
3. **`token-behavior/1` returns `UNKNOWN` for every stock token.** The eth_call-override probe can't classify the beacon-proxy token, so `liveAdmission` would never mark a stock route eligible.
4. **The default `minProfitUsd` is $10.** The real windows measured in [03](./03-measured-opportunity.md) are cents to low dollars.
