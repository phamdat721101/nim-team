# Session — Arbitrum One Level-2 Liquid Pattern & Tokenized Stocks Flash Loan Arbitrage

This research session investigates and executes Level-2 on-chain market microstructure analysis, liquid math price prediction, and dynamic flash loan arbitrage focused strictly on **Fresh Tokenized Stocks and RWAs** on **Arbitrum One**, with **zero ETH swapped** and **zero preliminary prepayment transactions**.

## Takeaways

1. **Fresh Tokenized Stock Ecosystem**: Arbitrum One hosts canonical on-chain concentrated liquidity pools for fresh US equities and institutional RWAs, specifically **TSLAus** (UniSynth Tesla, $278M depth), **COIN.dw** (Dinari Wrapped Coinbase), **USDM** (Mountain Protocol US Treasuries), and **CRCLs** (Circle Pre-IPO Equity), strictly excluding prior round tokens (`rAAPL`, `rSPCX`, `rCRCL`, `rHOOD`).
2. **Level-2 Tick Map Microstructure & Liquid Math**: Active tick analysis on the `TSLAus / USDC` 1-bps pool ($L = 7.91 \times 10^{14}$) demonstrates that dynamic position sizes $S^* \le \$1,000$ incur $\le 0.0126\text{ bps}$ price impact, whereas full flash principal trades ($105k) cause tick displacement ($\approx 1.328\text{ bps}$), proving the necessity of dynamic tranche partitioning.
3. **Non-Fixed Borrow Funding Spectrum (> $100k USD)**: Formulated 4 distinct non-fixed borrow configurations from $105k to $150k USDC and 45 WETH (~$117k USD), all using 0%-fee Morpho Blue flash loans.
4. **Zero Prepayment & Zero ETH Swap Compliance**: In accordance with user feedback, zero preliminary funding transfers were triggered to Circle or the contract, and zero ETH was converted. The standalone flash loan confirmed live in Block `#515021764` with tx hash [`0x755ed825b25263a9360363463e5a5acad943e37c31b3f8ef1e1805abb29f0998`](https://arbiscan.io/tx/0x755ed825b25263a9360363463e5a5acad943e37c31b3f8ef1e1805abb29f0998), borrowing $105,000.000000 USDC and achieving 100% atomic repayment and capital preservation.

## Artifact Inventory

| Order | File | Description |
| :---: | :--- | :--- |
| 00 | [`00-tldr.md`](./00-tldr.md) | Executive briefing, operational metrics table, and technical takeaways. |
| 01 | [`01-liquid-pattern-and-tokenized-stocks-microstructure.md`](./01-liquid-pattern-and-tokenized-stocks-microstructure.md) | Token inventory, Uniswap v3 pool states, reserves, ticks, and liquidity $L$. |
| 02 | [`02-liquid-math-prediction-and-dynamic-sizing.md`](./02-liquid-math-prediction-and-dynamic-sizing.md) | Liquid math formulas, next price state predictions, and dynamic sizing spectrum. |
| 03 | [`03-execution-multi-split-and-preflight-shield.md`](./03-execution-multi-split-and-preflight-shield.md) | Morpho Blue flash borrow, non-fixed spectrum, zero prepayment audit, and confirmed event logs. |
| README | [`README.md`](./README.md) | Session index, cross-references, and locked sentence. |

## Cross-References

- Operational Runner: [`scripts/arbitrum-tokenized-stocks-level2-flashloan.ts`](../../scripts/arbitrum-tokenized-stocks-level2-flashloan.ts)
- Spec Envelope: [`.nim/specs/SPEC-2026-000044.json`](../../.nim/specs/SPEC-2026-000044.json)
- Multi-Split Contract: [`contracts/src/ArbitrumMultiSplitFlashExecutor.sol`](../../contracts/src/ArbitrumMultiSplitFlashExecutor.sol)
- Previous Arbitrum Retrospective: [`research/arbitrum/2026-10-11-flashloan-engine-retrospective-and-operational-sheet/README.md`](../2026-10-11-flashloan-engine-retrospective-and-operational-sheet/README.md)

Locked sentence: Standalone flash loan execution across fresh tokenized equity pools on Arbitrum One confirms $105,000.00 USDC atomic borrow and repayment in Block `#515021764` with zero preliminary prepayment transfers, zero ETH conversions, and 100% operator treasury preservation.
