# XRPL custody and oracle products: recommendation

**Research cutoff: 8 November 2026. Customer assumption:** prioritize XRPL developers/protocol operators first, then institutional treasury/custody teams. No customer preference response was received before this provisional prioritization.

The strongest first candidate is a **read-only oracle monitor and evidence API**, followed by treasury reporting and a custody approval integration. It can start with public XRPL state, addresses a reproduced data-quality gap in existing code, and does not depend on native vault/lending activation. This is a product hypothesis, not demonstrated demand or an implementation approval.

## Why the layers belong together

- **Custody** controls signing authority and approved asset movements.
- **An oracle** provides an externally sourced observation.
- **A policy service** decides whether an observation is usable for a particular action.
- **XRPL** verifies transaction authorization and applies enabled protocol rules.

A secure signer can authorize a poor financial decision if its data is wrong. A correct price cannot protect a compromised signing key. Token-issuer powers, asset backing and legal claims remain additional dependencies. [Keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys); [OracleSet](https://xrpl.org/docs/references/protocol/transactions/types/oracleset).

## What can start now

| Candidate | First customer hypothesis | Entry point | Dependency |
|---|---|---|---|
| Oracle monitor / evidence API | Protocol operators and wallet builders | Absolute-age checks, missing-price detection, source provenance, alerts | Public RPC and independently verified publisher mapping |
| Treasury valuation and reconciliation | Treasury teams and token issuers | Asset/issuer balances, available versus restricted amounts, priced/unpriced exposure | Public accounts; private obligations require customer data |
| Price-aware approval preflight | Custody operators and payment teams | Bind a proposed payment to fresh data and policy evidence | Signer/custody integration and enforced approval path |
| Reserve-and-liability reconciliation | Stablecoin/RWA operators | Compare onchain assets with dated external statements and disclosed obligations | Authorized custodian/liability sources |
| Tokenized-asset servicing | Fund administrators and RWA issuers | Valuation notices, distributions, eligibility and redemption workflow | Legal product and operational partners |
| Credit/collateral monitoring | Credit managers | Exposure, custody restrictions, covenants and default evidence | Credit/legal data; native lending integration remains gated |

## Concrete existing-code evidence

Local `n-payment` already contains `DiaOracleClient`, `PolicyEngine`, and XRPL treasury/vault clients. In a controlled run of the actual oracle class using a captured mainnet object, a publisher observation approximately **98 minutes old** received the current local timestamp. Removing the RLUSD pair from that fixture made `getRLUSDPrice()` return **1**. The missing-pair case is controlled input, not an observed depeg or production loss. [Reproduction](../../../_ingest/xrpl/2026-11-08-custody-oracle-products/existing-adapter-reproduction.json).

The opportunity is to improve the existing boundary: preserve publisher/receipt times separately, retain unknown values, map exact assets and quote currencies, and expose evidence instead of silently producing a usable-looking number. No application source was changed.

## Current feasibility boundary

Fresh mainnet capture alongside ledger **108196481** shows PriceOracle, MPTokensV1, Credentials, PermissionedDomains, PermissionDelegationV1_1 and BatchV1_1 enabled. SingleAssetVault, LendingProtocol and LendingProtocolV1_1 remain disabled. [Evidence summary](evidence-summary.json).

Ripple Custody already advertises policies, approvals, screening and orchestration. The proposed differentiation is XRPL-specific data quality and integration, not a claim that incumbents lack governance. [Vendor features](https://ripple.com/products/custody/features/).

Use an open-source validation component to earn developer adoption, then test paid monitoring, reporting and integration support. Paid demand, vendor access and an enduring competitive advantage are unverified. [Validation plan](05-validation-and-business-review.md).
