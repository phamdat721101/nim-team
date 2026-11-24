# 02 — Tech pulse: amendment gates, sponsored reserves, and transparent RLUSD

## 1. Batch is a release-and-consensus dependency

The amendment mechanism requires more than 80% support from trusted validators for two weeks. A dip restarts the period; an enabled change applies after the corresponding flag-ledger process. [Amendment lifecycle](https://xrpl.org/docs/concepts/networks-and-servers/amendments)

`xrpld` 3.4.1 adds `fixBatchV1_2` and rejects Batch inner transactions that use the wrong wrapper. Its source remains withheld temporarily because the release is security-sensitive. The official operational action is to upgrade nodes; the product action is different: a client should ask for current evidence before it presents Batch as available. [3.4.1 release notes](https://xrpl.org/blog/2026/xrpld-3.4.1)

**Required state machine**

`unknown → observed-pending → enabled-confirmed → stale`.

Only `enabled-confirmed` can expose a broadcast path. Every other state is read-only or simulated. This avoids the common failure of translating a version-release announcement into a Mainnet availability claim.

## 2. Sponsored fees have a hard reserve invariant

XLS-68 would allow sponsorship of fees and reserves, useful for users that do not hold XRP. The disclosed Devnet flaw let a sponsor remove object sponsorship without confirming the owner's reserve coverage, producing permanent unbacked ledger objects at very low cost. The remediation makes sponsor exit conditional: the sponsee must self-fund, another sponsor must assume the obligation, or the object/account must be deleted. [Vulnerability disclosure](https://xrpl.org/blog/2026/vulnerabilitydisclosurereport-bug-aug2026)

This is useful design input for an agent-payment policy engine:

- Sponsorship needs a lifecycle ledger, not merely a gas-budget number.
- A proposed revoke operation must be modeled as a potentially blocked action.
- The network feature is still inactive, so the policy is a simulator specification until a fresh capability check says otherwise.

## 3. RLUSD: credible settlement asset, bounded inference

Ripple's transparency page reports $2.409B circulating RLUSD and $2.5315B reserve funds, dated September 24, with monthly third-party attestations. [Transparency reports](https://ripple.com/products/stablecoin/transparency/)

That supports an institutional settlement demo, but it does **not** establish an XRPL-versus-Ethereum supply split, a lending rate, or an accessible credit market. The correct product behavior is to present source-linked total reserve evidence and leave allocation/yield fields unavailable until sourced.

## 4. Distribution window

Ripple says its October Swell event will combine its institutional conference, Apex builder/investor summit, and UBRI Connect; it also references an XRPL hackathon beforehand. [Event announcement](https://ripple.com/insights/the-swell-2026-lineup-is-here/)

The useful output for this workspace is an event-ready local demo: capability evidence, safe simulation, and a clear operator explanation. It creates a credible technical artifact without representing attendance, partnership, or launch approval.
