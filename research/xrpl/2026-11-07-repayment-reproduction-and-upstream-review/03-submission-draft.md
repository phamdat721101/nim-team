# Submission draft toward docs issue3612

Proposed title: **docs: clarify omitted defaults in Loan ledger fields**

Proposed body:

> The Loan ledger reference marks numeric default-valued fields as required. Update16 fields to optional and explain in each description that an omitted field has a value of0. Add a short distinction between omitted defaults in complete ledger objects and missing data from incomplete responses.
>
> Contributes to #3612, scoped to the Loan reference. The broader LoanBroker/AMM/other-ledger-entry audit remains open. Related SDK work: XRPLF/xrpl.js#3534.
>
> Validation: compared the16 fields against pinned rippled ledger_entries.macro source; the patch applies to the current captured documentation source. Native-node integration tests and the documentation site build have not been run in this workspace.

Primary references: [issue3612](https://github.com/XRPLF/xrpl-dev-portal/issues/3612), [SDK3534](https://github.com/XRPLF/xrpl.js/pull/3534), [pinned core format](https://github.com/XRPLF/rippled/blob/651bb207b4fd876e60c361c0b9639bb805a2e948/include/xrpl/protocol/detail/ledger_entries.macro).

The [updated patch](05-loan-docs-issue3612.patch) includes field-level default descriptions requested by the existing issue. The [capture instrumentation](06-upstream-capture-instrumentation.patch) is a local test aid and is not part of this proposed documentation PR.

Before submission, update the validation paragraph with actual results if native test or site build evidence becomes available. Do not claim that preparing or syntax-checking the capture patch generated node fixtures. No issue, comment or PR has been sent. External submission requires the user's instruction.
