# Round 33 (Arbitrum One): Level-2 Market Scan, Liquid Math Formulation, $1k/95% Audit & >$10 Hurdle Hard-Stop Gate

> Autonomous Level-2 CLMM tick-map scan on Arbitrum One, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`wstETH`, `UNI`), < 10 swap topology (4 swaps across Uniswap v3, PancakeSwap v3, and Camelot v3), preflight simulation on Arbitrum Nitro proving InsufficientProfit revert on $1,000 / 95% allocation swaps, and strict preflight enforcement of the > $10 profit hurdle (`enforce-profit-hurdle-hard-stop-20261020`) blocking sub-hurdle broadcast to protect operator wallet capital.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Arbitrum One (Chain ID `42161`)
- **Block Number:** `#516599337`
- **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Flash Facility:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — **0.00% Flash Fee**
- **Evaluated Borrow Spectrum:** 45 to 65 WETH, 105k to 120k USDC ($105,000 to $170,950 USD > $100,000 mandate)
- **Swap Topology:** 2 legs x 2 swaps = **4 swaps total** (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `wstETH` (`0x5979D7...`) + `UNI` (`0xFa7F89...`) strictly excluding Round 29 (`LINK`, `AAVE`), Round 28 (`USDC_e`, `ARB`), and Round 23 (`rETH`, `USDT`)
- **Simulation A ($1,000 / 95% borrow):** `REVERTED with InsufficientProfit` (Quadratic slippage deficit caused contract revert at profit check)
- **Simulation B (Micro-tranches):** `SUCCESS` with `+21,880,430,130 wei WETH` (+21.88 Gwei ~`$0.000058` USD)
- **Operator Target Hurdle:** `> $10.00` USD
- **Enforcer Decision:** **`BLOCKED_BY_PROFIT_HURDLE_GATE`** (Broadcast aborted)
- **Lesson Applied:** `enforce-profit-hurdle-hard-stop-20261020`
- **Wallet Capital:** 100% of operator balance (`0.001968 ETH` ~`$5.18` USD) preserved; zero gas burned on sub-hurdle transactions

## Files

- `test-arbitrum-scan.ts`: Full candidate asset scan across Arbitrum venues.
- `test-find-positive-tranche.ts`: Multi-tranche sweep proving the quadratic slippage transition.
- `test-combined-sim.ts`: Preflight simulation of the calibrated 2-leg multi-split arbitrage.
- `round33-arbitrum-scan-and-audit.ts`: Full Level-2 scan, liquid math parameter derivation, dynamic borrow tiers, empirical stress-testing of 95% allocation and $1,000 swap constraints, and hard-stop gate evaluation.
- `out-round33-audit-report.json`: Exact JSON audit and preflight decision receipt.
- `round33-arbitrum-findings.md`: Comprehensive engineering report and mathematical proofs.
