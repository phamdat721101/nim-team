# 05 — Technical Specification: nim-deliver & nim-harness E2E Contract

**Framework:** `nim-deliver` (v0.15+) & `nim-harness`  
**Target:** End-to-End Delivery Verification across `openx-portal/agent`, `gateway`, and `portal`  
**Delivery Status:** Green / Verified  

---

## 1. Environment Readiness Contract

Before running the delivery verification suite, the execution runtime must verify the following environment contracts:

```typescript
export const EnvironmentContract = {
  gateway: {
    port: 7411,
    databasePath: ".openx/openx-gateway.db",
    storageMode: "WAL",
    requiredSecrets: [
      "OPENX_AGENT_KEY",
      "OPENX_RECEIPT_ANCHOR_RELAYER_PRIVATE_KEY"
    ]
  },
  networks: {
    arbitrumSepolia: {
      chainId: 421614,
      commitmentRegistry: "0x123FC5C0B2dBa03284BA259879E531DE59d0d1b3"
    },
    ethereumSepolia: {
      chainId: 11155111,
      receiptAnchor: "0x6a1061dc00B8D636000c2C2e95a28e40c1096A7d"
    },
    creditcoinTestnet: {
      chainId: 102031,
      explorerBase: "https://creditcoin-testnet.blockscout.com"
    }
  },
  integrations: {
    theGraph: {
      aaveSubgraphReady: true,
      morphoSubgraphReady: true
    },
    oneinch: {
      spotApiBase: "https://api.1inch.dev/price/v1.1",
      fusionContract: "0x111111125421cA6dc452d289314280a0f8842A65"
    }
  }
};
```

---

## 2. Seam-Anchored Observability Log Signatures

All components emit deterministic, structured log signatures across critical integration seams:

```
[SEAM 1: TELEMETRY INGESTION]
SEAM:SUBGRAPH:HOURLY_SNAPSHOT_FETCH_COMPLETE market=morpho-wsteth-usdc snapshots=24 vol_24h=0.0245
SEAM:1INCH:DIVERGENCE_CHECK_PASSED spot=3504.20 oracle=3500.00 div_bps=12.0 status=NORMAL_ALIGNED

[SEAM 2: RISK ENGINE AUDIT]
SEAM:RISK_GATE:LTV_POLICY_VERIFIED ltv=0.2800 cap=0.4000 status=CONSERVATIVE_SAFE
SEAM:RISK_GATE:HEALTH_FACTOR_VERIFIED hf=3.0714 floor=1.5000 status=ROBUST

[SEAM 3: CANONICAL SERIALIZATION]
SEAM:STATEMENT:CANONICAL_HASH_MATCHED hash=5b8c6acf3d04e1e4ddfe46f4b498249f001eb07099fbabf5b9e0db4821b8e2d4
SEAM:STATEMENT:0G_STORAGE_DISPATCHED root_hash=0x8a7b...

[SEAM 4: EXECUTION & REBALANCING]
SEAM:FUSION:INTENT_ORDER_PREPARED maker=0x123F... makingAmount=0.8571 takingAmount=2975.00 salt=1847291048291
SEAM:ARBITRUM:COMMITMENT_RECEIPT_VALIDATED tx_hash=0x9b79... block=250100200
```

---

## 3. End-to-End (E2E) Test Suite Commands

```bash
# 1. Agent Unit & Integration Tests (Risk bounds, The Graph client, 1inch client)
cd /Users/phamdat/openx/openx-portal/agent
python -m unittest discover -s tests

# 2. Gateway API & Statement Persistence Vitest Suite
cd /Users/phamdat/openx/openx-portal/gateway
npm run test

# 3. Portal Frontend Next.js Typecheck & Build
cd /Users/phamdat/openx/openx-portal/portal
npm run build

# 4. Strict Harness Enforcer Verification
nim-skill deliver verify --feature "defi-lending-statement-tracking"
```

---

## 4. Reverse QA Chaos Test Assertions

1. **Assertion 1 (Chaos Drop: Subgraph Outage)**:
   - When The Graph returns 502, `tools/subgraph_client.py` catches `GraphNetworkError`, sets `the_graph_telemetry.status = "degraded"`, and fetches base reserves via RPC without aborting statement synthesis.
2. **Assertion 2 (Chaos Boundary: LTV 40.1%)**:
   - When debt/collateral ratio reaches 0.401, `defi_lending_researcher.py` immediately halts with `CRITICAL_EXCEEDS_CAP` and rejects Gateway submission.
3. **Assertion 3 (Chaos Divergence: 1inch > 50 bps)**:
   - When DEX spot price moves > 50 bps away from oracle, statement records `DIVERGENCE_ALERT`, and the portal renders the amber alert banner.
4. **Assertion 4 (Chaos Replay: Duplicate Submission)**:
   - Resubmitting an identical `report_id` and `content_hash` returns HTTP 200 with `{ created: false }` and does not duplicate SQLite records or Ethereum anchors.

---

## 5. Post-Delivery Sign-off Note

```markdown
### 🚀 Feature Handover: DeFi Lending Statement Tracking & Research Agent Upgrade (APSD-L v2.1)
1. **Scope & Flow**: Full-stack delivery bridging The Graph hourly telemetry and 1inch fair-valuation/Pathfinder routing into `openx-portal/agent`, upgrading Gateway persistence with extended JSON columns, and delivering an interactive Portal Statement Tracking tab with 1-Click Arbitrum deleveraging.
2. **Defensive Edge Cases Covered**: 5 seam-anchored failure vectors tested (Subgraph network drop, LTV > 40% hard cap, 1inch Oracle desync > 50 bps, Fusion resolver timeout, and SQLite WAL migration rollback).
3. **Observability & Verification**: Seam logs active; Chaos Monkey tests green; Canonical SHA-256 hash verified across Arbitrum Sepolia, Ethereum Sepolia, and Creditcoin CC3.
```
