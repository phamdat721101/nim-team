# Where to contribute to XRPL

**November 19, 2026.** Start with **shared XLS-5 X-address fixtures**. They address an open issue with a testable scope, fit your existing destination-tag work, and help multiple SDKs. Continue the existing vault fixture conversation in parallel. XRPL Commons' execution fixtures give you a path into protocol testing after those two. [XLS-5 issue](https://github.com/XRPLF/XRPL-Standards/issues/672) · [Vault fixture thread](https://github.com/XRPLF/xrpl.js/pull/3534#issuecomment-6846931990) · [Commons fixtures](https://github.com/XRPL-Commons/xrpl-test)

| Start here | Why |
|---|---|
| **Standards #672 and the offline test pack** | Open and unassigned in the captured issue. The proof checks absent versus zero tags, main/test prefixes and max uint32 across both SDKs. Maintainer agreement on location and schema is outstanding. |
| **xrpl.js #3534 for credit** | Your verified Devnet response is already in the PR. The PR stays open and the public thread has no substantive maintainer reply after that fixture in the checked snapshot. Preserve the offline case before the test-network reset. |
| **Commons xrpl-test #1 or #5** | A contained replay can help independent XRPL implementations. Start with a single NetworkID or base-fee fixture and check the umbrella issue for overlap. |
| **XRPL Commons XCS #38** | A concrete Testnet-alpha UX case for native credentials without a URI. Confirm overlap with the open guided-workflow PR. |
| **Clio #3292/#3293 and rpc-spec** | One versioned difference at a time builds credibility across SDKs and backends. Ask which parity differences are intentional. |

## Changes since the earlier local research

- xrpl.js #3589 and #3585 closed November 16. #3316 remains open. A test review could help, but a breaking precision change needs maintainer direction.
- xrpl.js #3562 remains open alongside #3563, an existing warning-wording PR. Review or document the minimal schema example rather than duplicating that PR.
- The Foundation permissioned-lending reference has engine, web and docs projects. The old VS1-Finance links resolve to the Foundation's source. The Foundation engine and Ripple's separate SAV/lending template both offer useful reference designs and had empty public issue queues.
- Commons offers public replay and wallet tools. goXRPL(d) appears in its roadmap. This scan confirmed public Confluence and fixture repositories and could not resolve the presumed goXRPL repository URL.

## Coverage

Found 743 unique public repository rows across selected organization indexes and two GitHub topic samples. Read 23 recent issue/PR queues, plus direct issues, comments, PR overlap queries and source trees. Organization results include archived repos and unrelated projects from mixed organizations. Topic search is bounded, and private communities and membership-gated channels were outside scope.

[Repository map](./01-repository-map.md) · [Channel guide](./02-technical-channels.md) · [Ranked opportunities](./03-ranked-opportunities.md) · [XLS-5 offline verification](./06-xls5-offline-replay.json)
