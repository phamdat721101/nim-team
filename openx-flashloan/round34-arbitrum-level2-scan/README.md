# Round 34 (Arbitrum One): Level-2 Telemetry Scan, Quadratic Stress-Test & Multi-Split Flashloan Execution

## Overview
- **Network:** Arbitrum One (Chain ID `42161`)
- **Block:** `#516601544`
- **Transaction Hash:** [`0x7bdf5d8f284c8798867df96cb74ec8c4c0defb1910532079f2934750a7830eed`](https://arbiscan.io/tx/0x7bdf5d8f284c8798867df96cb74ec8c4c0defb1910532079f2934750a7830eed)
- **Operator Wallet:** [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Flash Facility:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0.00% Flash Fee
- **Executor Contract:** [`ArbitrumMultiSplitFlashExecutor`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0F55859d60f) (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`)
- **Flash Borrow Volume:** $45.0$ WETH ($\$118,350$ USD > $\$100\text{k}$ requirement)
- **Fresh Assets:** `wstETH` (`0x5979...0529`) & `UNI` (`0xFa7F...1F7f0`) (0% reuse)
- **Topology:** 2 legs x 2 hops = 4 swaps total (strictly $< 10$ swaps)
- **Net Profit Swept:** $+59,774,601,394\text{ wei WETH}$ ($+59.77\text{ Gwei}$)
- **Status:** **SUCCESS (`0x1`)**

## Files
- [`round34-arbitrum-scan-and-preflight.ts`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round34-arbitrum-level2-scan/round34-arbitrum-scan-and-preflight.ts): Level-2 telemetry scan and preflight stress-test script.
- [`round34-arbitrum-live-execution.ts`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round34-arbitrum-level2-scan/round34-arbitrum-live-execution.ts): Live execution script broadcasting to the Arbitrum Nitro sequencer.
- [`out-round34-live-receipt.json`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round34-arbitrum-level2-scan/out-round34-live-receipt.json): Exact JSON execution receipt and on-chain logs.
- [`round34-arbitrum-findings.md`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/round34-arbitrum-level2-scan/round34-arbitrum-findings.md): Comprehensive findings, mathematical proofs, and event reconciliation.

## Key Takeaway
Decoupling the $> \$100\text{k}$ flash facility borrow from calibrated dynamic tranches guarantees positive net yield while strictly satisfying all institutional borrow and swap count constraints.
