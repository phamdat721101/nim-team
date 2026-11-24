# Build With All Products — Aave Daily, 2026-10-27

> Delta session on top of the [2026-10-25 13-product build matrix](../2026-10-25-daily/01-build-with-all-products.md), which still stands. This file only adds moves created by today's 2 new signals (Sentora Liquidity Hub, V3.8 flashloan carve-out). No repo grep was re-run this session — product footprints are as verified on Oct 25.

## What's new since Oct 25

| # | Product | Move | Trigger | Size |
|---|---|---|---|---|
| 1 | **HyperMove** | Add a "curated-hub" reference note to the `guarded_prepare` PRD: Sentora's Liquidity Hub is proof that a non-Aave operator can run V4 risk parameters under DAO guardrails + revenue share. Worth a design appendix before committing to `guarded_prepare`'s shape. | Sentora Hub (Oct 22) | S |
| 2 | **rollover-skill** | Add a V3.8-watch item to the Rule #03 backlog: when V3.8 ships to production, diff the new transient-storage reentrancy guard against `AeroSplitFlashExecutorV2`, `MultiVenueArbitrageExecutor`, and `ImmutableArbitrageExecutor`'s callback entry points (the 3 executors left unchecked from the Oct 25 session). The guard excludes flashloan entry points by design, so this should be a confirmation pass, not a redesign. | V3.8 ARFC (Oct 21–23) | S |
| 3 | **openx-deep-research-analyst** | Track the Sentora Hub's governance-stage tags (Direct-to-AIP for new asset listings inside the Hub) the same way Rule #04 already tracks SPCXc/USAT — this is a second live instance of the "governance-stage evidence tier" discipline the Oct 25 prompt-upgrade introduced. | Sentora Hub | S |

No new cross-product compositions or pipeline-dollar claims this session — both signals are infrastructure/pattern observations, not buyer-facing moves yet.

## Day-1 execution list (ordered, unchanged priorities from Oct 25 plus 1 new item)

1. *(carried over)* rollover-skill: audit the 3 unchecked executors for the FlashLoopAdapter bug class.
2. *(carried over)* n-payment: spike a read-only `get_hubs`/`get_spoke_configs` client against `mcp.aave.com` for Base.
3. *(new, S)* rollover-skill: once V3.8 reaches a Snapshot vote, re-run item 1's audit against the final guard ABI, not the ARFC draft.
4. *(carried over)* HyperMove: PRD for `guarded_prepare`, now with a Sentora-Hub design appendix.
