# Proposed Arbitrum prompt upgrade

Canonical v1.10 → proposed v1.11. Owner approval required.

- Refine Rules 1, 5 and 10. Resolve ordering mechanism by chain from [PGA status](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/pga). Track Timeboost as historical for One and separate paid Fast Feed access from receipt evidence.
- Refine Rules 4, 8, 9 and 11. Resolve notice, proposal, vote, execution and tested activation independently. On Nov 18 the proposal authors reported integrating feedback. [Governance](https://forum.arbitrum.foundation/t/constitutional-aip-stylus-activation-contract/31605/18) · [Pause notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice)
- Add provider receipt semantics. Capture Nitro version, chain, submission method, response stage, canonical receipt hash and confirmation timestamp. Report planned, testnet and mainnet rollout separately. [RPC rollout](https://docs.arbitrum.io/notices/transaction-submission-changes-notice)
- Recheck USDG and DeFi activity per exact market. Pool/curator TVL, fees, active borrow and vault withdrawal availability are separate.

**Proposed daily preflight.** Has the ordering mechanism, receipt semantics, Stylus governance or USDG market state changed for the exact chain? Replay a zero blockHash and one legacy Timeboost assertion before approval.

