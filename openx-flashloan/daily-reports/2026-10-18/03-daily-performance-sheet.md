# Filled daily performance sheet — 2026-10-18

**Baseline sheet:** for the subsequent three Sui runs and current 30-receipt totals, use [the native-settlement update](./07-sui-round18-20-native-performance-update.md).

## Scope and status

| Field | Value |
|---|---|
| Reporter / host | Codex, local read-only RPC adapter and nim-skill harness |
| Chains | Arbitrum One; historical Sui records |
| New broadcasts by reporting session | 0 |
| Newly audited receipts | ARB-R11, ARB-R12, ARB-R13 and ARB-R18; not necessarily all sent on this report date |
| Engine state / daemon liveness | UNVERIFIED; a source file or prior log does not prove a daemon is running |
| Current gas balance / lender availability | UNVERIFIED; prior inventories are stale |
| Pool snapshots | Two pools read sequentially at `latest`; block coherence UNVERIFIED |
| Current tick-map entry interval | UNVERIFIED; no complete fresh map captured |
| Current approval window | UNVERIFIED; no fresh approval scan |
| Procedure/rule changes | Proposed for owner review, not activated |

## Newly audited performance

USD values below use the verifier's collection-time ETH mark of $2,392.46. `gas_usd` and `trade_pnl_usd` are rounded independently; `net_usd` uses the verifier's calculation before display rounding. This is a receipt audit, not a same-day activity count.

| Round | Block | Borrow | Swaps / pools | Trade P&L USD | Gas USD | Net USD | Classification |
|---|---:|---|---|---:|---:|---:|---|
| ARB-R11 | 515660831 | 105000 USDC | 0 / 0 | 0 | 0.0044 | −0.004362 | Borrow/repay test |
| ARB-R12 | 515665337 | 110 USDC | 4 / 4 | −0.061516 | 0.0267 | −0.088227 | Prefunded losing trade |
| ARB-R13 | 515673996 | 110 USDC | 0 / 0 | 0 | 0.0044 | −0.004357 | Borrow/repay test |
| ARB-R18 | 515980848 | 45 WETH | 2 / 2 | +0.000407 | 0.0177 | −0.017285 | Positive token gain, loss after gas |

Source: [fresh verifier output](./evidence/onchain-verify.jsonl). `SUCCESS` in all four receipts means successful inclusion, not four profitable trades. Among these four there are two actual swap transactions, one positive trade delta, and zero positive gas-adjusted outcomes.

## Lifetime and strategy metrics

The refreshed pair snapshots are descriptive only:

| Pool / venue | Pair | Fee bps | Tick | Raw active L | USDT0 per WETH | Status |
|---|---|---:|---:|---:|---:|---|
| `0x42161084…` / Uniswap v3 | WETH/USDT0 | 1 | −198537 | 207599348085130 | 2388.382051 | UNPINNED_SNAPSHOT |
| `0x389938cf…` / PancakeSwap v3 | WETH/USDT0 | 1 | −198540 | 4604921157515646 | 2387.548755 | UNPINNED_SNAPSHOT |

Source: [pool-status.jsonl](./evidence/pool-status.jsonl). Sequential latest reads and absent tick maps prevent a same-block entry recommendation. The tool's approximately 1 bp pre-impact gap is not a verified net opportunity.

The authoritative recomputed table is [metrics.json](./evidence/metrics.json), built from 27 unique flashloan receipts: 19 Arbitrum and 8 Sui. The two setup/deployment transactions in the Oct 17 audit are excluded because they have no flash borrow. Arbitrum contains 12 swap transactions and 7 no-swap tests. Sui's event counts are retained as event counts, not falsely equated with hop count.

Arbitrum historical trade P&L plus the new rows is **−$0.112887**, before **$0.3312** in summed rounded gas marks. Summed verifier net values are **−$0.444033**. These totals are recomputed from raw rows rather than carried forward from the prior narrative summary, which had a different gas subtotal. These mixed historical USD marks are an audit summary, not a fixed-price backtest or tax ledger. Sui separately records **−0.009213 USDC** and **0.014204 SUI** gas; no unsupported USD conversion is made.

| Metric | Result / availability |
|---|---|
| Fresh receipt inclusion rate | 4/4, including 2 integration tests |
| Fresh trading transactions with token gain | 1/2; observational, tiny sample |
| Fresh economically profitable trades | 0/2 |
| R18 deployed / borrowed | 0.001 / 45 = 0.002222…% |
| R18 trade return on deployed WETH | 1.70232510258 bps before gas |
| R18 gas / deployed WETH | 73.95 bps |
| R18 gas / token gain | Approximately 43.44× |
| R18 quote-to-realized capture | Unknown: matched pre-send quote not attached |
| Detection → simulation → inclusion latency | Unknown: stage timestamps not recorded |
| P50/P95 latency, fill rate per eligible signal | Unknown: attempt-level denominator unavailable |
| Maximum drawdown / Sharpe / predictive accuracy | Not estimable from these sparse, mixed-price records |

For strategy comparison, [metrics.json](./evidence/metrics.json) separates distinct-pool trades, repeated-pool trades and no-swap tests. This structural grouping does not infer route intent. The [history sheet](./01-history-strategy-and-routes.md) adds strategy labels with explicit source context.

## Integrity and collection limits

The prefund detector searches only 2,000 preceding blocks and does not reconcile arbitrary older inventory or all other operator activity. Negative/positive cash flows are evidence within that scope. Setup, deployment and prefund transaction gas are not included in the strategy totals. Historical USD gas uses a live quote at each original audit, not necessarily execution-time ETH price. A full treasury reconciliation remains additional work.

## Locked sentence

The latest checked trade made a token gain and an economic loss; zero-swap tests and prefund returns remain separately labeled in the daily state.
