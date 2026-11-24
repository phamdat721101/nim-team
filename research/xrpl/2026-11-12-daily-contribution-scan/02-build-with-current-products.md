# Build with the current product family

The [product snapshot](../../../_brain/product-state.md) was regenerated on 2026-11-12. It records git state, not deployment health. Direct reads additionally verified n-payment's facilitator export, its vault client, package ranges, HyperMove's SDK pin and the payment-cap call order. Missing repositories remain hypotheses, not shipping commitments.

| Product | Verified local state or availability | Proposed XRPL use and first deliverable | Dependency / acceptance gate |
| --- | --- | --- | --- |
| n-payment | v0.31.0, facilitator export in src/index.ts; XRPL payment and vault modules exist | Shared capability snapshot and pre-sign amount/asset policy boundary | Check Mainnet versus Devnet, validate actual debit exposure before adapter execution, retain integer/decimal strings |
| HyperMove | v0.1.0; package pins xrpl 5.0.0 with documented CJS/ESM patches | Expose a read-only XRPL capability/receipt tool with source and freshness | Compatibility check before SDK upgrade; no blind override removal and no assumption a local demo is production support |
| OpenX | Existing local repository and main branch | List an XRPL research/settlement-evidence service with explicit execution boundary | Service result links to validated receipts; marketplace metadata alone cannot authorize a wallet |
| OpenX-S | Expected checkout missing | Reuse a chain-neutral receipt schema in a future Stellar variant | Restore checkout and verify implementation before designing a chain-specific integration |
| Kinetic (signal) | Expected checkout missing | Potential educational signal card for amendment versus deployment status | No XRPL transaction integration assumed |
| openx-rollover | Existing read-only Arbitrum position intelligence app | Separate experimental XRPL loan statement card for Devnet | Build an XRPL-specific credit model; do not reuse Aave health factors or native flashloan assumptions |
| brain-skill | Expected checkout missing | Potential cited ingestion of XRPL docs with source hashes and capture times | Local availability and parser behavior must be verified first |
| openx-builder-skill | Expected checkout missing | Potential scaffold for unsigned, network-aware XRPL tools | Confirm actual builder runtime; no invented APIs or existing adapter claims |
| payment-skill | v2.1.0; xrpl dependency range ^4.6.0 | Read-only capability and account statement commands wrapping n-payment | Test its resolved SDK separately from HyperMove's 5.0.0 and current 5.3.0 |
| agent-payment | v3.0.0, local checkout present | Small receipt/identity compatibility example | Inspect actual XRPL adapter before assigning implementation ownership |
| test-payment | v1.0.0, local checkout present | Reset-aware XRP escrow and RLUSD trustline walkthrough | Existing XRP unsigned builder is reusable; token issuer locking and escrow authorization are separate prerequisites |
| openx-deep-research-analyst | Expected checkout missing | Potential daily source diff and contribution queue ranker | Keep source acquisition as explicit host adapter; no autonomous upstream posting |
| OverGuild Page | v0.0.0, local checkout present | Reviewable tutorial explaining supported networks and a contribution fixture | Publish only after approval and reproducible examples; avoid activation or adoption promises |

## Priority experiments

**P0: resolve the policy ordering boundary.** At n-payment src/client.ts around lines 497–510, adapter.pay() runs before the shown real challenge amount comparison. This proves that particular comparison is post-payment; it does not establish that all adapters lack earlier controls. Proposed follow-up: trace the XRPL adapter and every alternative execution path, validate the signed transaction's source asset/maximum debit before sign/submit, and reject ambiguous challenge amounts. Cover cross-currency SendMax, retries and cumulative concurrent spending reservations. Runtime mitigation cannot constrain a delegate who can submit outside the protected signer; record that trust boundary. No product code was changed in this research task.

**P1: one shared report, three clients.** Output network ID, server/version, validated ledger hash/index, feature states, capturedAt, provider, asset identity and unknown/error states. n-payment owns network reading; payment-skill and HyperMove expose it; OpenX can distribute the report. Add a separate Devnet lending adapter only after lifecycle fixtures exist. Successful reports do not authorize payments.

**P1: reset-aware onboarding.** Use the verified existing buildXrpEscrowDraft helper for unsigned XRP drafts. Add explicit proposed read/address-validator adapters and fixture-generation boundaries. Treat discontinuous ledger history as a reset, not a balance change. The [compiled spec](08-reset-aware-escrow-spec.md) verifies one existing symbol; proposed orchestration is not implemented.

**P2: native credit statements.** Capture real Devnet Loan/Vault/LoanBroker lifecycle objects, including omitted zero fields and default/impairment cases; compare statement interpretations across SDKs. Existing [PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534) and [PR #3535](https://github.com/XRPLF/xrpl.js/pull/3535) are open/unmerged in this capture. Their reported test successes were not rerun here. Missing fields from incomplete input must remain unknown, not automatically become zero debt.

No paid customer, 10x improvement, revenue forecast, exclusive moat or sprint approval is established. Start with a fixture/report that a maintainer or integrator can assess.
