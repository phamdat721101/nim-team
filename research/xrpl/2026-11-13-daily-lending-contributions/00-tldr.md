# XRPL: credit-state correctness before new yield claims

2026-11-13 · Friday research · snapshots captured approximately 02:13–02:29 UTC. Published following review. This is engineering research; contribution priority and product value remain provisional.

1. **Correct the existing vault consumer.** Two offline cases importing n-payment's unchanged source reproduce lost share identifiers and synthetic nonzero shares reported as zero. The API exposes `ShareMPTID` and `shares.OutstandingAmount`; the consumer reads other names. See [reproduction evidence](09-vault-mapping-reproduction.json).
2. **Keep native credit on its supported network.** Mainnet and Testnet lending/vault flags were disabled; Devnet enabled them. [Node snapshots](05-node-snapshot.json) preserve version, network, ledger and time. Separate feature/server_info requests are not an atomic snapshot.
3. **Join existing technical work.** Start with [precision migration PR3589](https://github.com/XRPLF/xrpl.js/pull/3589), [cash-basis specification PR582](https://github.com/XRPLF/XRPL-Standards/pull/582), and [closed-ended vault discussion590](https://github.com/XRPLF/XRPL-Standards/discussions/590). Offer a small versioned consumer fixture; avoid duplicating existing patches. All statuses are as captured, not guaranteed current at submission.
4. **Use Flashloan MCP as separate market evidence.** Two 1-XRP samples with hypothetical funding lost 0.0017247788100101 and 0.0054916864227575 XRP before network/issuer costs. Returned status was ESTIMATE_ONLY; atomicity and execution were not demonstrated. The proof packet has expired.
5. **Prepare for the November 25 reset.** The [official advisory](https://xrpl.org/blog/2026/testnet-devnet-reset) schedules Testnet/Devnet object and balance resets. Recreate fixtures while preserving network identity and historical evidence separately.

Coverage: 11 successful repository queues plus five standards discussions and selected primary documents, code and node reads. Private chats and the entire XRPL ecosystem were not scanned. No current price, reserve attestation, TVL, APY or customer-demand claim is established.

Verification: 20 saved-evidence checks passed; two consumer reproduction cases passed; strict verification rejected false success; one real dependency compiled. Native lending integration, upstream suites and the proposed adapter were not run or implemented. See [full analysis](01-research-and-contributions.md), [product map](02-build-with-products.md), and [verification](03-evidence-verification-and-handoff.md).

**Locked sentence:** Contribute exact, versioned XRPL credit-state evidence first; attach market estimates without turning them into lending or atomicity guarantees.
