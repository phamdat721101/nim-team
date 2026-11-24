# 03 — Specification: Canonical APSD-L v2 Schema & Agent Decision Flow

This document specifies the **Autonomous Position Statement Document — Lending (APSD-L v2)** format, its canonical serialization rules, SHA-256 cryptographic verification, and the operational agent decision loop.

---

## 1. Complete Canonical JSON Payload Example

```json
{
  "report_id": "8f3b2c14-5e7a-49d2-b0a9-3d7ce68c910b",
  "statement_type": "lending_position_audit",
  "version": "apsd-l-v2.0",
  "visibility": "public",
  "source_chain": "arbitrum",
  "source_block": "250100200",
  "source_timestamp": "2026-09-11T12:00:00.000Z",
  "finality": "finalized",
  "wallet_address": "0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3",
  "venue": "Aave v3 (Arbitrum)",
  "market_identifier": "0x794a61358d6845594f94dc1db02a252b5b4814ad",
  
  "position_accounting": {
    "collateral_usd": 12500.00,
    "debt_usd": 3500.00,
    "net_equity_usd": 9000.00,
    "collateral_assets": [
      {
        "symbol": "WETH",
        "contract": "0x82af49447d8a07e3bd95bd0d56f35241523fbab1",
        "units": 4.166667,
        "oracle_price_usd": 3000.00,
        "usd_value": 12500.00,
        "liquidation_threshold_pct": 0.825
      }
    ],
    "debt_assets": [
      {
        "symbol": "USDC",
        "contract": "0xaf88d065e77c8cc2239327c5edb3a432268e5831",
        "units": 3500.00,
        "oracle_price_usd": 1.00,
        "usd_value": 3500.00,
        "borrow_mode": "variable"
      }
    ]
  },

  "the_graph_telemetry": {
    "subgraph_id": "morpho-association/morpho-blue-arbitrum",
    "market_total_supplied_usd": 82400000.0,
    "market_total_borrowed_usd": 62624000.0,
    "market_available_liquidity_usd": 19776000.0,
    "utilization_rate": 0.76,
    "kink_optimal_utilization": 0.9,
    "kink_headroom_pct": 14.0,
    "utilization_24h_volatility_pct": 2.45,
    "supply_apy_pct": 4.15,
    "borrow_apy_pct": 5.46,
    "historical_liquidations_24h": 0,
    "regime_classification": "REGIME_STEADY"
  },

  "oneinch_telemetry_and_execution": {
    "spot_price_usd": 3504.2,
    "oracle_price_usd": 3500.0,
    "oracle_dex_divergence_bps": 12.0,
    "divergence_status": "NORMAL_ALIGNED",
    "deleveraging_route": {
      "source_token": "wstETH",
      "target_token": "USDC",
      "router_version": "v5.2",
      "protocols_used": ["Curve", "Uniswap_V3"],
      "estimated_slippage_pct": 0.04
    },
    "fusion_readiness": {
      "gasless_enabled": true,
      "mev_protection": "resolver_dutch_auction",
      "order_type": "EIP-712_intent"
    }
  },

  "pnl_attribution": {
    "realized_pnl_usd": 0.0,
    "unrealized_pnl_usd": 944.2,
    "accrued_lending_interest_usd": 142.3,
    "accrued_borrow_interest_usd": -48.1,
    "collateral_price_drift_usd": 850.0,
    "execution_costs_usd": 0.0,
    "pnl_methodology": "The Graph indexed continuous NAV mark-to-market against baseline deposit block 249500000."
  },

  "risk_engine_audit": {
    "ltv": 0.28,
    "ltv_hard_cap": 0.4,
    "ltv_safe_target": 0.32,
    "ltv_status": "CONSERVATIVE_SAFE",
    "health_factor": 3.0714,
    "health_factor_minimum": 1.5,
    "health_factor_status": "ROBUST",
    "liquidation_price_usd": 1139.53,
    "liquidation_buffer_pct": 67.44
  },

  "actionable_allocation_vector": {
    "max_safe_borrow_capacity_usd": 11536000.0,
    "max_safe_deposit_capacity_usd": 15000000.0,
    "agent_exit_liquidity_ratio": 0.00035,
    "exit_safety_band": "IMMEDIATE_EXIT_SAFE",
    "recommended_action": "MAINTAIN_OR_EXPAND_UP_TO_CAP"
  },

  "decision_context_card": "CARD:LEND:v2|MORPHO:ARB:wstETH-USDC|B:250100200|TS:2026-09-11T13:45Z|POS:C=$25000|D=$7000|LTV=28.0%[CAP:40%]|HF=3.07[MIN:1.5]|BUF=67.4%|MKT:U=76.0%[KINK:90%|HEAD=+14.0%]|GRAPH:VOL=2.45%|1INCH:DIV=+12bps|FUSION:READY|REGIME:STEADY|SIG:VERIFIED",

  "status": "received",
  "summary": "Morpho Blue wstETH/USDC: Collateral $25,000 vs Debt $7,000. LTV 28.00% (Cap: 40%). Health factor 3.07. The Graph reports steady 14.0% kink headroom; 1inch spot aligns at +12 bps divergence with gasless Fusion route verified.",
  "attestation": {
    "status": "pending",
    "chain": "arbitrum"
  },
  "content_hash": "5b8c6acf3d04e1e4ddfe46f4b498249f001eb07099fbabf5b9e0db4821b8e2d4"
}
```

---

## 2. Canonical Serialization & Cryptographic Hashing

To ensure immutable auditability and prevent replay attacks, the statement must be hashed using deterministic JSON canonicalization:

```python
import json
import hashlib

def canonicalize_and_hash(statement_payload: dict) -> str:
    # 1. Create shallow copy excluding content_hash
    raw_payload = {k: v for k, v in statement_payload.items() if k != "content_hash"}
    
    # 2. Serialize with sorted keys and minimal whitespace separators
    canonical_json = json.dumps(raw_payload, sort_keys=True, separators=(',', ':'))
    
    # 3. Compute lowercase 64-hex SHA-256 string
    return hashlib.sha256(canonical_json.encode('utf-8')).hexdigest().lower()
```

---

## 3. End-to-End Operational Lifecycle Workflow

```
[1. Telemetry Ingestion]
      │  Query on-chain reserves, oracle feeds, and borrow/supply indices
      ▼
[2. Deterministic Risk Engine & State Math]
      │  Calculate LTV, HF, Liquidation Buffer, Kink Headroom, and PnL Decomposition
      ├─► IF LTV > 0.40: ABORT & Log CRITICAL_EXCEEDS_CAP
      ├─► IF HF < 1.50: FLAG ELEVATED_RISK
      ▼
[3. Synthesize Canonical APSD-L Payload]
      │  Construct structured JSON + generate 110-Token Decision Context Card
      │  Compute canonical SHA-256 content_hash
      ▼
[4. OpenX Gateway Sidecar Submission (:7411)]
      │  POST /v1/agents/:id/statements (Stores in SQLite & Decentralized 0G Storage)
      │  POST /v1/agent/memory/episode (Registers episodic memory in REM memory)
      ▼
[5. Cognitive Memory & Decision Engine]
      │  LLM consumes Decision Context Card in <150 tokens
      │  Compares RAYV across venues (Aave, Morpho, Compound, Fluid)
      │  Issues allocation order within capacity bounds ($S_max$)
```

---

## 4. Integration with `nim-skill` Reliability Harness

When an agent executes the lending research and allocation workflow:

1. **`guard.validate`**: Validates telemetry payload against Zod schema and checks wallet allowlists.
2. **`guard.checkPolicy`**: Enforces strict LTV $\le 0.40$ hard cap. Throws `GuardError` if violated.
3. **`errorHandler.run`**: Catches transient RPC timeouts, classifying them as `TRANSIENT` with exponential backoff.
4. **`enforcer.verifyOrHeal`**: Runs unbypassable verification ensuring:
   - `content_hash` exactly matches canonical SHA-256 calculation.
   - `decision_context_card` is nonempty and conforms to token ceiling.
   - `risk_engine_audit.ltv` is strictly within allowable thresholds.
5. **`monitor.capture`**: Emits execution traces to `.nim/traces.jsonl` with token-accounting ROI.
