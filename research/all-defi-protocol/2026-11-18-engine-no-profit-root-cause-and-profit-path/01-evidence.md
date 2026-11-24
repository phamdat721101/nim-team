# 01 — Evidence: logs, ground truth, host state, code defects

## 1. What the running engine logged today

There are four daemons, all started by hand on the Mac (`ps`, 2026-11-18 22:26 local):

| Daemon | Started (local) | Output |
|---|---|---|
| `fast-multicall-evm-sentinel.ts --daemon` | 08:34 | `scripts/logs/fast-multi-sentinel.log` |
| `fast-sui-sentinel.ts --daemon` | Tue 19:00 | `scripts/logs/fast-sui-sentinel.log` (silent since 23:54Z Nov 17; last lines are `[DISCOVERY ERROR] fetch failed` ×23) |
| `robinhood-stock-oracle-backrunner.ts` | 21:25 | **stdout only** (no file, so it cannot be audited after the fact) |
| `multi-chain-intent-relayer-daemon.ts` | 22:21 | **stdout only** |

These are the classified lines in the EVM sentinel log for Nov 18:

| Count | Line |
|---|---|
| 519 | `ACTIONABLE … LIQUIDATION` (KTA 195, wbCOIN 65, TOSHI 65, COPS 65, thBILL 65, WXRWA1 64) |
| 519 | `SIMULATION SHIELD Aborted: CONTRACT_REVERT` (100%) |
| 51 | `ACTIONABLE V4 ARBITRAGE` SPY: spread +0.17 to +1.2 bps, median ≈ +0.38 bps, "Net Profit +$0.12" on $3k |
| 71 | `BORROWER SYNC COMPLETE` (registry 4,636 borrowers) |

Revert reasons over the whole log are mostly `Arithmetic operation resulted in underflow/overflow` (1,364), `transferFrom reverted` (527) and `InvalidSessionSignature` (89, Nov 16). These are the zombie and oracle-above-DEX positions documented on [Nov 17](../2026-11-17-engine-log-forensics-and-stock-flashloan-arb-feasibility/00-tldr.md).

## 2. Ground truth: what was actually available

Source: `api.morpho.org/graphql` `marketTransactions(type_in:[Liquidation], chainId_in:[8453,42161,4663])`, `timestamp_gte` 2026-11-17 12:00Z. 47 liquidations, Arbitrum = 0. Raw data: [`evidence/morpho-liquidations-2026-11-17T12-to-11-18T15.json`](evidence/morpho-liquidations-2026-11-17T12-to-11-18T15.json) · script: [`evidence/morpho-liquidations-query.py`](evidence/morpho-liquidations-query.py).

Liquidations with gross bonus ≥ $0.40 (gross = seized USD − repaid USD; the winner's net is after their receipt gas, at ETH = $1,773):

| UTC | Chain | Market | Listed | Gross | Winner gas | Winner net | Host |
|---|---|---|---|---|---|---|---|
| 11-17 15:33 | RH | SNDK/USDG | no | $0.44 | — | — | DarkWake? |
| 11-17 16:47 | Base | yoUSD/USDC | yes | $0.79 | — | — | DarkWake |
| 11-17 17:27 | Base | WETH/USDC | yes | $5.77 | 12.33 gwei → $5.19 | **+$0.58** | DarkWake |
| 11-17 17:37 | Base | yoUSD/USDC | yes | $21.89 | 28.85 gwei → $13.60 | **+$8.29** | **Sleep** |
| 11-17 18:43 | Base | yoUSD/USDC | yes | $14.61 | 16.96 gwei → $7.24 | **+$7.37** | **Sleep** |
| 11-17 21:43 | Base | yoUSD/USDC | yes | $0.95 | — | — | Sleep |
| 11-18 00:24 | Base | WETH/USDC | yes | $2.81 | — | — | Sleep |
| 11-18 01:05 | Base | yoUSD/USDC | yes | $4.21 | 6.38 gwei → $2.69 | **+$1.52** | Sleep |
| 11-18 03:41 | Base | yoUSD/USDC | yes | $0.46 | — | — | ambiguous |
| 11-18 05:35 | Base | WETH/USDC | yes | $3.16 | 22.31 gwei → $11.22 | **−$8.06** | **Sleep** |
| 11-18 14:34 | RH | COIN/USDG | no | **$11.20** | 0.0208 gwei → ~$0.01 | **+$11.19** | **Awake** |

- **Totals:** gross is $67.43, of which $56.22 came while the host was asleep or in DarkWake and $11.20 while it was awake. The other 36 rows are dust ($0–$0.27), including the bad-debt cleanup bot `0x84412469…` (12 zero-value liquidations).
- **Takeaway:** Base liquidations are settled by priority-gas auction. Winners bid 12–29 gwei on a chain whose base fee is about 0.01 gwei, and burn 47–355% of the bonus. Robinhood has no such auction ($0.01 gas).
- Competitors seen: `0x5AC9bC14` (8 liquidations), `0x17ED5534` (4), `0xB0Cd8135` (2), `0x715A3219`, `0xF49dc4C7`, `0x457886a9` on Base, and `0xFa475787` on Robinhood.

## 3. Host sleep vs. every material liquidation

Sleep and wake events come from `pmset -g log` (local +07:00 → UTC) and are saved in [`evidence/pmset-sleep-wake-events.txt`](evidence/pmset-sleep-wake-events.txt).

- **Nov 17 16:48Z → Nov 18 01:34Z:** the Mac was in Sleep. It took a ~40 s DarkWake every 16 min until 18:49Z, then every 2 h, which shows up in the log as exact 16-min and then 120-min gaps.
- **Nov 18 10:37Z → 12:00Z:** an 83-min gap (sleep at 17:41 local).
- **13:10Z → 14:11Z:** repeated sleeps, shown as 16-min log gaps.

A DarkWake gives the daemons about 40 s of network every 16 min to 2 h. That is not coverage. This is the same failure mode as [Nov 15](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md), and it is still unfixed.

## 4. The COIN miss: two hard blockers

The liquidation was tx `0x94327ab7…ec49`, block 117470123, sender `0x9e7c8A8a…` → contract `0x1977174e…` → liquidator `0xFa475787…`. It repaid 98.92 USDG and seized 0.9805 COIN.

1. **It was taken in the same block as the oracle update.** The COIN aggregator `0x30398b0B…` `AnswerUpdated` tx `0x57e72c2b…` sits at **tx index 3 of the same block**; the liquidation is at index 7. The winner reacts within one ~100 ms Robinhood block, presumably by consuming the sequencer feed. Our backrunner polls `eth_getLogs` every 500–1,500 ms. It then makes sequential `readContract` calls for the oracle, the market and each position before it simulates. So it is at least 1 block and several RPC round-trips late.
2. **Its call can never succeed.** `robinhood-stock-oracle-backrunner.ts:290-305` calls `liquidate(params, user, collateral, borrowShares, '0x')` with **both** `seizedAssets` and `repaidShares` non-zero. Proof by `eth_call` against Morpho `0x9D53…1010` on the COIN market:
   - With `(1, 1)` it reverts with `inconsistent input`. This check runs before any health check.
   - With `(1, 0)` it gets past that check, and the next revert is `position is healthy` (tested on an arbitrary address).

   With `'0x'` as data there is also no `onMorphoLiquidate` callback, so the EOA would need to hold the repay amount in USDG.

## 5. Code defects found

| File:line | Defect | Effect |
|---|---|---|
| `scripts/robinhood-stock-oracle-backrunner.ts:290-303` | Both `seizedAssets` and `repaidShares` are passed, and `data='0x'` | The call always reverts `inconsistent input`, and there is no zero-capital repay |
| `scripts/robinhood-stock-oracle-backrunner.ts:199-216` | It polls `eth_getLogs` and reads state serially after detection | It is structurally slower than same-block competitors |
| `scripts/fast-multicall-evm-sentinel.ts:359-363` (same pattern at 554, 708) | `currentHf = lastUpdatedHf × livePrice/baselinePrice`, with no debt accrual | Interest-driven HF decay (the yoUSD case) is invisible between syncs; there are 0 yoUSD log lines ever |
| `scripts/fast-multicall-evm-sentinel.ts:365` | `lastDebtUsd <= 10` skip | Fine as a dust filter. Recorded so nobody "fixes" it into a miss |
| `scripts/multi-chain-intent-relayer-daemon.ts:385-415` | An Across fill is wrapped in a same-tx flash loan, and `cumulativeYieldUsd += plan.netProfitUsd` is counted on broadcast | Repayment arrives 1.5–2 h later, so the flash loan cannot be repaid in-tx and the call always reverts. The yield metric would also count unsettled fills |
| Zombie lane (Nov 17, unchanged) | 6 known-unprofitable positions are re-simulated about 65× per day each | It burns RPC budget and buries real signals in noise |
