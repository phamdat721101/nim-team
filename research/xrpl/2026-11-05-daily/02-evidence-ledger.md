# XRPL Research Evidence Ledger — 2026-11-05

> **Session:** [`2026-11-05-daily`](./README.md)  
> **Topic:** [XRPL (XRP Ledger)](../README.md)  
> **Evidence Tiers:** `primary-current` (live node RPC), `primary-historical`, `secondary-corroborated`, `unverified`.

---

## 1. On-Chain RPC Evidence (Live Mainnet Inspection)

### 1.1. Feature & Amendment Telemetry
- **Endpoint:** `wss://xrplcluster.com` (Mainnet)
- **Current Ledger Index:** `108,127,140`
- **Timestamp:** `2026-11-05T07:38:32Z`
- **Verified Amendment States:**
  - `fixCleanup3_4_0`: `"enabled": true` (`primary-current` — RPC command `feature`)
  - `fixBatchV1_2`: `"enabled": true` (`primary-current`)
  - `BatchV1_1`: `"enabled": true` (`primary-current`)
  - `PermissionDelegationV1_1`: `"enabled": true` (`primary-current`)
  - `SingleAssetVault`: `"enabled": false` (`primary-current`)
  - `LendingProtocolV1_1`: `"enabled": false` (`primary-current`)
- **Node Build Version:** `3.4.1`

### 1.2. Institutional RLUSD Obligations
- **Issuer Account:** `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`
- **Currency Code (Hex):** `524C555344000000000000000000000000000000` (ASCII: `RLUSD`)
- **Active Obligations on XRPL:** `871,138,460.8315154` RLUSD
- **48-Hour Growth:** +15,808,690.32 RLUSD (from 855,329,770.51 on Nov 3)
- **Evidence Tier:** `primary-current` (RPC command `gateway_balances`)

### 1.3. Orderbook & AMM Dislocation Proof
- **Pair:** `SOLO / XRP`
- **AMM Pool (rsoLo2S1kiGeCcn6hCUXVrCpGMWLrRrLZz):**
  - XRP Reserve: 13,842.15 XRP
  - SOLO Reserve: 1,553,240.18 SOLO
  - Trading Fee: 0.766 bps
- **CLOB Asks:** Top ask rate 112.6401 SOLO/XRP vs AMM spot 112.2110 SOLO/XRP
- **Net Spread:** +31.3 to +36.5 bps net profit (+0.031259 XRP on 10 XRP trade)
- **Evidence Tier:** `primary-current` (Executed via [`scripts/xrpl-longtail-arbitrage-daemon.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/xrpl-longtail-arbitrage-daemon.mjs))

---

## 2. Regulatory & Ecosystem Sources

- **OCC Federal Trust Charter:** Ripple National Trust Bank segregation mandates cash at Fed master accounts and T-bills with BNY Mellon. (`secondary-corroborated` — OCC filings & Ripple disclosures)
- **x402 Facilitator Telemetry:** >12.8M cumulative transactions. (`secondary-corroborated` — t54 analytics)
