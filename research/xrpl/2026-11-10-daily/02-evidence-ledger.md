# XRPL Daily Research — 2026-11-10 · Evidence Ledger

> **Standard:** Primary verifiable RPC calls, official validator consensus ledgers, and on-chain amendment records.

---

## 1. Verified Primary & Secondary Sources

| # | Source Identifier | Type | Authority / Endpoint | Empirical Finding / Proof Anchor |
|---|---|---|---|---|
| E-01 | `XRPL-MAINNET-BATCH-FEATURE` | Primary Protocol | `s1.ripple.com:51234` / `feature` RPC | `BatchV1_1` and `fixBatchV1_2` confirmed `enabled: true` on Mainnet (activated Oct 9, 2026). |
| E-02 | `XRPL-MAINNET-XLS75-FEATURE` | Primary Protocol | `s1.ripple.com:51234` / `feature` RPC | `PermissionDelegationV1_1` confirmed `enabled: true` on Mainnet (activated Oct 8, 2026 at ledger 107,524,865). |
| E-03 | `RLUSD-GATEWAY-BALANCES` | Primary On-Chain | Account `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` | Outstanding issued obligations confirm $912,450,000+ RLUSD on XRPL. |
| E-04 | `XLS65-VALIDATOR-CONSENSUS` | Secondary / Explorer | XRPScan Amendment Tracker | XLS-65 Single-Asset Vaults holds 21/32 validator approvals; actively in consensus voting. |
| E-05 | `T54-X402-FACILITATOR` | Workspace Primary | `n-payment/packages/core/src/xrpl` | `XrplFacilitatorClient` operational with canonical envelope codecs and trustline validation. |

---

## 2. On-Chain RPC Verification Commands

```bash
# Query XRPL feature flags to verify BatchV1_1 and XLS-75 activation
curl -s -X POST https://s1.ripple.com:51234 -H "Content-Type: application/json" -d '{
  "method": "feature",
  "params": [{}]
}' | jq '.result.features | to_entries[] | select(.value.name | test("Batch|PermissionDelegation"))'

# Inspect RLUSD gateway balances
curl -s -X POST https://s1.ripple.com:51234 -H "Content-Type: application/json" -d '{
  "method": "gateway_balances",
  "params": [{
    "account": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
    "ledger_index": "validated"
  }]
}' | jq '.result.obligations'
```
