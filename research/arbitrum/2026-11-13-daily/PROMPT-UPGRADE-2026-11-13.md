# Proposed Arbitrum prompt correction — 2026-11-13

**State: candidate only.** Do not edit [the canonical prompt](../00-daily-research-prompt.md) or assert a new rule without owner approval.

1. Replace any automatic assumption that an audited Stylus activation gateway is live with a check of the [official pause notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice), target chain, contract expiry, and current activation transaction result. Reopening proposals remain proposals.
2. Add a Fast Feed provenance gate: paid access status, feed timestamp, missing/replay behavior, and standard-node confirmation before trading or reporting final state. Evidence: [Fast Feed docs](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/fast-feed).
3. Version-check Nitro against [ArbOS 61 requirements](https://docs.arbitrum.io/run-a-node/arbos-releases/arbos61) and read current fees from RPC rather than using the configuration range as a hardcoded price.

**Validation before adoption:** rerun one daily sample and assert that the output never labels new One/Nova Stylus activation available while the official notice remains paused; owner reviews and approves any canonical prompt edit.
