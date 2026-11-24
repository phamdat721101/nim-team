# 09 — Execution-first: where a flashloan-funded transaction can land profit, checked live

> **⚠ Corrected by [10](10-upgrade-plan-flashloan-execution.md) §0:** Arbitrum Aave is mostly SVR-bundled, not a public race (82 of 121 liquidations; $9,394 SVR vs $108 public). `0x583dcfef` is the Atlas auction contract, not one bot. The working Arbitrum executor is `0x093e98a6…`.


**Owner direction (Nov 20):** no product; execute on-chain transactions with flashloan funding for instant profit. This supersedes the product framing in [08](08-switch-sides-borrower-liquidation-shield.md).

**Live checks run 15:35–16:05Z:**
- An on-chain health-factor scan of every position in the borrower registry, using each Morpho market's own oracle (`/scratchpad/hfscan.py`).
- Arbitrum oracle-to-liquidation timing.
- Bytecode and selector probes of the deployed executors.

## 1. Is anything profitable sitting there right now? No, and here is the proof

I scanned 8,971 Morpho positions on Base and Arbitrum. 41 have HF < 1, and none is profitable to liquidate:

| Group | Positions | Why it is not profit |
|---|---|---|
| USR / RLP / PT-USR / USDC on Base | 33 | **Bad-debt zombies.** HF ≈ 0.013. The oracle prices USR at **$1.0001**, but DEX price is **$0.034** with $62–7k of liquidity (GeckoTerminal). Liquidating pays $1 of USDC for $0.034 of collateral. About $90M of debt sits there unliquidated for that reason. |
| WETH, wstETH, mTBILL dust | 8 | Debt between $0.00 and $77. Gas is larger than the bonus. |

Instant profit does not wait in state. It exists for **0–4 blocks after an oracle update**, and then someone takes it. Any executable plan has to fire inside that window.

## 2. The one window we can win without exclusivity: Arbitrum Aave v3

| Evidence (Nov 20 cascade) | Value |
|---|---|
| Liquidations, 30 min | 36, $53.6k USDC debt, about **$2.7k gross** |
| Oracle update inside the winner's tx | **0 of 6** (no SVR bundle) |
| Winner priority fee | **0.038–0.040 gwei** (no fee war) |
| Delay from `AnswerUpdated` to the winning liquidation | **0–4 blocks (0–1 s)**, 10 of 10 sampled |
| Engine result | Saw 5 of 36 victims and re-simulated each about once a minute (`allSettled` loop), so it was always late |

Arbitrum orders transactions first-come-first-served at the sequencer. Winning means **arriving first after the price update**, not paying the most. That is a solvable engineering problem, unlike SVR.

## 3. Blockers found in the existing execution path (verified)

1. **The executor entry is unconfirmed.**
   - `.live-state.json` → `flashExecutorAddress = 0xb1aac207…d60f` (owner `0xc75aAeBD…`).
   - Its deployed bytecode does **not contain the selector `0xd3cff17b`** (`executeFlashLiquidation`), and a probe call reverts with empty data.
   - Live reverts show Aave's `HealthFactorNotBelowThreshold()`, which suggests `FLASH_EXECUTOR_ADDRESS` in `.env` overrides it with another contract. **The owner must confirm which address, and that it is deployed from `ArbitrumFlashLoanExecutor.sol:279`.** I could not read `.env` (permission denied).
2. **The trigger price is wrong for Aave.** It uses `colPrice / lastUpdatedHf`, which assumes one collateral asset, and a generic Chainlink price. Aave accounts are multi-collateral, so the trigger must be recomputed from `AaveOracle.getAssetPrice` and the account's reserves.
3. **Coverage is 722 Arbitrum borrowers.** 31 of the 36 victims were missing from the list.
4. **The swap leg is hard-coded to a 500-fee pool** (`dexPoolFee: 500`). Collateral without a liquid 0.05% USDC pool reverts in simulation.
5. **The close size is 50% of a USD estimate.** It should use the on-chain debt and the close factor (100% when HF < 0.95 on Aave v3.3+).

## 4. Execution plan: `arb-aave-oracle-strike` (standalone, outside the engine loop)

| Step | What | Done when |
|---|---|---|
| E0 | Owner confirms the Arbitrum executor address; I verify its selector on-chain | `cast call` with `--from` owner reaches Aave |
| E1 | **Borrower index:** backfill Aave Arbitrum `Borrow` events (needs owner OK: it is a multi-day `getLogs` backfill), then snapshot `getUserAccountData` | Covers ≥ 90% of today's 36 victims |
| E2 | **Fork replay (G1, no mocks):** for each of today's 36 liquidations, `eth_call` our executor at block `b − 1` with the winner's debt/collateral pair, plus a pool-fee search over 100/500/3000 | Count and $ our tx *would* have netted, after gas |
| E3 | **Hot path:** subscribe to Arbitrum heads and logs for `AnswerUpdated` on every Aave reserve feed. On an update, recompute HF for the users holding that asset with the new price (in memory, no RPC), pre-built calldata, `eth_call`, then send raw straight to the sequencer endpoint. **No cooldown, no `allSettled`.** | Detection-to-send ≤ 150 ms (logged) |
| E4 | **Shadow 24 h:** log the "would-send" timestamp against the winner's block for every real liquidation | We are first, or within the same block, on ≥ 30% |
| E5 | **Live canary:** `minProfit` ≥ $0.50, priority 0.05 gwei, $5/day loss cap (reverts cost gas only) | First profitable flashloan-funded liquidation on-chain |

**Hosting is a requirement for E3–E5:** a server near the Arbitrum sequencer (us-east). From the Mac (+07:00, round trip to the sequencer about 200 ms) the 0–1 s window is marginal. This is a sizing fact for this plan, not a new idea.

**Same pattern next (step E6):** Base push-feed Morpho markets (cbETH, AERO, cbZEC), measured at ≈ $4.6k today, won at idx 48 after the same-block oracle update. They need the Base Flashblocks stream in place of `newHeads`, and the existing Base executor `0x68c850bb…`.

## 5. Not worth executing (checked)

- **SVR markets:** 98.5% of today's value, bundled. Not reachable without Atlas.
- **Backrunning the SVR liquidator's dump:** already contested by 4 bots at idx 3–8 ([08 §2](08-switch-sides-borrower-liquidation-shield.md)).
- **USR bad-debt pile:** the oracle is $1 and the market is $0.034.
- **Lane 6 UniswapX:** cannot fill, because `swapRouter = 0x0` ([07 §2c](07-live-cascade-autopsy-and-profit-path-all-services.md)).
- **DEX arb, Robinhood, Across:** phantom spreads, gaps inside the pool fee, and no flashloan path, respectively.
