# 02 — Perpetual Fixed-Yield WebMCP Tool Suite & Schemas

> **Session:** 2026-09-19 · **Topic:** Formal Tool Definitions, JSON Schemas, Annotations, and Input/Output Contracts for WebMCP Fixed Yield  
> **Interface Standard:** W3C WebML CG `ModelContextTool` Dictionary  
> **DeFi Engine Integration:** Pendle PT-GM, GMX v2, Robinhood Chain pfUSDC, Morpho Blue Rollover Router

---

## 1. Tool Suite Overview

The WebMCP integration exposes five focused, deterministic tools directly to the browser agent host:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                           WEBMCP PERPETUAL FIXED-YIELD TOOL SUITE                                │
├───────────────────────────────┬───────────────┬──────────────────────────────────────────────────┤
│ Tool Name                     │ Read-Only?    │ Primary Function                                 │
├───────────────────────────────┼───────────────┼──────────────────────────────────────────────────┤
│ 1. inspect_vault_telemetry    │ YES (Hint: T) │ Audits live APY, collateral ratio, & Merkle root │
│ 2. simulate_allocation        │ YES (Hint: T) │ Projects returns & stress tests negative funding │
│ 3. allocate_to_vault          │ NO  (State)   │ Executes deposit into pfUSDC via session key     │
│ 4. trigger_atomic_rollover    │ NO  (State)   │ Programmatically executes 8-hop flash roll       │
│ 5. redeem_from_buffer         │ NO  (State)   │ Instantly withdraws USDC from 15% RWA buffer     │
└───────────────────────────────┴───────────────┴──────────────────────────────────────────────────┘
```

---

## 2. Tool 1: `inspect_vault_telemetry`

### Specification
Allows an autonomous AI agent to inspect live, verifiable on-chain metrics, portfolio allocations, and solvency proofs before allocating capital.

- **Name:** `inspect_vault_telemetry`
- **Title:** "Inspect Perpetual Fixed-Yield Vault Telemetry"
- **Annotations:** `{ readOnlyHint: true, untrustedContentHint: false }`

#### Input Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "include_merkle_proof": {
      "type": "boolean",
      "default": true,
      "description": "Whether to return the latest cryptographic Merkle solvency proof."
    }
  }
}
```

#### Output Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": [
    "vault_address",
    "total_assets_usd",
    "net_fixed_apy",
    "portfolio_breakdown",
    "solvency_ratio",
    "days_until_pt_maturity"
  ],
  "properties": {
    "vault_address": { "type": "string" },
    "total_assets_usd": { "type": "number" },
    "net_fixed_apy": { "type": "number", "example": 0.1045 },
    "portfolio_breakdown": {
      "type": "object",
      "properties": {
        "pt_gm_weight": { "type": "number", "example": 0.60 },
        "pt_gm_gross_apy": { "type": "number", "example": 0.1420 },
        "gmx_basis_weight": { "type": "number", "example": 0.25 },
        "gmx_basis_gross_apy": { "type": "number", "example": 0.1150 },
        "robinhood_rwa_buffer_weight": { "type": "number", "example": 0.15 },
        "rwa_buffer_apy": { "type": "number", "example": 0.0510 }
      }
    },
    "solvency_ratio": { "type": "number", "example": 1.0000 },
    "days_until_pt_maturity": { "type": "integer", "example": 42 },
    "merkle_root": { "type": "string" }
  }
}
```

---

## 3. Tool 2: `simulate_allocation`

### Specification
Simulates the exact financial performance of a proposed deposit over time, modeling fee deductions, compound growth, and downside performance under bear market funding inversions.

- **Name:** `simulate_allocation`
- **Title:** "Simulate Vault Capital Allocation"
- **Annotations:** `{ readOnlyHint: true, untrustedContentHint: false }`

#### Input Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["deposit_amount_usdc", "duration_days"],
  "properties": {
    "deposit_amount_usdc": {
      "type": "number",
      "minimum": 10,
      "description": "Amount of USDC to simulate depositing."
    },
    "duration_days": {
      "type": "integer",
      "minimum": 1,
      "maximum": 3650,
      "description": "Holding period in days."
    },
    "stress_test_negative_funding": {
      "type": "boolean",
      "default": false,
      "description": "If true, simulates return assuming GMX perps experience -4.0% negative funding rates."
    }
  }
}
```

#### Output Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": [
    "initial_deposit_usdc",
    "projected_final_value_usdc",
    "net_dollar_gain",
    "effective_net_apy",
    "buffer_instant_withdrawal_eligible"
  ],
  "properties": {
    "initial_deposit_usdc": { "type": "number" },
    "projected_final_value_usdc": { "type": "number" },
    "net_dollar_gain": { "type": "number" },
    "effective_net_apy": { "type": "number" },
    "buffer_instant_withdrawal_eligible": { "type": "boolean" },
    "fee_breakdown_usd": {
      "type": "object",
      "properties": {
        "performance_fee_usd": { "type": "number" },
        "keeper_reserve_usd": { "type": "number" }
      }
    }
  }
}
```

---

## 4. Tool 3: `allocate_to_perpetual_vault`

### Specification
Executes an on-chain capital allocation into `pfUSDC` on Robinhood Chain using the active browser wallet session, EIP-712 Permit2 authorization, or an ERC-7579 session key.

- **Name:** `allocate_to_perpetual_vault`
- **Title:** "Allocate Capital to Perpetual Vault"
- **Annotations:** `{ readOnlyHint: false, untrustedContentHint: false }`

#### Input Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["amount_usdc", "min_acceptable_apy"],
  "properties": {
    "amount_usdc": {
      "type": "number",
      "minimum": 10,
      "description": "USDC amount to deposit."
    },
    "min_acceptable_apy": {
      "type": "number",
      "example": 0.1000,
      "description": "Minimum acceptable net APY. Reverts if vault APY falls below this floor."
    },
    "use_session_key": {
      "type": "boolean",
      "default": true,
      "description": "Whether to sign via automated ERC-7579 session key or prompt user for signature."
    }
  }
}
```

#### Output Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": [
    "status",
    "transaction_hash",
    "shares_minted",
    "allocated_usdc",
    "new_vault_balance_usd"
  ],
  "properties": {
    "status": { "type": "string", "enum": ["SUCCESS", "REVERTED", "PENDING"] },
    "transaction_hash": { "type": "string" },
    "shares_minted": { "type": "number" },
    "allocated_usdc": { "type": "number" },
    "new_vault_balance_usd": { "type": "number" },
    "block_number": { "type": "integer" }
  }
}
```

---

## 5. Tool 4: `trigger_atomic_rollover`

### Specification
Allows an autonomous keeper or monitoring agent to trigger the 8-hop atomic flash rollover on Arbitrum One if the current maturity tranche has reached the rebalancing window.

- **Name:** `trigger_atomic_rollover`
- **Title:** "Trigger Atomic Flash Rollover"
- **Annotations:** `{ readOnlyHint: false, untrustedContentHint: false }`

#### Input Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["target_pendle_market_id"],
  "properties": {
    "target_pendle_market_id": {
      "type": "string",
      "description": "The contract address of the new quarterly Pendle PT market on Arbitrum One."
    },
    "max_acceptable_slippage_bps": {
      "type": "integer",
      "default": 15,
      "description": "Maximum price impact tolerance in basis points (15 bps = 0.15%)."
    }
  }
}
```

#### Output Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": [
    "status",
    "rolled_capital_usd",
    "new_pt_maturity_timestamp",
    "new_fixed_apy",
    "arbitrum_tx_hash"
  ],
  "properties": {
    "status": { "type": "string", "enum": ["ROLLED_SUCCESSFULLY", "SKIPPED_NOT_MATURE", "FAILED"] },
    "rolled_capital_usd": { "type": "number" },
    "new_pt_maturity_timestamp": { "type": "integer" },
    "new_fixed_apy": { "type": "number" },
    "arbitrum_tx_hash": { "type": "string" },
    "gas_consumed_usd": { "type": "number" }
  }
}
```

---

## 6. Tool 5: `redeem_from_liquidity_buffer`

### Specification
Permits immediate redemption of `pfUSDC` shares back into liquid USDC via the 15% local liquid buffer on Robinhood Chain without waiting for cross-chain unwinding.

- **Name:** `redeem_from_liquidity_buffer`
- **Title:** "Redeem from Local Buffer"
- **Annotations:** `{ readOnlyHint: false, untrustedContentHint: false }`

#### Input Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["shares_to_burn"],
  "properties": {
    "shares_to_burn": {
      "type": "number",
      "minimum": 1,
      "description": "Quantity of pfUSDC vault shares to redeem."
    },
    "min_usdc_out": {
      "type": "number",
      "description": "Minimum acceptable USDC returned."
    }
  }
}
```

#### Output Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": [
    "status",
    "usdc_redeemed",
    "remaining_shares",
    "transaction_hash"
  ],
  "properties": {
    "status": { "type": "string", "enum": ["REDEEMED_INSTANTLY", "QUEUED_CROSS_ORBIT", "FAILED"] },
    "usdc_redeemed": { "type": "number" },
    "remaining_shares": { "type": "number" },
    "transaction_hash": { "type": "string" }
  }
}
```

In [`03-client-runtime-implementation-and-session-key-security.md`](./03-client-runtime-implementation-and-session-key-security.md), we implement the full client-side TypeScript manager that registers these tools with `document.modelContext`.
