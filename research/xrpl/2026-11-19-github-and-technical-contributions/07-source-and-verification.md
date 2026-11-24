# Sources, verification and submission draft

## Evidence rules

- GitHub API inventory, issue status, comments, readmes and tree paths were captured on Nov 19 ICT. The 113 probes returned 108 successful responses. Three failed requests used the guessed XRPL-EVM or goXRPL URLs, another tried the same guessed goXRPL README, and a fifth returned no README at the confirmed Confluence repo. The canonical [xrplevm](https://github.com/xrplevm) org and [Confluence](https://github.com/XRPL-Commons/xrpl-confluence) repo were verified independently.
- The 23 queue samples produced 339 rows before deduplication and additional targeted issue checks. The GitHub issues API returns both issues and pull requests. The [CSV](./05-issue-queue.csv) labels them separately. GitHub's repository open issue counts can include pull requests. Unassigned status describes the captured GitHub field and leaves private coordination unknown.
- Gstack confirmed the [official Discord](https://discord.com/invite/xrpl), [Foundation infrastructure minutes](https://github.com/XRPLF/foundation/tree/main/governance/committees/infrastructure/meetings), [Commons roadmap](https://products.xrpl-commons.org/) and [sidechain documentation](https://docs.xrplevm.org/pages/users/introduction/what-is-the-xrplevm). Public sources linked from these pages were used to route each contribution.
- The [XLS-5 offline replay](./06-xls5-offline-replay.json) tested X-address encoding and decoding through xrpl.js 4.6.0 and xrpl-py 5.2.0. Both agreed on six valid round trips. Three mainnet vectors were pinned to published examples. The other three use the test-network prefix and were cross-derived. Both SDKs rejected a tag greater than uint32. The candidate scope leaves bad-checksum and malformed-payload cases for later packaging review. No wallets, transaction submits or network reads were used during replay. [XLS-5 reference](https://xls.xrpl.org/xls/XLS-0005-tagged-addresses.html)
- The previous vault proof came from [the existing Devnet fixture](../2026-11-13-daily-lending-contributions/13-devnet-vault-fixture.json). GitHub confirmed the published comment is still in the thread. This session's independent replay was for XLS-5.

## Prepared fixture for Standards #672

The [versioned JSON fixture](./08-xls5-conformance-fixtures.json) pins the XLS-5 revision and includes six valid vectors and three rejection vectors. The rejection cases cover a tag above uint32, a bad checksum, and a truncated untagged payload. Every case passed offline in xrpl.js 5.3.0, xrpl.js 4.6.0, and xrpl-py 5.2.0. The proposed schema uses JSON null for an absent tag and integer zero for an explicit tag.

### Published comment

> I prepared a small non-normative fixture pinned to XLS-5 revision 68c8bbd. It contains six valid vectors covering absent versus zero tag, Mainnet and test-network prefixes, and the maximum uint32 tag. It also includes three rejection cases: uint32 overflow, bad checksum, and a truncated payload. All nine passed offline in xrpl.js 5.3.0 and 4.6.0, and xrpl-py 5.2.0.
>
> Would you prefer the versioned JSON fixture beside XLS-5, or in a shared fixture directory? The proposed format uses null for an absent tag and integer zero for an explicit tag.

The approved comment was posted as phamdat721101 on 2026-11-19T06:19:22Z. Its body was verified against the approved draft. [GitHub comment](https://github.com/XRPLF/XRPL-Standards/issues/672#issuecomment-7001482967)

GitHub confirms phamdat721101 is eligible to receive the assignment on #672. The account has read access and the repository grants it neither triage nor write access, so an authorized maintainer must make the formal assignment. Pham is the candidate contributor for the fixture. The standards maintainers can confirm its location and schema in the existing thread.
