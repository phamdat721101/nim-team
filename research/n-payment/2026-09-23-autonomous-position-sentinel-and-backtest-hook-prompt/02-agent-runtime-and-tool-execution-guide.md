# 02 — Agent Runtime & Tool Execution Guide

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Status:** Technical Implementation Specification  

---

## 1. Runtime Environment & Toolchain Prerequisites

To execute the autonomous hook prompt without human intervention, the agent host environment must provide the following tools and binaries:

| Dependency / Binary | Version / Interface | Purpose in Sentinel & Backtest Loop |
|:---|:---|:---|
| **Node.js** | `>= 20.10.0` | Executes TypeScript backtest and scanning scripts via `tsx` |
| **Foundry (`anvil`)** | `>= 0.2.0` | Spins up ephemeral local EVM forks pinning live Arbitrum blocks |
| **`payment-skill`** | `v2.1.0+` (50 tools) | Core on-chain DeFi tool suite (`analyze_borrow_position`, `backtest_rollover_strategy`) |
| **`nim-skill`** | `v0.9.0+` | Reliability harness (`errorHandler`, `enforce`, `workrule`, `workspace`, `lessons`) |
| **Python** | `>= 3.10` | Runs `tools/build-research-data.py` to index research into `research-data.js` |

---

## 2. Tool Mapping: From Hook Prompt to Executable Primitives

When an autonomous agent receives the Hook Prompt, it maps each phase to pre-built tools and runner scripts:

```
┌──────────────────────────────────────┐     ┌────────────────────────────────────────────────────────┐
│          Hook Prompt Phase           │     │            Underlying Tool / Executable Engine         │
├──────────────────────────────────────┤     ├────────────────────────────────────────────────────────┤
│ Phase 1: Real-Time On-Chain Scanning │ ──► │ payment-skill: analyze_borrow_position / Multicall3    │
│ Phase 2: Ephemeral Anvil Fork Setup  │ ──► │ foundry: anvil --fork-url <RPC> --fork-block <N>       │
│ Phase 3: Strategy Simulation         │ ──► │ scripts/run-backtester.ts (Balancer + Pendle contract) │
│ Phase 4: Comparative Stress Matrix   │ ──► │ scripts/run-backtest-address1.ts (Stress shock runner) │
│ Phase 5: Verification Gates          │ ──► │ nim-skill enforce (Min HF > 1.02, Drag < 15%, Net > 0) │
│ Phase 6: Report Generation & Sync    │ ──► │ python3 tools/build-research-data.py                   │
└──────────────────────────────────────┘     └────────────────────────────────────────────────────────┘
```

---

## 3. Direct Execution CLI Commands

If running via terminal or agent tool invocations, the runner scripts can be executed directly:

### 3.1 Generic Pipeline Backtester
Runs the 5-stage backtest across the standard Dolomite Margin + Pendle PT pool:
```bash
cd /Users/phamdat/payment/payment-skill && npx --yes tsx scripts/run-backtester.ts
```

### 3.2 Address 1 Forensic Comparative Backtester
Runs the comparative simulation for Address 1 ([`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052)), modeling the 7 debt unwinds, Balancer V2 flash loan, and -5% to -25% stress shocks:
```bash
cd /Users/phamdat/payment/payment-skill && npx --yes tsx scripts/run-backtest-address1.ts
```

---

## 4. Quantitative Verification & Output Schema Validation

The agent enforces strict schema validation using Zod before outputting the report:

```typescript
import { z } from 'zod';

export const RolloverBacktestReportSchema = z.object({
  targetAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  pinnedBlockNumber: z.number().int().positive(),
  baseline: z.object({
    healthFactor: z.number().positive(),
    liquidationBufferPct: z.number(),
    liquidationPenaltyUsd: z.number(),
    statusAtMinus25Pct: z.enum(['SOLVENT', 'LIQUIDATED', 'INSOLVENT'])
  }),
  strategy: z.object({
    healthFactorReset: z.number().gte(1.25),
    liquidationBufferPct: z.number().gte(15.0),
    statusAtMinus25Pct: z.literal('PROTECTED'),
    gross30DayYieldUsd: z.number().positive(),
    net30DayProfitUsd: z.number().positive(),
    frictionDragRatio: z.number().lte(0.15)
  }),
  acceptanceGates: z.object({
    minHealthFactorPassed: z.boolean(),
    frictionDragPassed: z.boolean(),
    netProfitPassed: z.boolean()
  }),
  latencyProfile: z.object({
    onChainBlockTimeMs: z.number().lte(500),
    endToEndLatencyMs: z.number().lte(1000)
  }),
  economicSummary: z.object({
    totalCapitalPreservedUsd: z.number().positive(),
    total5MonthEconomicAlphaUsd: z.number().positive(),
    netRoiOnEquityPct: z.number().positive(),
    keeperNetProfitPerTxUsd: z.number().positive()
  })
});
```

---

## 5. Automated Finalization & Delivery Sequence

Upon completing the backtest and generating the markdown report, the autonomous agent executes the following final sequence:

1. **Write Session Files:** Write `00-tldr.md`, `01-*.md`, and `README.md` under `research/n-payment/YYYY-MM-DD-<session-slug>/`.
2. **Rebuild Index:** Execute `python3 tools/build-research-data.py` to index the research into `research-data.js` for offline inspection in `index.html`.
3. **Execute Nim-Skill Disciplines:**
   ```bash
   nim-skill workrule check
   nim-skill workrule log --primitive "<primitive>" --effect "<effect>" --resolution-type "<type>"
   nim-skill lessons capture --tool-name "<tool>" --path-glob "<glob>" --what "<issue>" --fix "<fix>"
   nim-skill workspace handoff --goal "<goal>" --output "<summary>" --next "<next_steps>"
   ```
4. **Deliver Response:** Present the executive scorecard, execution sequence, latency profile, and profit models directly to the user in clean Markdown.
