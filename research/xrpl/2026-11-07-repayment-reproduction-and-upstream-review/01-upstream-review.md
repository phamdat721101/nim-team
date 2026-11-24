# Upstream review and scope correction

As of 2026-11-07. Documentation master head observed: `b2a8f19f6ac801c2f9cbd1cad9d335459027cb6d`. The captured current Loan Markdown is compared directly with the proposed patch; no stale-branch applicability claim is needed.

| Surface | Verified finding | Effect |
|---|---|---|
| [Docs issue3612](https://github.com/XRPLF/xrpl-dev-portal/issues/3612) | Open; no assignee; comments API returned an empty array | Reference the existing issue. No new issue or claim to own it |
| Issue3612 scope | Audits default fields across ledger entries, including LoanBroker and AMM | Our Loan-only correction contributes partially; do not use `Fixes #3612` |
| Issue3612 guidance | Optional fields should describe their omitted defaults; nonnumeric defaults may differ | Updated patch adds a zero-default sentence to every changed numeric field description |
| [SDK PR3534](https://github.com/XRPLF/xrpl.js/pull/3534) | Open and unmerged, exact head captured | Do not duplicate typing changes; use its test as the reproduction reference |
| Upstream single-signing lending test | Full flow and omitted-zero assertions exist | Add capture hooks to that flow rather than inventing a different transaction recipe |
| Current local SDK | Installed xrpl4.6.0 has loan helpers but no exported VaultKind | Some lending models existing does not establish compatibility with current LendingProtocolV1_1 |

The earlier search for only “Loan” returned two results and missed issue3612. A broader search for Loan, SoeDefault or omitted found the existing issue. This was a discovery-coverage mistake: a bounded result set did not establish issue vacancy. Reusable lesson proposed: search semantic variants and core format terminology before recommending a new contribution target. This is not an automatically adopted procedure.

Search coverage remains bounded. No-comment and unassigned status do not prove nobody is working on the issue. Recheck immediately before submission. All primary captures and hashes are in the [source manifest](07-source-and-status-manifest.json).
