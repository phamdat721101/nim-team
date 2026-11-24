# 05 — nim-deliver & E2E Verification Specification

**Topic:** [`openx-research`](../README.md)  
**Date:** 2026-09-26  
**Product:** `openx-rollover` (`../../openx/openx-rollover`)  

---

## 1. Deterministic System Map & Seam Boundaries

To fulfill the `nim-deliver` contract, the data flow and system boundaries are strictly defined across four runtime isolation zones:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ZONE 1: BROWSER CLIENT (Next.js 15 Client Components)                         │
│ • Reads: /explore (Matrix cards), /positions/[id] (Dossier), /simulate/[id]  │
│ • Emits: Public address string, scenario bounds, view transitions             │
│ • Invariant: Never receives unmasked public addresses in public feeds.        │
│ • Invariant: Zero wallet private key access; zero signing or calldata.        │
└──────────────────────────────────────┬────────────────────────────────────────┘
                                       │ HTTP POST / GET (JSON)
                                       ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│ ZONE 2: BFF & VALIDATION RUNTIME (Next.js Route Handlers)                     │
│ • Validates Zod schemas (PositionScanRequest, BacktestRequest, ExploreFeed)   │
│ • Computes deterministic input hashes via sha256                              │
│ • Enforces fail-closed oracle staleness checks                                │
│ • Normalizes cash-flow run-rates (daily, monthly, annual USD)                 │
└───────────────────┬───────────────────────────────────────┬───────────────────┘
                    │                                       │
     Postgres Query │ Repository Pattern      Provider HTTP │ Correlated JSON
                    ▼                                       ▼
┌───────────────────────────────────────┐ ┌─────────────────────────────────────┐
│ ZONE 3: PERSISTENCE (PostgreSQL / Mem)│ │ ZONE 4: PROVIDER ADAPTER (n-payment)│
│ • Stores immutable PositionSnapshots  │ │ • Protocol Lenses (Dolomite, Morpho)│
│ • Stores BacktestResults & Provenance │ │ • Pinned Block Anvil Fork runner    │
│ • Deduplicates active simulation jobs │ │ • Cleans up ephemeral fork ports    │
└───────────────────────────────────────┘ └─────────────────────────────────────┘
```

---

## 2. The 5 Seam Chaos Threats

| ID | Seam Boundary | Threat Hypothesis | Expected System Behavior |
|---|---|---|---|
| **CHAOS-01** | Client → BFF | Malformed EVM address or SQL injection attempt in input | Zod schema validation fails immediately (`400 Bad Request`); error rendered gracefully without unhandled exception. |
| **CHAOS-02** | BFF → Protocol RPC | Archive RPC timeout (> 2000ms) or dropped connection | Times out fail-closed; returns `UPSTREAM_504` with structured error code; disables simulation. |
| **CHAOS-03** | Oracle → Snapshot | TWAP oracle age exceeds safety window (> 900s) | Snapshot status set to `PARTIAL` / `STALE`; eligibility rule `MIN_HEALTH_FACTOR` / `ORACLE_STALE` triggers failure; blocks simulation. |
| **CHAOS-04** | Client → Worker | Rapid double-click on "RUN BACKTEST" with identical inputs | Input hash deduplication returns existing queued job ID; avoids duplicate Anvil fork execution. |
| **CHAOS-05** | Worker → Fork | Anvil process killed or simulation fails mid-execution | Cleanup hook terminates child process, releases port, and logs `fork.cleanedUp: true` marker. |

---

## 3. The 5 Local Edge Proofs (EDGE-01 to EDGE-05)

Every release candidate must pass all 5 edge proofs in local automated test suites:

### EDGE-01: Multi-Protocol Discovery Ingestion Proof
- **Test File:** `tests/service.test.ts`
- **Assertion:** Scanning on-chain addresses across `dolomite_margin`, `morpho_blue`, and `aave_v3` returns valid `PositionSnapshot` records with pinned block provenance and non-empty token addresses.

### EDGE-02: Cash-Flow Run-Rate & Margin Radar Proof
- **Test File:** `tests/domain.test.ts`
- **Assertion:** `CashFlowSummary` correctly calculates positive net carry for PT collateral (`collateralApyPct > borrowApyPct`) and verifies:
  $$\text{annualNetCashFlowUsd} = \text{collateralUsd} \times \text{collateralApyPct} - \text{debtUsd} \times \text{borrowApyPct}$$

### EDGE-03: Address Masking & Pseudonymity Proof
- **Test File:** `tests/service.test.ts`
- **Assertion:** `exploreFeed()` items never expose the complete 42-character EVM address; borrower field matches `/^0x[a-f0-9]{4}…[a-f0-9]{4}$/`.

### EDGE-04: Deterministic Backtest & Anvil Cleanup Proof
- **Test File:** `tests/service.test.ts`
- **Assertion:** Running `queueSimulation()` and `processOneJob()` produces an immutable `BacktestResult` where `provenance.fork.cleanedUp === true`.

### EDGE-05: Fail-Closed Stale Oracle Ineligibility Gate Proof
- **Test File:** `tests/opportunity.test.ts`
- **Assertion:** A snapshot bearing `warning.code === 'ORACLE_STALE'` receives an opportunity score of `0` and `eligible: false`, blocking execution review.

---

## 4. Verification Commands

```bash
# In openx-rollover directory:
pnpm lint            # Verify TypeScript types with zero emit errors
pnpm test            # Run all 4 unit test suites (Vitest)
pnpm build           # Verify Next.js production bundle compilation
pnpm test:e2e        # Run Playwright end-to-end integration tests
```
