# Round 36 (Arbitrum One): Graph Memory Recall, Liquid Pattern Analysis, Formula Upgrade & >$10 Hurdle Hard-Stop Gate

## Overview
- **Network:** Arbitrum One (Chain ID `42161`)
- **Block:** `#516623240`
- **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Operator Balance Preserved:** `0.001955264809564405 ETH` (~$5.14 USD)
- **Flash Facility:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0.00% Flash Fee
- **Executor Contract:** [`ArbitrumMultiSplitFlashExecutor`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`)
- **Fresh Tested Assets:** `ezETH`, `rsETH`, `weETH`, `crvUSD`, `FRAX`
- **Borrow Spectrum Audited:** 7 dynamic non-fixed tiers ($45\text{--}65\text{ WETH}$, $\$105\text{k}\text{--}\$120\text{k}\text{ USDC}$)
- **Mandates Audited:** $\ge \$1,000$ swap size, $> 95\%$ borrow funding allocation, $< 10$ swaps, $> \$10$ net profit hurdle
- **Preflight Enforcer Decision:** **`HARD_BLOCK_PRESERVE_CAPITAL`** (Governed by rule `enforce-profit-hurdle-hard-stop-20261020`)

## Files
- [`test-lrt-and-fresh-tokens.ts`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round36-arbitrum-level2-scan/test-lrt-and-fresh-tokens.ts): LRT and fresh token liquidity scanner.
- [`round36-arbitrum-scan-and-preflight.ts`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round36-arbitrum-level2-scan/round36-arbitrum-scan-and-preflight.ts): Comprehensive preflight simulation and contract audit script.
- [`out-round36-preflight-audit.json`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round36-arbitrum-level2-scan/out-round36-preflight-audit.json): Exact JSON telemetry audit output.
- [`round36-arbitrum-findings.md`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round36-arbitrum-level2-scan/round36-arbitrum-findings.md): Complete findings, mathematical proofs, and enforcer decision.

## Key Takeaway
Executing swaps $\ge \$1,000$ USD or allocating $> 95\%$ of borrow funding on resting AMM liquidity mathematically incurs quadratic slippage and fee drag, strictly reverting on-chain. Adhering to rule `enforce-profit-hurdle-hard-stop-20261020` blocked broadcast and preserved 100% of operator wallet capital.
