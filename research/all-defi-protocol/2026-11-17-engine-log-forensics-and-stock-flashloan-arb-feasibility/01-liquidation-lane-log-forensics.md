# 01 — Liquidation lane: every "actionable" target, why it reverts, why it is unprofitable anyway

## Log census (2026-11-17 00:00–13:40 UTC, 2,107 lines)

| Event | Count |
|---|---|
| `ACTIONABLE BASE LIQUIDATION` | 453 (7 distinct borrowers, retried each ~10 min cooldown) |
| `BASE SIMULATION SHIELD Aborted` | 453 |
| `ACTIONABLE ARBITRUM LIQUIDATION` / aborted | 9 / 9 |
| `ACTIONABLE ROBINHOOD LIQUIDATION` | 0 |
| `TX BROADCASTED` | 0 |
| `BORROWER SYNC COMPLETE` | 73 (registry 4,595) |

Log coverage has no multi-hour hole today. The 00:00 and 11:00 hours are thin, and the daemons restarted at 12:18 UTC. The host-sleep explanation ([memory: sentinel host sleep]) does not apply to today.

## Revert reason per target

| Borrower | Pair | Live debt | Collateral at oracle | HF (oracle) | Revert | Root cause |
|---|---|---|---|---|---|---|
| `0x65eF3F…` | KTA/USDC | $11,867 | $15,393 | 0.9988 | empty | Uni v3 0.01% KTA/USDC pool is empty ($0.00003 USDC) |
| `0x46b3F3…` | KTA/USDC | $1,298.53 | $1,654.59 | 0.9811 | empty | same |
| `0x04d620…` | KTA/USDC | $649.47 | $841.37 | 0.9975 | empty | same |
| `0xC83C7E…` | TOSHI/USDC | $199.36 | $257.88 | 0.9960 | empty | Uni v3 0.01% TOSHI/USDC pool holds $0.02 |
| `0x534533…` | wbCOIN/USDC | $1,300.04 | $1,412.79 | 0.9346 | empty | no Uni v3 USDC pool; total DEX depth about $1.2k |
| `0xA7b59F…` | WXRWA1/USDC | $25.81 | $30.01 | 0.9999 | `Arithmetic` | no DEX pool anywhere (GeckoTerminal: 0 pools) |
| `0x6e99bd…` | COPS/USDC | (registry: $31M) | — | 0.95 | `transferFrom` | shared oracle `0xcd2A…` across COPS/GUARD/PROOF/REMIT/sUSDX. Likely a spoof market, 0 DEX volume |
| `0xB03a2A…` (Arb) | thBILL/USDC | $118 | — | 0.9996 | `transferFrom` / `Arithmetic` | RWA T-bill token, no single-hop USDC route |

## Engine bugs (code)

1. `scripts/fast-multicall-evm-sentinel.ts:455-490` builds two parameter objects. `liquidationParams` carries the per-token `sellVenue` and `getOptimalFee()`. `liqParams` is the one actually passed to `simulateContract`, and it hardcodes `sellVenue: 0` and `dexPoolFee: 100`. Every illiquid alt therefore routes into a dead or nonexistent Uni v3 0.01% pool.
2. `contracts/src/BaseFlashLoanLiquidationExecutor.sol:341` `_swap` supports single-hop Uni v3 `exactInputSingle` or Aero **v2** (`swapExactTokensForTokens`). It has no multi-hop path, no Slipstream CL and no v4. KTA (Aero v2 KTA/WETH, $2.85M) and TOSHI (Uni v3 1% TOSHI/WETH, $823k) both need a hop through WETH.
3. The cooldown is 10 minutes after any failed simulation. The same zombies therefore produce about 65 retries a day each. That is wasted RPC, and the noise hides real signals.
4. `classifyError` truncates revert data to 100 chars (`:91`), so the log shows `Arithmeti` / `transferF`. Revert selectors such as `InsufficientProfit(...)` are never decoded.

## Even with correct routing: negative EV

Seized collateral at LIF was quoted on-chain:

| Target | Repay | Seized tokens (LIF 1.0741) | Best route | DEX proceeds | P&L |
|---|---|---|---|---|---|
| KTA `0x46b3F3` | $1,298.53 | ~19,810 KTA | Aero v2 KTA→WETH→USDC | **$937.45** | **−$361** |
| KTA `0x04d620` | $649.47 | ~10,070 KTA | same | $477.11 | −$172 |
| KTA `0x65eF3F` | $11,867 | ~184,300 KTA | same | $8,546.99 | −$3,320 |
| TOSHI `0xC83C7E` | $199.36 | ~1.93M TOSHI | Uni v3 1% → 0.05% | **$156.03** | **−$43** |

Implied: the KTA oracle sits at about $0.069 against about $0.047 on DEX (+46%), and TOSHI about +37%. The KTA and TOSHI oracles (`0x550eFC…`, `0x830aF6…`) are not `MorphoChainlinkOracleV2`, because `BASE_FEED_1()` reverts. These markets are oracle-above-market zombies. Whoever liquidates them takes the loss, which is why they have sat at HF < 1 all day.

## Fix (cheap, ordered)

1. **Profit gate before simulation:** quote seized collateral → loan token through a real multi-hop quoter (Aero v2 + Slipstream + Uni v3/v4). Skip with a 24 h cooldown if `proceeds − repay − gas ≤ 0`. Tag the result `ORACLE_ABOVE_MARKET` and do not report it as `ACTIONABLE`.
2. Pass the routed `liquidationParams` (or delete it). Extend `_swap` to accept an encoded multi-hop path.
3. Decode revert selectors and log the full reason.
