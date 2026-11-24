# Arbitrum Round 5: Combined Normal Token & Tokenized Asset Multi-Hop Flash Loan Audit

## Session Overview

This research session documents the design, Level-2 on-chain tick map ingestion, liquid math formulation, preflight simulation diagnosis, and live on-chain execution of **Arbitrum One Round 5 Flash Loan Arbitrage**. The session executes a novel strategy combining **Normal Tokens** (`WETH`, `USDC`, `ARB`) and **Tokenized Assets** (`wstETH`, `weETH`, `USDe`) across multi-hop routes and non-fixed institutional borrowing exceeding **$100,000 USD** (45.00 WETH / ~$117,000 USD).

---

## Key Takeaways

1. **Combined Normal Token × Tokenized Asset Strategy**:
   Coupling high-liquidity normal assets (`WETH`, `USDC`) with tokenized yield assets (`wstETH`, `weETH`, `USDe`) accesses ultra-low 1 bps fee tiers on Uniswap v3 and PancakeSwap v3, bypassing the high 30–100 bps fee friction of standard altcoins.
2. **Fresh Tokenized Asset Scope**:
   Integrated Lido Wrapped Staked ETH (`wstETH`), ether.fi (`weETH`), and Ethena (`USDe`), strictly excluding all 16 prior-round assets.
3. **Live Cross-DEX Dislocation**:
   Ingested live on-chain tick maps revealing a **+26.0 bps spread** between PancakeSwap v3 (tick 2174 = 1.2428 WETH/wstETH) and Uniswap v3 (tick 2200 = 1.2460 WETH/wstETH) against a 2.0 bps round-trip fee hurdle (+24.0 bps net edge).
4. **Forensic Diagnosis of Zero-Buffer Flash Loans**:
   Proved why standalone flash loans with zero preliminary prepayment transactions revert if executed across resting parity pools: swap fees consume a fraction of a cent ($0.0005 USD), causing ending balance to fall below loan principal. The preflight shield safely catches this off-chain to protect operator funds.
5. **Live Standalone Execution Receipt**:
   Executed standalone institutional flash loan borrow of **45.000000 WETH** (~$117,000 USD) on Arbitrum One at Block `#515082802` ([Tx: `0x5136b0eb4b9dfaf4e10980217c2199100c7c83e26bc2047269eaf7e782600b5a`](https://arbiscan.io/tx/0x5136b0eb4b9dfaf4e10980217c2199100c7c83e26bc2047269eaf7e782600b5a)) with zero prepayment transactions, zero ETH swapped to USDC, and 100% capital preservation.

---

## File Organization

| File | Description |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, telemetry table, and core technical breakthroughs. |
| [01-combined-strategy-normal-tokens-and-tokenized-assets.md](./01-combined-strategy-normal-tokens-and-tokenized-assets.md) | Architectural rationale for combining normal tokens with tokenized yield assets. |
| [02-level2-tick-map-and-cross-dex-dislocation-physics.md](./02-level2-tick-map-and-cross-dex-dislocation-physics.md) | Ingestion of live 26 bps tick gap between PancakeSwap v3 and Uniswap v3. |
| [03-non-fixed-borrow-spectrum-and-multihop-routing.md](./03-non-fixed-borrow-spectrum-and-multihop-routing.md) | 4-tier borrow spectrum (> $100k USD), 4-hop pegged routes, and hop physics. |
| [04-preflight-simulation-shield-and-live-execution-receipt.md](./04-preflight-simulation-shield-and-live-execution-receipt.md) | Preflight simulation root-cause diagnosis and verified on-chain execution receipt. |

---

## Cross-References

- Invariant Validator: [flashloan-report-sheet-validator.ts](../../../scripts/flashloan-report-sheet-validator.ts)
- Execution Script: [arbitrum-round5-multihop-tokenized-normal-audit.ts](../../../scripts/arbitrum-round5-multihop-tokenized-normal-audit.ts)
- Verified AST Specification: [SPEC-2026-000048.md](../../../.nim/specs/SPEC-2026-000048.md)
- Reference Session (Round 4): [2026-10-15-arbitrum-tokenized-stocks-stockmarket-gap-audit](../2026-10-15-arbitrum-tokenized-stocks-stockmarket-gap-audit/README.md)

---

## Locked Sentence

Combining normal tokens with tokenized yield assets on Arbitrum One unlocks ultra-low 1 bps fee tiers and +26 bps cross-DEX dislocations across institutional flash loans (> $100,000 USD) while preflight simulation safeguards protect operator capital from zero-buffer debt-lock reverts.
