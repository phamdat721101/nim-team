# 00 — TL;DR: Autonomous On-Chain Borrow Position Sentinel & Backtest Hook Prompt

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Artifact Type:** Production-Grade Agentic Hook Prompt Specification  
**Target Capabilities:** Real-time on-chain position scanning, liquidation risk radar, ephemeral Anvil fork backtesting, Pendle PT flash rollover strategy simulation, and quantitative report delivery.  

---

## Executive Summary

This session packages the complete methodology, tooling, and execution logic refined across previous research sessions into **one canonical, copy-pasteable Hook Prompt**. Any autonomous AI agent (running in Gemini CLI, Claude Desktop, Cursor, Windsurf, OpenX Keeper Daemon, or CI/CD cron) can ingest this prompt to execute end-to-end on-chain credit analysis and strategy backtesting using `payment-skill`.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                 THE HOOK PROMPT CONTRACT                                │
├────────────────────────────┬────────────────────────────┬───────────────────────────────┤
│    1. SCAN & INGESTION     │    2. ANVIL FORK BACKTEST  │      3. REPORT GENERATION     │
│  - Multicall3 / Log filters│  - Pinned live block       │  - Executive Scorecard        │
│  - Filter HF <= 1.15       │  - Balancer V2 flash loan  │  - Step-by-step 1-tx flow     │
│  - Fragmentation & buffer  │  - Pendle PT pull-to-par   │  - Latency profile (~250 ms)  │
│  - Distance to liquidation │  - Stress matrix (-5%..-25%)│ - Borrower & Keeper profit   │
└────────────────────────────┴────────────────────────────┴───────────────────────────────┘
```

---

## Key Features Encapsulated in the Hook Prompt

1. **Zero-Ambiguity Execution Directives:** Mandates strict adherence to `payment-skill` tool suites and `nim-skill` verification discipline (errorHandler, logCompact, workrule checks).
2. **Configurable Multi-Protocol Scope:** Operates across Arbitrum One (Chain ID 42161) with support for Aave v3, Dolomite Margin, Morpho Blue, Compound v3, and Pendle PT markets.
3. **Deterministic 5-Stage Backtest Pipeline:**
   - **Stage 1 (State Snapshot):** Real-time account extraction (collateral wei, borrow shares wei, borrow indices, PT exchange rates, Chainlink oracles).
   - **Stage 2 (Ephemeral Fork):** Foundry Anvil fork pinning the exact latest block, impersonating borrower account.
   - **Stage 3 (Stress Matrix):** Multi-vector stress scenarios (-5% to -25% price shocks, historical replay, pull-to-par time warp).
   - **Stage 4 (Strategy Simulation):** Atomic 0-bps Balancer V2 flash loan unwind, permissionless Aave debt repayment, Pendle PT discount lock on Dolomite (85% LTV), and Health Factor reset to $\ge 1.25$.
   - **Stage 5 (Verification Gates):** Enforces 3 quantitative acceptance criteria ($\min(HF) > 1.02$, Drag $< 15\%$, Net PnL $> 0$).
4. **Standardized Deliverable Output:** Enforces generation of the exact 5-section report format including technical execution sequence, latency breakdown (~250ms on-chain, <1s E2E), and dual profit models (owner capital preserved + keeper RaaS revenue).

---

## File Table

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary and core architecture of the hook prompt contract | 3 min |
| 1 | [`01-autonomous-hook-prompt-template.md`](./01-autonomous-hook-prompt-template.md) | The production-ready, copy-pasteable hook prompt for autonomous AI agents | 6 min |
| 2 | [`02-agent-runtime-and-tool-execution-guide.md`](./02-agent-runtime-and-tool-execution-guide.md) | Runtime environment setup, tool mappings, CLI invocations, and troubleshooting | 4 min |
| 3 | [`README.md`](./README.md) | Session overview, headline takeaways, cross-references, and locked sentence | 3 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-autonomous-hook-prompt-template.md`](./01-autonomous-hook-prompt-template.md) $\to$ [`02-agent-runtime-and-tool-execution-guide.md`](./02-agent-runtime-and-tool-execution-guide.md).
