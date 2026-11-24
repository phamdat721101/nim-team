# Recommended validation scope and alternatives

## Three approaches

**A. Read-only oracle monitor and evidence API — recommended first.** It has a narrow public-data path, a concrete reproduced adapter gap and low integration coupling. Its commercial risk is whether anyone will pay beyond obtaining raw data themselves.

**B. Treasury and custody-risk reporting.** It offers a broader operational workflow and can reuse the monitor, but needs verified account mapping and private information for liabilities or restrictions not visible onchain.

**C. Direct custody approval integration.** It sits closer to an institution's transaction workflow, but needs vendor access, explicit policy authority and tested enforcement. It should follow data validation and a real partner requirement rather than being the first assumed product.

These are research recommendations. No product implementation or deployment was authorized in this session.

## One evidence service, several consumers

```mermaid
flowchart TD
  P[Verified publisher mapping] --> D[Read-only XRPL data collection]
  D --> V[Exact decoding and freshness checks]
  V --> E[Evidence response with explicit unknowns]
  E --> M[Monitoring and alerts]
  E --> T[Treasury reports]
  E --> A[Optional custody approval adapter]
  A --> S[Customer-controlled signer]
```

Do not write a new provider per consumer. A single versioned observation contract should carry exact asset identity, quote definition, publisher object IDs, decimal-string value, publication/receipt times, ledger hash/index, validation state, method version, source-verification status and quality reasons.

That contract is a candidate for design review, not code added to the SDK by this research. The current API's number-only price and receipt timestamp are not assumed sufficient for custody decisions.

## Evidence states and behavior

- A valid observation can still be stale for a customer's workload.
- A missing price remains missing. Nominal stablecoin value is a separate assumption requiring explicit policy, not a silent data substitute.
- Publisher labels do not authenticate publisher identity.
- Insufficient independent sources are reported as such, even if numerical dispersion is zero.
- An unsupported feature or network remains unsupported; a documentation reference does not activate it.
- A read-only recommendation is distinct from approval authority, signing and settlement.

An adapter may report a price while marking it unusable for a specific decision. It should not destroy historical evidence merely because it fails a current freshness threshold.

## Technical validation criteria

1. Preserve LastUpdateTime and observedAt separately, with explicit units.
2. Reject a fixture beyond a chosen maximum age for a decision requiring that age; the chosen threshold is illustrative until a customer defines the workload.
3. Keep missing/cleared price, valid zero if supported, and an unavailable object as distinct cases.
4. Verify exact asset/issuer and quote mapping, Scale defaults and integer/decimal behavior.
5. Demonstrate that a provider-label change cannot impersonate a verified publisher mapping.
6. Return evidence context from a validated ledger and identify network mismatches.
7. Preserve partial-update semantics and source-count/independence uncertainty.
8. Show that no read-only endpoint accepts secrets or creates a transaction.

For a later signing integration, also test changed transaction digests, expired evidence, changed signer/policy configuration, bypass paths and conflicting data. Those are future requirements; no signer integration was tested here.

## Business validation criteria

Proposed next evidence: interviews with three qualified builder/operator teams, one external read-only integration against a concrete workflow, and one independently expressed willingness to pay or a scoped paid pilot. These are targets, not completed customer research or commitments.

Measure a reproducible problem resolved, integration effort, alerts that lead to a useful decision and support burden. Do not infer a convenience moat or revenue merely from an attractive dashboard or an account's announced product.

## Delivery and ownership

Keep a deterministic validation component suitable for open-source review. Hosted monitoring/history can be a separate paid service. Private custody statements should remain within an agreed access and retention boundary; public dashboards must not expose customer positions or confidential documents without authorization.

Owner review is required before turning these candidate requirements into implementation or operational rules. This analysis requests no automatic activation of a procedure.
