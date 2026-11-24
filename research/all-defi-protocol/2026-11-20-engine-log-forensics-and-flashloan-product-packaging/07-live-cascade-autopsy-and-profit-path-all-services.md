# 07 — Live crash cascade (Nov 20, 15:09–15:30Z): why the engine still caught $0, and the profit path across every service

> **⚠ Corrected by [10](10-upgrade-plan-flashloan-execution.md) §0:** Arbitrum Aave is mostly SVR-bundled, not a public race (82 of 121 liquidations; $9,394 SVR vs $108 public). `0x583dcfef` is the Atlas auction contract, not one bot. The working Arbitrum executor is `0x093e98a6…`.


**Window:** Nov 20 12:59Z → 15:30Z. This continues [01](01-log-vs-ground-truth.md), and the engine log now starts at 15:21:07Z (it was restarted).
**Market:** BTC ≈ $60.1k and ETH ≈ $1,675 (Base Chainlink `latestAnswer`, 15:28Z), a sharp drawdown.
**Inputs:**
- Morpho `marketTransactions` API
- Aave `LiquidationCall` logs on Base and Arbitrum (last ~30 min)
- Tx index and priority fee for all 169 Base Morpho liquidation txs
- `scripts/logs/unified-alpha-engine.log` (562 lines)
- `pmset`
- Code read of Lane 6 (`scripts/lib/uniswapx-filler-service.ts`, `contracts/src/UniswapXFlashFiller.sol`)

**Numbers:** [`evidence/cascade-20261120.txt`](evidence/cascade-20261120.txt)

## 1. What the market paid in 2.5 hours

| Venue | Events | Value | Who won, and how |
|---|---|---|---|
| Morpho Base (all markets) | 517 liquidations / 169 txs | **$318.8k gross** (seized − repaid) | `0x583dcfef` took **$314.2k (98.5%) in 37 txs, all at tx index 2 with 15 gwei priority**. That is the Chainlink SVR bundle pattern from [01 §2b](01-log-vs-ground-truth.md). |
| ↳ SVR-feed markets (cbBTC, WETH, cbDOGE, cbADA) | — | $313.3k | SVR bundle only |
| ↳ push-feed markets (cbETH, AERO, cbZEC, superOETHb, …) | ~20 txs | **≈ $4.6k** | Later in the block. Example: cbETH `0xe6b67d62`, idx 48, **1,372 gwei priority** (≈ $1–2 gas on $653 gross), a same-block backrun of the oracle update |
| Aave v3 Base | 35 liqs / 22 txs | $103.7k USDC debt covered | 12 of 22 txs from `0x583dcfef` at idx ≤2 (SVR); the rest later |
| **Aave v3 Arbitrum** | 36 liqs / 23 txs | **$53.6k USDC debt covered**, ≈ **$2.7k gross** at a 5% bonus | `0x8ad1ae9d` took 20 of 23. **No oracle update inside the tx** (6/6 checked) and **0.04 gwei priority**. This is a plain latency race after a public oracle update, not a bundle. |

Most of the money came in a 10-minute burst: Morpho 15:10–15:20Z = **$275.9k**.

## 2. Why the engine caught $0 this time

### 2a. It was restarted in the middle of the cascade, and the restart erased the evidence

- The current process started at **15:21:07Z** (22:21 local). `scripts/unified-alpha-engine.ts` was last modified at 15:17Z, when Lane 6 was being wired in.
- `pmset` shows **no sleep** in this window. This miss is not the host-sleep problem from earlier sessions.
- **$280.6k of the Morpho gross (412 liquidations) landed before 15:21:07Z.**
- The restart **truncated `unified-alpha-engine.log`**, so nothing shows what the previous process saw between 15:09 and 15:21. A "deploy" during the session's largest event destroyed both the opportunity and the forensic record.

### 2b. While up, 88 liquidations worth $37.7k landed, and the engine got none of them

| Victim | Engine | Winner | Gap |
|---|---|---|---|
| Base WETH `0x64B7d6a5` | detected 15:22:32, sim → `position is healthy` | `0xD12810B1`, 15:23:58, idx 2 via `0x583dcfef` (SVR) | engine **86 s early**, but SVR bundle only |
| Base cbETH `0x6FD03A20` (push feed) | detected 15:22:33, sim → healthy | `0x463AbeC5`, 15:23:48, idx 48, 1,372 gwei | engine early, but re-simulates each target only **~once a minute** (8 sims in 8 min), so it never saw the oracle-update block in time |
| Arb Aave `0x6227446c` | detected 15:22:33, sim → `HealthFactorNotBelowThreshold()` (`0x930bb771`) | `0x8ad1ae9d`, 15:23:59 | same ~1/min cadence |
| Arb Aave `0x2c7e5d0b` ($9.0k debt) | first seen 15:22:33 | liquidated **15:17:59** | stale registry, re-simulated for 8 min after it was gone |
| **Arb Aave, 31 other victims** | **never in the registry** | `0x8ad1ae9d` and others | the engine's Arbitrum index has only **722 borrowers** |

The trigger radar prices positions with the generic Chainlink aggregator ("Live: $1674.26"), not with each protocol's own oracle. So it fires *before* the protocol considers the position liquidatable, the simulation reverts "healthy", and then it does not re-check until about a minute later. This is the same structural fault as [01 §2b](01-log-vs-ground-truth.md), now measured on a cascade.

### 2c. Lane 6 (UniswapX flash filler) cannot fill any order as deployed

- **The G1 "proof" ([06](06-uniswapx-flashloan-fill-gate-g1-proof.md)) proves the mechanics, not profitability.**
  - The swap leg used `MockSwapRouter.sol`. It is pre-funded from a whale and returns whatever `amountOut` the test passes in (488,790 sats for 300 USDC), so the "3,019-unit profit" was set by the test.
  - The fork also mined past `decayStartBlock`, but on mainnet that order was filled at block 59947485 by its exclusive filler, so it was never available in a public window.
  - G1 should read **"atomic flash → reactor → repay path: PASS; profit vs a real DEX quote: NOT TESTED."**
- **The production call always reverts.**
  - `uniswapx-filler-service.ts` passes `swapRouter = 0x0` and `swapData = 0x`, so the contract skips the swap.
  - With no swap, the filler holds the swapper's input token but owes Morpho the output token, so the flash repayment fails on every order.
- **Orders are never retried.** `seenOrders.add()` runs *before* the exclusivity check, so an order first seen in its exclusive window (4 of 4 so far) is dropped for good and never reconsidered after decay.
- **Narrow coverage.**
  - It handles only Base, while Arbitrum carries about 2× the flow ([05](05-prd-relayer-flashloan-fill-upgrade.md)).
  - It sizes the flashloan from `startAmount` or the cosigner override, without resolving the Dutch decay at the current block.
- **Deployment state.** The contract is live on Base at `0x2e01e34e…53dd` (owner `0xc75aAeBD…`). It is owner-gated and the simulation runs first, so **no funds are at risk**, but no fills will happen either.

### 2d. The other lanes, unchanged

- **DEX arbitrage:** 102 `DEX OPP DETECTED` (ARB/USDC, WETH/USDC at +4–18 bps), 10 simulation reverts, 0 passes. These are phantom spreads, as in [Nov 19 file 07](../2026-11-19-engine-run-log-forensics-and-profit-path/07-radar-fix-verified-and-dex-arb-lane-phantom-spreads.md).
- **Robinhood:** 6 oracle transmits.
  - Pool-vs-oracle spreads were +22–98 bps against pool fees of 30–100 bps.
  - The two that topped their fee (TSLA +31.5 and AAPL +33 bps vs 30 bps) have no second venue to close against, so there is no arb.
  - The decimals bug has moved to `unified-alpha-engine.ts:486`.
- **Across:** still logs WETH as `340,982,719,036 USDC`. The `depositId & 0xFFFFFFFF` masks are still at lines 1533, 1590, 1682 and 1730, and there are still 8 empty `catch {}` blocks. RF-0 has not been applied.

## 3. How to hit profit with what is already running (ranked by reachable $ from today's data)

| # | Lever (existing service it reuses) | Reachable pool, measured | What has to change | Gate |
|---|---|---|---|---|
| **P1** | **Arbitrum Aave event-driven liquidator.** Reuses the deployed Arbitrum flash executor (`executeFlashLiquidation`) and Morpho's 0-bps flash. | ≈ **$2.7k gross in 30 min** of a crash; 36 events. Winners pay ~0.04 gwei, so there is **no priority war**. | (1) Index *all* Arbitrum Aave borrowers from `Borrow` and `Supply` events (722 → full set). (2) Subscribe to each reserve's Chainlink `AnswerUpdated`/`NewTransmission`, and on each update recompute HF with **Aave's** `getAssetPrice`, not the generic aggregator. (3) Submit in the same tick. (4) Exclude assets whose Arbitrum Aave source is SVR. (5) Run hosted, next to an Arbitrum sequencer region. | Fork replay of `0x8ad1ae9d`'s txs at block −1; then a 48 h shadow run measuring "would have landed first" |
| **P2** | **Base push-feed markets** (Morpho cbETH, AERO, cbZEC, superOETHb, wstETH; Aave non-SVR reserves). Reuses the Base Morpho executor. | ≈ **$4.6k** today | (1) Classify each market with `lib/oracle-classifier.ts` (already exists) and drop the SVR ones. (2) Stream **Base Flashblocks** (200 ms pre-confirmations) to see the oracle update before the block closes. (3) Fire with a priority bid capped at ~10% of gross (the winner paid ≈ $1–2 on $653). | Same fork-replay and shadow pattern |
| **P3** | **SVR markets via Chainlink Atlas** (no engine lane yet; the executor can be reused as the solver body) | **$314k today**, $85k on Nov 19–20. This is 98% of the money. | Bond ~0.1 ETH (atlETH), deploy a solver contract, bid through the searcher gateway. Most of the OEV is recaptured by the protocol, so the net share is **unknown; treat it as provisional** until a 1-week shadow bid log exists. | Owner decision: bond capital plus Atlas terms |
| **P4** | **UniswapX filler**: Lane 6 plus the RF-2 quoter | Unknown until G2 measures public-window orders | Pass a **real swap leg** (Uniswap v3/v4 or Aerodrome calldata built from a quote at the current block), resolve the Dutch decay amount, mark orders seen only once they are terminal, add Arbitrum, and re-run G1 against **real pool state**. Then run G2 shadow and apply for RF-2. | G1 re-run without mocks |
| **P0** | **Operations, a precondition for every lever above** | It cost $280.6k of visibility today | (1) Host on a VPS with systemd (sleep fix, five sessions running). (2) **No deploys during volatility**: blue-green restart, or wait for a 30-minute calm. (3) **Append the log on restart instead of truncating it.** (4) Re-check flagged targets **every block**, not every ~60 s. | — |
| — | Across, DEX arb, Robinhood v4 | ≈ $0 | Leave them as observers. Apply RF-0 log hygiene. | — |

### Where the flashloan MCP and skill fit

`mcp.overguild.com` is `execution: false` and rate-limited (6 per minute). It stays off the latency path and is the **autopsy and preflight layer**:
- `flashloan_simulate_atomic_revm` for the P1/P2 fork replays;
- the proposed `flashloan_liquidation_ground_truth` tool (from [02](02-flashloan-product-packaging.md)) would have produced §1 of this file automatically.

A cascade day like today is the strongest case study for the Truth Kit: *"$319k paid in 2.5 h; 98.5% went to one SVR bundler; the public-reachable remainder was about $7k."*

### Honest ceiling

- Even with P0–P2 working perfectly, today's crash had only **≈ $7.3k gross** reachable without Atlas: about $2.7k on Arbitrum Aave and about $4.6k on Base push-feed markets.
- That pool is shared with incumbents who already land in the same block.
- On quiet days it is tens of dollars (earlier sessions measured a quiet-day pool of ≈ $21 net).
- **The only lever sized to the money is P3 (SVR/Atlas).**
- P1 and P2 are what make the engine *able* to win at all, and they are the prerequisite for getting any real "first fill".

## 4. Owner decisions requested

1. **Lane 6:** switch it to observe-only until the swap leg is real, and relabel G1 in [06](06-uniswapx-flashloan-fill-gate-g1-proof.md) as "mechanics only". (I have not edited 06; it was written outside this session.)
2. **Approve P0 items 3 and 4** (log append; per-block re-check of flagged targets). These are small code changes in `unified-alpha-engine.ts`.
3. **Approve P1** (Arbitrum Aave event-driven lane) as the next build, gated by fork replay.
4. **Atlas (P3):** go or no-go on a 1-week shadow bid log before any bond.
