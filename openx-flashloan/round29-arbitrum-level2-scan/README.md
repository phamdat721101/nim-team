# Round 29 (Arbitrum One): Level-2 Market Scan, <5 Swap Topology, >$100k Dynamic Flashloan & Preflight Shield Live Execution

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`LINK`, `AAVE`), < 5 swap topology (4 swaps across PancakeSwap v3, Camelot v3, and Uniswap v3), off-chain Preflight Simulation Shield intercepting 95% allocation slippage deficits, and live confirmed execution on Arbitrum One via Morpho Blue 0%-fee institutional flash loan.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Arbitrum One (Chain ID `42161`)
- **Block Number:** `#516547049`
- **Transaction Hash:** [`0x829244b6ae364ae1edf168db23fc312571c6e4af0bb7ba2a33705daec0844e91`](https://arbiscan.io/tx/0x829244b6ae364ae1edf168db23fc312571c6e4af0bb7ba2a33705daec0844e91)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Flash Facility:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) - **0.00% Flash Fee**
- **Borrow Amount:** `45.0` WETH (~`$118,350` USD > `$100,000` mandate)
- **Swap Topology:** 2 legs x 2 swaps = **4 swaps total** (strictly satisfies `< 5 swaps` mandate)
- **Fresh Asset Universe:** `LINK` (`0xf97f4df75117a78c1A5a0DBb814Af92458539FB4`) + `AAVE` (`0xba5ddd1f9d7f570dc94a51479a000e3bce967196`)
- **Venues:** PancakeSwap v3 (fee 2500) $\to$ Camelot v3 (Algebra dynamic fee) + PancakeSwap v3 (fee 500) $\to$ Uniswap v3 (fee 500)
- **Net Profit Swept:** `+367,554,120,308` wei WETH (`+367.55` Gwei > 0)
- **Repayment:** 100% atomic repayment to Morpho Blue
- **Gas Used:** `664,482` gas units (`0.00001328964` ETH ~`$0.0350` USD)

## Files

- `round29-arbitrum-scan-and-preflight.ts`: Ingestion of Level-2 market state, liquid math derivation, 7-tier dynamic borrow spectrum, mathematical stress-testing of 95% allocation constraint, and preflight simulation.
- `round29-arbitrum-live-execution.ts`: Live execution script transmitting signed transaction to Arbitrum Nitro sequencer and reconciling events.
- `out-round29-live-receipt.json`: Exact JSON execution receipt artifact.
- `round29-findings.md`: Comprehensive engineering report and mathematical proofs.
