# Upstream contribution draft: Loan fields omitted at zero

Status: local draft. Target: XRPLF/xrpl-dev-portal, `docs/references/protocol/ledger-data/ledger-entry-types/loan.md`. No PR or maintainer message sent.

Proposed title: **docs: clarify default-valued Loan fields omitted at zero**

Proposed description:

The Loan reference marks default-valued fields as required, so consumers can assume that a repaid loan returns explicit zero values. Core ledger formats declare these fields `SoeDefault`, and the SDK compatibility work in [xrpl.js #3534](https://github.com/XRPLF/xrpl.js/pull/3534) documents the absent-field behavior. Mark these table entries optional and explain how omitted defaults differ from incomplete responses.

The [patch](07-loan-default-fields.patch) changes these 16 fields:

`LoanOriginationFee`, `LoanServiceFee`, `LatePaymentFee`, `ClosePaymentFee`, `OverpaymentFee`, `InterestRate`, `LateInterestRate`, `CloseInterestRate`, `OverpaymentInterestRate`, `GracePeriod`, `PreviousPaymentDueDate`, `NextPaymentDueDate`, `PaymentRemaining`, `PrincipalOutstanding`, `TotalValueOutstanding`, `ManagementFeeOutstanding`.

Source comparison: current rendered documentation and raw master Markdown against core commit `651bb207b4fd876e60c361c0b9639bb805a2e948`. The documentation currently links an older core commit; check the branch/version intended by the documentation before submission. The patch leaves its existing amendment disclaimer and illustrative JSON intact. Broader example JSON type corrections are outside this draft.

Validation completed locally: source-format/table comparison, every proposed field is `SoeDefault`, patch applies cleanly to the captured Markdown, and archived source hashes match. No upstream site build or standalone integration suite was executed. PR author test claims are cited evidence, not our test results.

## Complementary fixture contribution, after the docs patch

The [fixture contract](06-fixture-contract.json) contains synthetic rule examples and expected boundaries, not complete ledger objects or execution receipts. Replace these with full node-returned objects before presenting them as conformance fixtures.

Capture: create broker/vault, establish cover, originate loan, pay normally, repay fully, impair/default in isolated independent scenarios, and inspect available vault assets. Pin the enabled amendments and node build for each scenario. Include repayment metadata and rounding boundaries, permission failure and missing/partial object reads. Confirm each transaction's supported flags against the pinned implementation.

Acceptance criteria:

- Complete repaid-object response normalizes defaulted fields according to the verified format; partial/failed/not-found reads stay unknown.
- Impairment and default remain distinct from repayment. Read flags and debt components; do not classify an object solely from one absent property.
- Vault total assets, available liquidity and first-loss cover have separate fields and provenance. No constant yield or guaranteed redemption claims.
- Duplicate open SDK work is referenced and reviewed, not recreated. Current issue search is repeated before sending a contribution.
- All examples identify native XRPL; no Aave/Morpho ABI, EVM executor, private key, signing or broadcast dependency.

Candidate implementation order: docs correction; real-node fixture generation; n-payment read adapter; HyperMove statement tool; OpenX/UI delivery; an explicit XRPL capture adapter in flashloan-agent only when those fixtures establish the contract. This sequence is a proposed plan and requires owner approval before adoption as a procedure.
