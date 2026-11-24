# 02 — Evidence Ledger (2026-10-31)

> Every factual statement in `00-tldr.md`, `01-build-with-all-products.md`, and `03-ecosystem-tech-stack-and-use-cases.md` is audited and categorized below under our empirical evidence hierarchy (Rule #74).

---

## 1. Evidence Classification Ladder

1. **`live-observation`**: Direct on-chain RPC query, API probe, or repository grep executed during this session.
2. **`primary-current`**: First-party announcement, regulatory approval, official SDK repo, or published press release released within the current observation window.
3. **`primary-historical`**: First-party data from prior verified sessions or immutable historical ledger events.
4. **`secondary`**: Independent tech journalism, trade press, or industry news aggregators.
5. **`unverified`**: Single-outlet claims or unconfirmed rumors awaiting primary proof.

---

## 2. Evidence Audit Matrix

| Fact / Claim | Evidence Tier | Source / Verification Method | Detailed Provenance |
|---|---|---|---|
| `xrpld` version `3.4.1` on Mainnet | `live-observation` | Live `server_info` RPC via `xrplcluster.com` | Probed 2026-10-31 02:52:24 UTC, validated ledger `108,014,333`. Satisfies Rule #81 node floor. |
| `fixCleanup3_4_0` majority timestamp `845909182` | `live-observation` | Live `feature` RPC via `xrplcluster.com` | Hex decoded `946684800 + 845909182` = Unix `1792593982` = `2026-10-21T14:46:22Z`. 9.5 days uninterrupted hold. |
| `fixCleanup3_4_0` validator count 33/35 (94.3%) | `live-observation` | Live `api.xrpscan.com/api/v1/amendments` | 33 supporting vs 28 threshold on 35 validator denominator. Supermajority confirmed. |
| `PermissionDelegationV1_1` enabled on Mainnet | `live-observation` | Live `feature` RPC via `xrplcluster.com` | `enabled: true`, confirmed live since Oct 8, 2026 at ledger index 107,524,865. |
| `BatchV1_1` & `fixBatchV1_2` enabled on Mainnet | `live-observation` | Live `feature` RPC via `xrplcluster.com` | `enabled: true`, confirmed live since Oct 9, 2026. |
| `LendingProtocolV1_1` not enabled (19/35) | `live-observation` | Live `feature` RPC & XRPScan API | `enabled: false`, `majority: null`, 19 validators supporting (threshold 28). |
| `SingleAssetVault` not enabled (21/35) | `live-observation` | Live `feature` RPC & XRPScan API | `enabled: false`, `majority: null`, 21 validators supporting (threshold 28). |
| `ConfidentialTransfer` not enabled (20/35) | `live-observation` | Live `feature` RPC & XRPScan API | `enabled: false`, `majority: null`, 20 validators supporting (threshold 28). |
| RLUSD supply on `chain=xrpl` = $707,358,109.94 | `live-observation` | Live `gateway_balances` on issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` | Exact balance: `707358109.9414856` RLUSD (Hex `524C555344...`). |
| RLUSD total supply on `chain=all` = $2.60B | `primary-current` | Official Ripple Swell 2026 Report & Presentation | Announced at Ripple Swell 2026 (Oct 27–29, NYC). Reflects multi-chain issuance. |
| Robinhood × Ripple Partnership | `primary-current` | Official Swell 2026 Press Release / Robinhood announcement | RLUSD on Robinhood Chain / Bitstamp; XRPL institutional settlement. |
| BNY Mellon XRPL & RLUSD Custody Expansion | `primary-current` | BNY Mellon Digital Assets announcement at Swell | Institutional custody support for XRP and RLUSD; tokenized trade finance exploration. |
| C2FO Instant Pay integration with XRPL / RLUSD | `primary-current` | BusinessWire / C2FO announcement (Oct 28) | Working capital invoice financing settled on XRPL via RLUSD in seconds. |
| OCC Regulatory Charter for Ripple National Trust Bank | `primary-current` | U.S. Office of the Comptroller of the Currency / Ripple | Regulatory approval granted to establish federally chartered trust bank for stablecoin reserves. |
| Ripple Treasury "24/7 Returns" Platform | `primary-current` | Ripple corporate announcement at Swell 2026 | Automated enterprise cash deployment into tokenized money market funds. |
| Coinbase Prime & Retail multi-chain RLUSD listing | `primary-current` | Coinbase official announcement | Deposits/withdrawals on XRPL, Ethereum, Base; collateral margin on Global Exchange. |
| x402 cumulative transactions >10M–12M | `primary-current` | RippleX Engineering (J. Ayo Akinyele) announcement | Public statement at Swell / social disclosure; >500k daily settlements. |
| t54 Labs `x402-xrpl` and facilitator role | `primary-historical` | PyPI package repository & t54 official documentation | Core XRPL x402 transport facilitator and trustline risk scoring. |
| V12 Security Disclosure on x402 reference SDKs | `secondary` | The Hacker News (Oct 22, 2026) / V12 report | 25 vulnerabilities disclosed (3 critical); silent patch in SDK v2.23.0+. |
| `n-payment` `@x402/core` version pinned at `2.11.0` | `live-observation` | `/Users/phamdat/payment/n-payment/node_modules/@x402/core/package.json` | Pinned 12 releases behind fix line `2.23.0`–`2.28.0`. |
| `n-payment` `src/client.ts` sign-before-check order | `live-observation` | `/Users/phamdat/payment/n-payment/src/client.ts` grep | Line 497 `adapter.pay()` precedes Line 503 `maxCap` check. Confirms Rule #83 flaw. |
| `_brain/product-state.md` snapshot status | `live-observation` | Local script execution `scripts/product-status.sh` | Regenerated 2026-10-31 09:53 +07; 8 active products, 5 missing on box. |
