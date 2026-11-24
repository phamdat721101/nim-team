# Where to contribute now

**Checked 2026-11-12.** Open and unassigned in the public queue does not mean vacant. The captures contain recent items and targeted comments, not full issue timelines. Recheck ownership, cross-references and the latest target branch before implementation. No issues, comments, PRs or DMs were sent.

## Ranked contribution shortlist

| Rank | Entry point | What to contribute | Overlap / constraint | Product fit |
| --- | --- | --- | --- | --- |
| 1 | [Docs CredentialCreate #4067](https://github.com/XRPLF/xrpl-dev-portal/issues/4067) | Version-qualified error-case table and small negative-input fixture covering Subject, URI and CredentialType | Core [#8716](https://github.com/XRPLF/rippled/pull/8716) is open/unmerged; docs [#4066](https://github.com/XRPLF/xrpl-dev-portal/pull/4066) edits the same table. Coordinate instead of submitting an overlapping rewrite | Credential and onboarding errors in payment-skill/HyperMove |
| 2 | [X-address conformance #672](https://github.com/XRPLF/XRPL-Standards/issues/672) | Small versioned JSON vectors: absent tag versus zero, uint32 edges, checksum/payload rejection and network prefixes | Existing proposal author is engaged; request agreement on fixture schema/location. Validate with independent JS/Python implementations | Payments, wallet handoff, destination tags |
| 3 | [Clio error parity #3293](https://github.com/XRPLF/clio/issues/3293) and [RPC spec PR #38](https://github.com/XRPLF/rpc-spec/pull/38) | Reproduce one error mismatch with explicit API/server versions, ledger and transport; propose the smallest compatible fix | No general mandate to change every error; admission spec refactor is in flight | Stable read-only report and error adapters |
| 4 | [SDK precision #3316](https://github.com/XRPLF/xrpl.js/issues/3316) | Consumer compatibility fixture across published 5.3.0, intended 5.x and the future 6.x branch | [#3587](https://github.com/XRPLF/xrpl.js/pull/3587) already handles the revert; [#3585](https://github.com/XRPLF/xrpl.js/pull/3585) proposes dropping old Node support. Do not duplicate the fix or call a branch change released | Exact amount handling and safe SDK migration |
| 5 | [AMM SDK validation #3579](https://github.com/XRPLF/xrpl.js/issues/3579) and [Python #1077](https://github.com/XRPLF/xrpl-py/issues/1077) | Shared invalid flag/field fixtures and review of preflight parity | Author already supplied Testnet reproductions; reproduce independently before asserting a confirmed local bug | Quote-to-transaction reliability |
| 6 | [Vault invariant #7690](https://github.com/XRPLF/rippled/issues/7690) / [fix #8719](https://github.com/XRPLF/rippled/pull/8719) | Review a concrete LoanPay/LoanManage accounting edge case against the PR's amended behavior | Core change already has an author; future amendment gating and neighboring rounding PRs matter. No exploit reproduced here | Devnet native loan statement correctness |

The precision issue concerns very large XRP values; do not reframe the report as typical retail payments losing funds. The current task verified issue and PR state, not runtime reproduction of the underlying defects.

## Technical discussions to join

| Discussion | Useful response | Current status |
| --- | --- | --- |
| [Spending Limits #675](https://github.com/XRPLF/XRPL-Standards/discussions/675) | Supply a threat-model fixture for Payment SendMax, OfferCreate, escrow, Batch and concurrent delegated spends; distinguish policy gateway guarantees from ledger enforcement | Idea revised Nov 1; no enabled amendment established |
| [Delegate auto-expiry #657](https://github.com/XRPLF/XRPL-Standards/discussions/657) | Model permission replacement, omitted/zero expiry, already-expired objects and reserve cleanup as a transition table | Maintainer feedback asks for precise update semantics; active proposal, not existing native expiry |
| [Token escrow recipient trustline #677](https://github.com/XRPLF/XRPL-Standards/discussions/677) | Help document consent-preserving registration → trustline → token escrow → third-party finish, with issuer prerequisites and replayed fixtures | Maintainer rejected third-party forced trustline creation; author accepted onboarding-first approach. Author-reported transaction links were not replayed here |
| [Typed x402 memos #646](https://github.com/XRPLF/XRPL-Standards/discussions/646) | Compare memo grammar with our current challenge/receipt flow, negative replay cases and network binding | Ecosystem proposal; do not describe it as accepted x402 or IETF standard |
| [Closed-ended vault #590](https://github.com/XRPLF/XRPL-Standards/discussions/590) | Potential future accounting/state-transition feedback | Index listing observed; thread not hydrated in this session, so not a ready-to-comment recommendation |

## Wider GitHub channel scan

| Repository queue | Capture scope | Finding / action |
| --- | --- | --- |
| [XRPLF/rippled](https://github.com/XRPLF/rippled/issues) | 10 recently updated issues/PRs plus targeted PRs | Review invariant and version-sensitive validation work |
| [XRPLF/clio](https://github.com/XRPLF/clio/issues) | 10 items | Error/response parity; #3291 already has HTTPS fix PR #3297; #3296 handles MPT escrows in gateway balances |
| [XRPLF/xrpl.js](https://github.com/XRPLF/xrpl.js/issues) | 15 items plus precision comments and two loan PRs | 5.x/6.x compatibility, AMM preflight and type work |
| [XRPLF/xrpl-py](https://github.com/XRPLF/xrpl-py/issues) | 8 items | #972 already has f-string fix #1082; MPT fix #1081 and signing tests #1078 already open |
| [XRPLF/xrpl4j](https://github.com/XRPLF/xrpl4j/issues) | 8 items | Truncated parser issue #871 already assigned and PR #881 open; avoid duplicate work |
| [XRPLF/xrpl-dev-portal](https://github.com/XRPLF/xrpl-dev-portal/issues) | 15 items plus targeted comments | #4048 already has AMMVote docs PR #4052; Batch tutorial #3366 is assigned |
| [XRPLF/XRPL-Standards](https://github.com/XRPLF/XRPL-Standards/issues) | 12 items, discussion index and four focused discussions | Lending V1_2 and confidential-token drafts are standards work, not Mainnet state |
| [XRPLF/rpc-spec](https://github.com/XRPLF/rpc-spec/pulls) | Up to 8, one returned | Admission spec refactor #38; coordinate schema parity |
| [t54-labs/x402-secure](https://github.com/t54-labs/x402-secure/issues) | 8 items | Counterparty-risk proposal #15 and dependency upgrades; private-security-channel request is not a public reproduction task |
| [XRPL-Commons/xrpl-dev-skills](https://github.com/XRPL-Commons/xrpl-dev-skills/issues) | Up to 8, none returned | No open item in sampled response; propose a verified example only after maintainer alignment |
| [XRPL-Labs/Xaman-App](https://github.com/XRPL-Labs/Xaman-App/issues) | Up to 8, three returned | Destination-tag correction already has PR #167; review SDK/app boundaries and license before reuse |
| [XRPL-Labs/XUMM-SDK](https://github.com/XRPL-Labs/XUMM-SDK/issues) | 8 items | Subscription resolution refresh already has PR #25; potential compatibility review |

Coverage is 12 queues and 98 returned issue/PR records (including existing PRs); record counts are verified from the saved responses. The scan is bounded by update order and page size. Private chat channels and closed/merged queues were not exhaustively scanned.

## Draft contribution messages, not sent

**For #4067:** “I can prepare a version-qualified error-case fixture for zero Subject and URI/CredentialType bounds, keeping the pending core behavior separate. Would that complement #8716 and #4066? I will pin the server commit and report current versus proposed results.”

**For #672:** “I can help cross-check a small non-normative JSON vector pack in JS and Python, especially omitted tag versus zero and network prefixes. Is there an agreed fixture location/schema or an existing implementation I should extend?”

**For #657:** “I can contribute a state-transition table for replacing grants before and after expiry, including omitted Expiration, explicit zero and cleanup. I will keep proposed semantics separate from the current DelegateSet behavior.”

These messages offer bounded work and do not claim tests, maintainer acceptance or ownership that we have not established. Owner approval is needed before posting.
