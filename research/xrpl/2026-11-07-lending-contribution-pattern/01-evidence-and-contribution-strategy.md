# Evidence and contribution strategy

## What the current stack actually supports

The [amendment capture](../../../_ingest/xrpl/2026-11-07-lending-contribution/amendments.json) reports LendingProtocolV1_1: disabled, 21 votes against threshold 28; SingleAssetVault: disabled, 23 against 28; neither has a majority timestamp. BatchV1_1 and fixBatchV1_2 are enabled. These are tracker observations at capture time, not a direct node `feature` verification or an activation forecast.

The [official credit design](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities) combines loan brokers, single-asset vaults, offchain underwriting and optional permissioning. A statement should track principal, total outstanding, broker fees, payments due, impairment/default flags, available cover and vault liquidity. First-loss cover is finite. Aave health factors, collateral liquidation thresholds and flash-borrow callbacks do not transfer to this model by name.

There is an externally demonstrated integration problem. [SDK PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534) reports that `loan.PaymentRemaining === 0` misses repaid loans because the field is absent. Its author reports standalone integration tests; **we did not rerun those tests**. Independently, the [pinned core format](https://github.com/XRPLF/rippled/blob/651bb207b4fd876e60c361c0b9639bb805a2e948/include/xrpl/protocol/detail/ledger_entries.macro) marks those fields `SoeDefault`, while the current [Loan documentation](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan) labels them required. The patch addresses every `SoeDefault` field still marked required in that one table, not only the five SDK fields.

[SDK PR #3535](https://github.com/XRPLF/xrpl.js/pull/3535) addresses missing ledger union members and the PermissionedDomain export. Its description reports hackathon feedback, which is author testimony rather than independently measured demand. Both PRs are open and unmerged in our capture. Do not assume either change is in an installed package.

## Choose the contribution by leverage and verification cost

| Candidate | Current evidence | Assessment |
|---|---|---|
| Loan reference default-field correction | Rendered docs, raw Markdown and pinned core disagree; exact patch included | First upstream candidate: small review surface, useful before activation |
| Loan lifecycle fixture pack / statement adapter | SDK integration bug demonstrates consumer impact; synthetic cases prepared | Next: generate full real-node fixtures, then reuse across products |
| SDK optional-field / union fix | Existing open PRs #3534 and #3535 | Review or add complementary cases; avoid duplicate implementation |
| Core lending arithmetic / invariant change | No independently reproduced core defect here | Only after reproducing a defect against an exact release and feature set |
| Native flashloan XLS | Earlier local design exists, no verified upstream acceptance or implementation here | Long-term research hypothesis; not the fastest contribution or current liquidity source |

The bounded open-issue search in xrpl-dev-portal for “Loan” returned #4042 (LoanPay behavior) and #3926 (metadata rules). This is a useful overlap check, **not proof there is no duplicate**. Recheck the current queue and target branch before submission.

## One fixture, several useful products

1. Capture a full Loan/Vault/LoanBroker lifecycle on feature-enabled standalone infrastructure with exact binary/image digest, SDK version, amendment IDs, ledger hashes, transaction results and metadata. Public Mainnet liquidity snapshots remain a separate provenance stream.
2. Preserve raw objects; normalize only documented default fields for the verified format. Distinguish zero, partial/unavailable response and not-found object. Do not infer “repaid” merely because an arbitrary payload lacks `PaymentRemaining`.
3. Derive a read-only statement: payment schedule, debt components, impairment/default flags and cover. Reconcile balance changes and rounding at the protocol-defined scale; do not calculate money with binary floats or invent a NAV formula.
4. Publish the smallest complementary docs/example change. Keep reusable adapters in our products, with their own tests and licensing, rather than pushing our entire product architecture upstream.
5. Add same-ledger market observations as a liquidity scenario. DEX exit estimates cannot guarantee vault redemption, loan repayment or default recovery.

Success criteria: maintainer-accepted patch or reviewable feedback, reproducible real-node fixtures and identical statement interpretations across clients. Adoption, revenue and acceptance remain unmeasured. The plan is a proposal for owner review, not an adopted operating procedure.

## Internal quality calibration

Gstack review scores the broader product proposal conservatively: F1=0, F2=1, F3=0, F4=0, F5=2, F6=1, F7=0, F8=1, F9=1, F10=1, F11=2, F12=0, F13=N/A, F14=0, F15=2: **11/42**. No paid demand, adoption, exclusivity or convenience advantage has been demonstrated. This does not greenlight a product sprint. Scope is reduced to a reviewable documentation draft and a fixture specification; the larger integration remains a research proposal.

Main risks are version mismatch, duplicate contribution work and misclassifying incomplete data as repayment. Mitigations are pinned-source comparison, fresh queue checks and full node fixtures. A commercial underwriting or custody product requires a separate demand and authority assessment.
