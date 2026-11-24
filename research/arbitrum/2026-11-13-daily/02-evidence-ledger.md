# Arbitrum evidence ledger

| ID | Source and observation | Status | Limit |
|---|---|---|---|
| A1 | [ArbOS 61 release](https://docs.arbitrum.io/run-a-node/arbos-releases/arbos61): One/Nova activation Aug 20, minimum Nitro 3.11.3, BaseFeeManager range | Official documentation, checked 2026-11-13 | Fee range is configuration, not a fixed trade cost |
| A2 | [Fast Feed](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/fast-feed): paid/authenticated stream, 125 ms rounds, 250 ms block interval, confirm via standard node | Official documentation | Partial receipts; no replay or finality guarantee; access requires credentials |
| A3 | [Stylus activation notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice): new/expired activation pause on One/Nova; active contract and renewal carve-outs | Official notice | Reopening proposal is not evidence of resumed activation |
| A4 | `https://arb1.arbitrum.io/rpc` read-only calls: chain 42161, head 523,864,012 at 12:32:46 UTC, base fee 20,000,000 wei; Nitro `v3.12.4-rc.3+960ca0a-20261110T061047Z` | Live endpoint sample | Single node, single head, no tx sent |
| A5 | [Product mirror](../../../_brain/product-state.md) | Local snapshot | Repo presence is not integration proof |

**Inference, provisional:** A confirmation-aware adapter is broadly reusable. Its speed and commercial value require a real feed subscription and measured end-to-end data.
