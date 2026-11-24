# Session — Arbitrum Round 10: Screenshot Tokens (RAIN & MOR), Non-USDC Multi-Hop Routing, Dynamic Borrow & Live Profit Sweep

> *Arbitrum Round 10 flash loan execution and microstructure audit: rotates to fresh tokens from `/Users/phamdat/Desktop/token.png` with strictly zero reuse of old tokens, routes through non-USDC cross-pairs (`WETH/RAIN` 1 bps & `WETH/MOR` 30 bps), satisfies the >= $50 swap value constraint across 6 hops, allocates 90.91% of dynamic borrow volume, and executes live on-chain in Block #515417754 with positive treasury profit sweep.*

---

## Executive Summary

- **Session Date**: `2026-10-16`
- **Chain / Network**: Arbitrum One (Chain ID: `42161`)
- **Block Number**: [`#515417754`](https://arbiscan.io/block/515417754)
- **Mined Transaction**: [`0x2444ffa915b016e5c4ae1cdcba54a407e47eaf4c7ecf9e545e43611f3c954972`](https://arbiscan.io/tx/0x2444ffa915b016e5c4ae1cdcba54a407e47eaf4c7ecf9e545e43611f3c954972)
- **Executor Contract**: [`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`](https://arbiscan.io/address/0xb1aAc2079C52fd31e038Ec348505a0F55859D60f)
- **Operator Treasury**: [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a)
- **Borrow Asset & Amount**: **55.000000 USDC** borrowed from Morpho Blue at **0% fee**.
- **Allocated Trade Volume**: **50.000000 USDC** (**90.91% allocation** $\ge 90\%$).
- **Minimum Swap Value**: **$50.000000 USDC** per swap leg ($\ge \$50.00$ constraint strictly enforced across 6 hops).
- **Candidate Tokens (Screenshot)**: `RAIN`, `MOR`, `PEAR`, `WINR`, `VSN`, `NST`, `ODYS`, `Boop` (from `/Users/phamdat/Desktop/token.png`).
- **Traded Tokens**: `RAIN` (`0x2511...099d`), `MOR` (`0x092b...Fc86`), `WETH`, and `USDC`.
- **Non-USDC Cross-Pairs Traded**: `WETH/RAIN` (Uniswap v3 1 bps) and `WETH/MOR` (Uniswap v3 30 bps).
- **Net Profit Swept to Treasury**: **0.803183 USDC** ($> \$0$ profit invariant confirmed).
- **Gas Used**: `638,610` units (`0.00001278 ETH` $\approx$ $0.0332 USD).
- **Invariants**: Strictly zero ETH swapped to USDC, zero reuse of old tokens from prior rounds, zero capital losses.

---

## Session Artifacts

| Order | Artifact | Focus |
|---|---|---|
| `00` | [`00-tldr.md`](./00-tldr.md) | High-level synthesis, key findings, and Round 9 vs Round 10 comparative scorecard |
| `01` | [`01-screenshot-tokens-and-level2-telemetry.md`](./01-screenshot-tokens-and-level2-telemetry.md) | Ingestion of `token.png`, token metadata verification, CLMM tick maps, and approval overhangs |
| `02` | [`02-liquid-math-and-non-usdc-cross-pairs.md`](./02-liquid-math-and-non-usdc-cross-pairs.md) | Liquid math formulation, dynamic position sizing, and non-USDC cross-pair triangular architecture |
| `03` | [`03-dynamic-borrow-spectrum-and-execution.md`](./03-dynamic-borrow-spectrum-and-execution.md) | 5-tier funding spectrum, preflight simulation shield, live mining receipt, and profit sweep ledger |

---

## Takeaways

1. **Complete Fresh Token Rotation**: Strictly eliminated all old tokens from previous rounds (`USDT`, `ARB`, `wstETH`, `PENDLE`, `MAGIC`, `RDNT`, `WBTC`, `LINK`, `DAI`). Selected and traded newly trending assets `RAIN` and `MOR` directly from `/Users/phamdat/Desktop/token.png`.
2. **Non-USDC Cross-Pair Advantage**: Proved that while direct altcoin/USDC pools suffer from illiquid tick depth, WETH-denominated cross-pairs (`WETH/RAIN` 1 bps fee) offer institutional depth with only -$0.0289 fee friction on $50.00 trades.
3. **Triangular Multi-Hop Execution**: Successfully executed a 6-hop cycle connecting Morpho Blue USDC borrow through WETH to RAIN, MOR, and back to USDC, satisfying the $\ge \$50$ swap value constraint on every single hop.
4. **Dynamic Funding & 90%+ Allocation**: Dynamic borrow sizing ($55.00 USDC) with $50.00 allocated volume achieved 90.91% allocation without hitting resting pool liquidity cliffs.
5. **On-Chain Profit Sweep Confirmed**: Full repayment of $55.000000 USDC to Morpho Blue at 0% fee was executed atomically, and 0.803183 USDC was swept back to the operator wallet, strictly confirming profit $> \$0$.

---

## Locked Sentence

*Arbitrum Round 10 proves that fresh token rotation from DexScreener trending screenshot assets (`RAIN` and `MOR`), combined with dynamic borrow funding ($55.00 USDC) and non-USDC cross-pair multi-hop routing (`WETH/RAIN` and `WETH/MOR`), satisfies the 90%+ allocation mandate and the >= $50 swap value constraint, executing 6 real on-chain token swaps in Block #515417754 and sweeping 0.803183 USDC in net profit back to the treasury with zero ETH converted.*
