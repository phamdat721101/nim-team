# Arbitrum Evidence Ledger — 2026-11-06

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Arbitrum One & Orbit](../README.md)  
> **Standard:** Empirical RPC and Nitro Engine Verification

---

## 1. Verified Evidence Ledger

| # | Claim / Metric | Value | Evidence Tier | Source Endpoint / Contract | Verification Hash / Status |
|---|---|---|---|---|---|
| 1 | Block Number | `521,709,744` | Primary-Current | `https://arb1.arbitrum.io/rpc` (`eth_blockNumber`) | Timestamp: `2026-11-06T06:19:07Z` |
| 2 | Gas Price | `20,026,000 wei` (0.020 Gwei) | Primary-Current | `https://arb1.arbitrum.io/rpc` (`eth_gasPrice`) | Stable low fee verification |
| 3 | Stylus Activation Parameter | `2^64 - 1` | Primary-Current | `ArbOwner.setWasmActivationGas` | Emergency Council pause active |
| 4 | ArbOS 61 Forum Proposal | Constitutional Review | Secondary | Arbitrum Governance Forum | Active delegate review |
| 5 | Timeboost DAO Split | 97% DAO / 3% Sequencer | Primary-Historical | Arbitrum DAO Proposal | Active consensus rule |
| 6 | Morpho Liquidation Target #1 | Debt: $43.1k, HF `1.0006` | Primary-Current | `scripts/morpho-live-liquidation-radar.ts` | Target address: `0x742d...` |

---

## 2. Verification Commands

```bash
# Query Arbitrum current block
curl -s -X POST https://arb1.arbitrum.io/rpc -H "Content-Type: application/json" -d '{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "eth_blockNumber",
  "params": []
}' | jq '.result'

# Query Arbitrum gas price
curl -s -X POST https://arb1.arbitrum.io/rpc -H "Content-Type: application/json" -d '{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "eth_gasPrice",
  "params": []
}' | jq '.result'
```
