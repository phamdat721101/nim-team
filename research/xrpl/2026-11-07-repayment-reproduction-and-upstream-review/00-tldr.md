# XRPL repayment reproduction: current result

The overlap check is complete and changed the submission plan: [xrpl-dev-portal issue #3612](https://github.com/XRPLF/xrpl-dev-portal/issues/3612) already requests this exact optional/default-field correction. It is open, unassigned and had no comments at capture time. Scope the Loan-only patch as a partial contribution toward that issue, not a new issue or a claim to complete its broader audit.

[SDK PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534) remains open and unmerged at commit `2829a0b7561f6b0a6ff191f1821da2ce406014c3`. Its actual test already creates a close-ended XRP vault, lends, makes a partial payment, fully repays and asserts omitted zero fields. Reuse that pinned test rather than reimplementing dual signatures and ledger timing.

Prepared: an updated [16-field docs patch](05-loan-docs-issue3612.patch), [fixture-capture instrumentation](06-upstream-capture-instrumentation.patch), [exact native-node reproduction instructions](02-native-reproduction.md) and [submission draft](03-submission-draft.md). Both patches are checked against captured upstream files. Instrumentation syntax validation is separate from integration execution.

**Real-node repayment fixtures have not been captured.** No native rippled binary or listener on local ports5005/6006 was found. Docker is excluded by user instruction. The local xrpl4.6.0 package lacks the current test's VaultKind export; it must not be substituted for the pinned upstream checkout. The latest rippled3.4.1 GitHub release has no downloadable release assets in the captured response.

The earlier synthetic fixtures remain synthetic and unchanged. No native loan transaction, package upgrade, product change, upstream PR/comment or rule activation was performed. The remaining execution dependency is an existing isolated native node plus a prepared checkout of the pinned SDK.
