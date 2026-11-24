# Track B Upgrade Specification: Solana Flashloan Engine & FOMO Protocol Flywheel

**Date:** 2026-11-05 (Thursday)  
**Topic:** [Cross-Product](../README.md)  
**Session:** [How Solo Builders Generate Profit in Web3 Without Capital](./README.md)  
**Export Target:** [`../../openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md)  
**Quality Standards:** Gstack Engineering Review (Decisions D1–D4), `nim-deliver` System Map, `nim-enforcer` Edge Verification (EDGE-01 through EDGE-10)  

---

## 1. Executive Summary & Context

Following the live on-chain simulation at slot `465541934+` (documented in [`16-solana-fomo-flashloan-realtime-simulation.md`](./16-solana-fomo-flashloan-realtime-simulation.md)) and the launch blueprint in [`17-actionable-execution-roadmap-and-next-steps.md`](./17-actionable-execution-roadmap-and-next-steps.md), this document details the complete upgrade specification for **Track B (Solana 0-bps Flashloan Engine + FOMO Protocol Flywheel)**.

This specification has been exported as a canonical, self-contained PRD to [`/Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md) to enable immediate implementation by quantitative searcher agents in `rollover-skill`.

---

## 2. Core Solution Architecture

```mermaid
flowchart TD
    subgraph Data["1. Data & Discovery Layer"]
        RPC["Helius / QuickNode RPC"] --> Radar["Solana Slot Radar<br>(400 ms slot time)"]
        FOMOFeed["fomo.family Websocket"] --> Migrations["Graduation / Migration Feed"]
    end

    subgraph Core["2. Flashloan Engine (True $0 Capital)"]
        Radar --> Allocator["Closed-Form Convex Allocator<br>(Decouples loan size from swap size)"]
        Allocator --> Kamino["Kamino Lend 0 bps Flash Facility<br>($1.23B available liquidity)"]
        Kamino --> DEXSwaps["Multi-DEX Atomic Swaps<br>(Orca, Raydium, Meteora)"]
        DEXSwaps --> Jito["Jito MEV Block Engine<br>(Off-chain bundle drop shield)"]
    end

    subgraph Flywheel["3. FOMO Protocol Flywheel (fomo.family)"]
        Jito -->|On-Chain Net Profit| Treasury["Operator Cash Treasury"]
        Treasury -->|35% House Money| MemeSnipes["Engine 1: Micro Snipes ($25-$50)"]
        MemeSnipes --> Leaderboard["Engine 2: Leaderboard Dominance"]
        Leaderboard --> CopyTrading["Engine 3: 250-1,000 Retail Followers"]
        CopyTrading -->|10% Royalties| RoyaltyCash["$500-$2,500/day Passive Stream"]
        RoyaltyCash --> Treasury
    end
```

---

## 3. Key Upgrades to `rollover-skill`

### 3.1 Non-EVM Solana Lane (`src/solana/`)
Mirroring the existing `src/sui/` architecture in `rollover-skill`, the Solana upgrade introduces:
- [`src/solana/flash-lenders.ts`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md#21-kamino-lend-0-bps-flash-facility-srcsolanaflash-lendersts): Kamino Lend 0-bps flash instruction composer (`flashBorrowReserve` / `flashRepayReserve`).
- [`src/solana/allocator.ts`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md#23-closed-form-dynamic-allocator-srcsolanaallocatorts): Closed-form optimal sizing preventing quadratic slippage drag ($\kappa \cdot y^2$) on illiquid pools.
- [`src/solana/jito.ts`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md#24-jito-mev-revert-shield-srcsolanajitots): Direct-to-validator bundle assembler with dynamic tip bidding and 0-gas revert immunity.
- [`src/solana/fomo-flywheel.ts`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md#25-the-fomo-protocol-flywheel-srcsolanafomo-flywheelts): House money profit recycling, copy-trade royalty accounting, and bonding curve migration backrunning.
- [`src/solana/types.ts`](file:///Users/phamdat/openx/rollover-skill/SOLANA-FOMO-FLASHLOAN-PRD.md#4-typescript-interfaces-srcsolanatypests): Complete runtime type contracts for Solana transactions, instructions, quotes, and bundle receipts.

### 3.2 Canonical JSON Schemas Added
1. `schemas/solana-scan-config.schema.json`
2. `schemas/solana-opportunity.schema.json`
3. `schemas/solana-execution-receipt.schema.json`
4. `schemas/solana-fomo-flywheel.schema.json`

---

## 4. Quality Gates & Verification (Gstack + nim-deliver)

The PRD complies with all strict production requirements:
1. **Gstack Review Decisions (D1–D4):**
   - D1: Full native Solana module in `src/solana/`.
   - D2: Strict Jito-only execution to eliminate priority-fee waste on failed slots.
   - D3: Complete JSON Schema and TypeScript contract parity.
   - D4: 3-stage validation ladder (Fixtures $\to$ 48h Shadow Mode $\to$ Owner-gated Live).
2. **nim-deliver Verification:**
   - Client Outcome declared.
   - Secret-free Environment Contract codified.
   - System Map with `json nim-deliver` metadata block embedded.
   - 10 Executable Edge Cases (`EDGE-01` through `EDGE-10`) with dedicated log markers.

---

## Locked Sentence
The export of the Solana Flashloan Engine and FOMO Protocol Flywheel PRD to `rollover-skill` equips quantitative autonomous agents with an end-to-end, zero-capital monetization pipeline that leverages Kamino Lend's 0-bps flash facility, Jito's zero-loss revert protection, and the FOMO Family social copy-trading flywheel to transform raw on-chain dislocations into sustainable, asymmetric cashflow.
