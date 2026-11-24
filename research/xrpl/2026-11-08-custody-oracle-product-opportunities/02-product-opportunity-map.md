# Product opportunities and dependencies

These are candidate businesses. Customer segments, willingness to pay and differentiation are hypotheses. “Available now” means a research/MVP path can use current primitives; it does not mean the product is implemented or production-ready.

## 1. Oracle monitor and evidence API — first candidate

**User:** a protocol engineer, wallet builder or operations team that needs to know whether a price can be used.

**Product:** a feed registry with publisher verification status, exact asset/quote mapping, publisher and receipt timestamps, absolute age, missing-field status, selected-source count, agreement statistics and ledger references. Return explicit usable, stale, missing, unverified-source or unsupported states. Thresholds must be consumer-configurable and justified by the intended workload.

**Why it may matter:** this session reproduced time substitution and missing-price fallback in an existing adapter, while the earlier public mainnet example demonstrated that aggregate success alone does not establish freshness.

**MVP:** one supported asset/publisher mapping, an evidence response, monitoring history and one integration example. Use public RPC; no keys or custody API are required. A meaningful public-source mapping is still necessary, and provider identity cannot be inferred from the ledger's Provider label.

**Revenue hypothesis:** a free/open validation library with paid hosted history, alerts, uptime commitments and support. Raw public prices alone are unlikely to justify the offer. Current paying demand is unverified.

## 2. Treasury valuation and reconciliation — next adjacent candidate

**User:** an issuer, treasury operator or small asset manager holding XRPL assets across accounts.

**Product:** exact asset/issuer balances, priced versus unpriced exposure, signer and account settings, issuer restrictions, validated-ledger context and dated reconciliation history. Show available, restricted and externally reported assets separately. USD exposure remains unknown if a suitable price is unavailable.

**MVP:** customer-supplied public addresses, read-only account state and the evidence API. Private liabilities, beneficial ownership and encumbrances require additional customer records; public balances cannot supply them.

**Revenue hypothesis:** monitoring/report subscriptions and integration support. This is a stronger institutional workflow once account mapping and buyer demand are validated, not an assertion of regulatory reporting certification.

## 3. Price-aware custody approval preflight — partner-dependent expansion

**User:** a custody operator or payment team applying value limits or concentration rules.

**Product:** evaluate a proposed payment against fresh observations, destination rules, asset identity and a policy version. Produce an evidence-bound decision that the custody integration can require before signing.

**Dependencies:** authenticated custody API or signer integration, policy ownership, reliable state, recovery behavior and proof that every relevant signing path enforces the result. Do not market an advisory service as an onchain spending restriction. Existing custody products already offer governance; XRPL-specific validation is the proposed specialization, not a proven exclusive capability.

**Revenue hypothesis:** integration fees plus monitored-policy/API support. No vendor access, customer contract or deployment is verified here.

## 4. Reserve-and-liability reconciliation — source-dependent institutional product

**User:** stablecoin/RWA operators, administrators and counterparties.

**Product:** reconcile ledger balances, dated custodian/bank statements, disclosed liabilities and asset restrictions. Preserve source date, coverage, ownership and encumbrance status. Avoid double-counting wrapped, pledged or cross-custody assets.

**Dependencies:** authorized statements and liabilities. A proof-of-balance or signed reserve report is not complete solvency evidence. The service can report what was reconciled, not independently certify undisclosed obligations.

**Revenue hypothesis:** recurring reporting and reconciliation support, subject to obtaining real data access and an appropriate assurance scope.

## 5. Tokenized-asset servicing workflow — operational/legal partner required

**User:** fund administrators and issuers.

**Product:** coordinate valuation notices, eligible subscriptions, cash distributions and redemption instructions, with custody approvals and audit lineage. Market price, administrator NAV and executable redemption liquidity remain separate inputs.

**Dependencies:** issuer/operator authority, legal product rights, reporting policies and supported asset controls. A generic Oracle price object is not a complete NAV/ownership/servicing schema. Start with read-only reporting before proposing financial execution.

## 6. Credit and collateral monitoring — later, narrowly scoped

**User:** credit managers and a verified custody-linked lender.

**Product:** consolidate debt terms, payment evidence, custody restrictions, collateral valuations, covenants and liquidity constraints. Reports can distinguish an impaired loan, stale information and an actual default action.

**Dependencies:** borrower, collateral and legal information. Native XRPL lending/vault amendments are disabled in the fresh capture, and the documented native credit primitive does not supply automatic oracle-triggered collateral liquidation. A separate custody/legal enforcement system must be identified if collateral is involved.

Laguna's announced stablecoin credit direction makes it a possible research/interview target, not a verified customer or integration partner. Its custody and oracle architecture remain unverified.

## Distribution is a shared surface

A paid MCP or API endpoint can expose the monitor, reports and preflight to agents. It is a delivery channel for the same evidence service, not a seventh independent protocol business. Existing HyperMove and payment tooling are candidates for that channel after confirming their actual integration contracts.

## Priority comparison

| Candidate | Public-data starting point | Private-partner dependency | Native lending activation dependency | Priority |
|---|---|---|---|---|
| Oracle monitor/evidence API | Yes | No for first read-only scope | No | First validation candidate |
| Treasury reports | Yes, with supplied accounts | Needed for obligations/encumbrances | No | Adjacent read-only expansion |
| Custody approval preflight | Partial | Yes, for enforced signing | No for supported payments | After data and signer access |
| Reserve/liability reconciliation | Partial | Yes | No | Partner-led |
| Tokenized-asset servicing | Partial | Yes | Not inherently; depends on chosen primitives | Partner-led |
| Native credit integration | Limited | Yes | Yes | Defer native execution |
