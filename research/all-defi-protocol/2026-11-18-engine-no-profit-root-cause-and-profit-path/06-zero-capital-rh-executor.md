# 06 — Zero-capital Robinhood liquidation executor + sleep-safe lane

**Owner direction (2026-11-18):** fund strikes with flash liquidity, not the operator's own balance. Don't run while the host sleeps; just resume cleanly.

## How the winner did it (on-chain, tx `0x94327ab7…ec49`)

1. Morpho `liquidate` was called with callback data. Morpho transferred 0.9805 COIN to the liquidator **before** collecting the repay.
2. In `onMorphoLiquidate`, the liquidator swapped COIN → USDG on the Uniswap v4 PoolManager `0x8366…0951`, pool `0x007a13fa…` (USDG/COIN, fee 10000, tickSpacing 200, no hooks).
3. Morpho then pulled 98.92 USDG. The liquidator never held any capital.

## What was built

| File | Change |
|---|---|
| `contracts/src/MorphoV4LiquidationExecutor.sol` (new) | `liquidate(marketParams, borrower, seizedAssets, repaidShares, poolKey, minProfit)` → Morpho callback → v4 `unlock` / `swap` / `settle` / `take` → approve repay → profit to owner. Guards: owner-only entry, Morpho-only and PoolManager-only callbacks, the pool must match the market pair, and a `minProfit` revert. It is chain-agnostic (Morpho and PoolManager are constructor args). |
| `scripts/lib/rh-stock-v4-pools.json` (new data) | The top-5 unhooked USDG pools per stock, from `Initialize` logs. Each stock has 69–386 pools, most of them hooked or spam. Regenerate with [`evidence/rh-v4-pool-discovery.py`](evidence/rh-v4-pool-discovery.py). |
| `scripts/unified-alpha-engine.ts` | Robinhood lane changes:<br>• Re-ranks the cached pools by live in-range liquidity (`extsload`) on every 5-min refresh.<br>• Strikes through the executor, choosing full repay when collateral covers debt × LIF and seize-all otherwise.<br>• Sends directly with no simulate round-trip (on-chain guards revert for about $0.01).<br>• Logs the receipt outcome.<br>• Sets a 30 s per-borrower cooldown.<br>• **If more than 50 blocks behind (sleep or stall), jumps to head and refreshes triggers instead of replaying stale oracle events.**<br>• RH lane errors are now logged, not swallowed.<br>Config gate: `ROBINHOOD_LIQ_EXECUTOR_ADDRESS` unset means the lane is detect-only and nothing is ever spent from the operator's balance. `RH_MIN_PROFIT_USDG` defaults to 0.5. |

## Proof (anvil fork of Robinhood at block 117470122, then the real oracle tx `0x57e72c2b` replayed)

| Path | Operator USDG before → after | Executor dust | Gas |
|---|---|---|---|
| `seizedAssets = 0.9805 COIN` (the winner's size) | 0 → **12.440055** | 0 / 0 | — |
| `repaidShares = borrowShares` (the engine's default) | 0 → **12.440055** | 0 / 0 | 311,829 (≈ $0.01) |
| Non-owner caller | reverts `Unauthorized` | | |
| Pool not matching the market | reverts `InvalidPool` | | |

The live pool ranking (smoke test, no sends) picked NVDA `0x3bb34a44`, TSLA `0x8517f807`, SPY `0xe5923c8a`, COIN `0x007a13fa` (the winner's pool), GOOGL `0xd4ecb79f` and AAPL `0xc748f467`.

## Not done (needs owner approval / out of scope)

- **Mainnet deploy.** This is outward-facing. The operator `0xc75a…270a` has 0.00197 ETH, which is enough.
- **Restarting the running engine** to load the change.
- **Latency is unchanged.** Detection still polls `eth_getLogs`, so the engine can land 1+ blocks after a same-block competitor. Funding is solved; speed is not.
- **Base lane:** still `repaidShares: 1n`, a static HF and a hardcoded route ([05](05-unified-engine-reaudit.md)). Its executor is already flash-funded.
- **Old daemon:** the retired `robinhood-stock-oracle-backrunner.ts` still has the own-balance and both-nonzero call. It is not running and was not edited.

## Deployment (approved by owner 2026-11-18)

- **Deployed:** `MorphoV4LiquidationExecutor` at `0xf335b409d0de4daa7cc2089b740d52612756ce8d`, tx `0xc97cfa33…c867`, 1,036,400 gas, cost 0.0000214 ETH.
- **Verified on-chain:**
  - Owner is `0xc75a…270a`. `morpho` and `poolManager` are correct.
  - An owner call reaches Morpho (`position is healthy`).
  - A stranger's call reverts `Unauthorized`.
- **Restart bug found and fixed:**
  - The first restart showed the resume skip looping: it awaited a ~12 s trigger refresh inside the lane.
  - Fixes: non-blocking refresh, the stamp is now set when a refresh starts, and the threshold is 300 blocks.
  - After the fix the engine ran 95 cycles in 133 s, with no skip loop.
- **Concurrent-session conflict (owner decision needed):**
  - At 23:41 local, another session deployed a second executor `0x422bb596…87e`. Its code hash (`0x9a0574f5…`) differs from ours (`0x207af9cb…`).
  - That session also changed the engine default to `.live-state.json → robinhoodMorphoV4Executor` and started its own engine on ttys002.
  - We stopped our duplicate engine to avoid same-key nonce collisions.
  - The running engine strikes through `0x422b…`. Only `0xf335…` is fork-proven in this session.

`[bd-team via Claude Code · requested by Pham · approved 2026-11-18 23:35]: deployed MorphoV4LiquidationExecutor to Robinhood mainnet (0xf335…ce8d); restarted unified-alpha-engine with ROBINHOOD_LIQ_EXECUTOR_ADDRESS.`
