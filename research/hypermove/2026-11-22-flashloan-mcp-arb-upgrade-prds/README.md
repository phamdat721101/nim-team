# Flashloan MCP Arb Upgrade — Code Audit, PRDs, Independent Review & Delivery Spec — 2026-11-22

**Product:** HyperMove (CORE "iOS"): the public flashloan research MCP in `../../hypermove/hypermove-app` (`mcp.overguild.com`).

**Prior sessions:** [all-defi Nov 22 lane-4 autopsy + zero-capital estimate](../../all-defi-protocol/2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/README.md) · [Nov 20 product packaging](../../all-defi-protocol/2026-11-20-engine-log-forensics-and-flashloan-product-packaging/00-tldr.md)

## Headline takeaways

1. **The empty MCP results are a code bug, not a market fact.** A blanket final reorg-check catch wipes every pool once the round budget is exhausted.
2. **About 70% of what's needed already exists.** That includes factory proofs, the exact solver and shared jobs. The missing pieces are lender and venue integration, event-sourced state, and measured truth.
3. **The independent review overturned 4 of my design choices,** all verified in the code:
   - factory-only trust;
   - double-counted gas;
   - pool-set cycle dedupe;
   - `owner_id='public'` as a sharing mechanism.

   File 11 is authoritative.
4. **Arbitrum ordering is a priority-fee auction plus latency.** There is no observed Timeboost express lane. Replay must price priority bids.

## Files

| File | Content |
|---|---|
| [00-tldr.md](00-tldr.md) | Summary |
| [01-code-audit-current-state.md](01-code-audit-current-state.md) | Architecture, defects D1–D9 with file:line, on-chain facts |
| [02-shared-data-schemas.md](02-shared-data-schemas.md) | S1–S6 schemas (amended by 11 §F) |
| [03-prd-a-discovery-fixes.md](03-prd-a-discovery-fixes.md) | PRD-A plus the verified Arbitrum registry JSON |
| [04-prd-b-arb-universe.md](04-prd-b-arb-universe.md) | PRD-B universe |
| [05-prd-c-arb-ground-truth.md](05-prd-c-arb-ground-truth.md) | PRD-C ground truth |
| [06-prd-d-cycle-quote.md](06-prd-d-cycle-quote.md) | PRD-D cycle quote |
| [07-prd-e-backrun-replay.md](07-prd-e-backrun-replay.md) | PRD-E replay with GO / NO_GO |
| [08-prd-f-platform-proofs-cache-consumer.md](08-prd-f-platform-proofs-cache-consumer.md) | Ed25519, cache, paid tier (deferred), consumer contract |
| [09-implementation-plan.md](09-implementation-plan.md) | Consolidated plan (revised order in 11 §H) |
| [10-gstack-scoring-and-pre-mortem.md](10-gstack-scoring-and-pre-mortem.md) | 15-frame score 20/42; Tigers 3.7/15 |
| [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) | **Authoritative amendments:** 24 Codex findings, capability matrix, 16 adversarial fixtures, revised order |

**Delivery artifacts** (in `hypermove-app`, uncommitted):
- `docs/features/flashloan-mcp-arb-upgrade.md`: brief
- `docs/features/flashloan-mcp-arb-upgrade-map.md`: System Map, EDGE-01…05 and chaos mapping
- `.nim/flashloan-arb-upgrade-spec.json`: `SPEC-2026-112201`, 29/29 dependencies verified
- `.nim/proposals/21c29836478b154c.md`

## 4-state coverage

| State | Content |
|---|---|
| **Context** | Code audit at HEAD `f2defc6` plus the WIP tree; baseline of 110 passing tests |
| **Signals** | Live MCP probes; on-chain factory, lender and priority-fee checks; Arbitrum 1 h ground truth |
| **Impact** | Why the tools are empty; why lender fees kill arbs; why ordering means priority bidding |
| **Build-with-products** | PRDs A′–F1′; nim-deliver brief, map and spec; n-payment x402 paid tier deferred |

## Open items, each needing an owner decision

1. Approve proposal `21c29836478b154c` (`nim-skill propose --approve 21c29836478b154c`).
2. Add a `workspace.deliver` profile to `hypermove-app/nim.json` so `deliver check` can run.
3. Commit or branch the 20 WIP flashloan files, and confirm the deployed commit.
4. Confirm the GO thresholds ($2/h net, ≥ 20 hits).
5. Commit the hypermove-app docs. This is a product monorepo write under `communications.md`.
6. Add the root `README.md` Recent-sessions row.

## Locked sentence

*"The flashloan MCP was not blind to the market. A single catch block erased every pool it had already verified. Fixing that, adding zero-fee lenders and replaying measured backruns turns it into the instrument that decides, in one call, whether a zero-capital arbitrage edge is worth building at all."*

## Implementation status (owner approved 2026-11-22; pushed to `hypermove` main)

| Commit | Content | Evidence |
|---|---|---|
| `a486a27` | Committed the WIP baseline. This is the code the live MCP ran, and it had never been committed. | tsc clean; 177 passed / 19 skipped |
| `4c2112b` | **D1 fix:**<br>• `RoundBudget.reserveFinal` lease<br>• classified final check: `BLOCK_REORG` wipes; when the check is unavailable, verified reads are kept and the result is PARTIAL<br>• the same reservation in `pool-resolution`<br>• read-priority ordering<br>• A0 `flashloan.inventory_round` ledger | `tests/flashloan-arb-discovery.test.ts` (EDGE-01). The inventory cases fail on the old code. |
| `e4f41c0` | Reviewed Arbitrum registry block: 5 venues, Morpho and Balancer at 0 fee, 6 anchors | Strict schema parse, plus a live hash and registration check (passed) |

**Not yet live.** The VPS worker must be redeployed, and the Arbitrum block merged into `FLASHLOAN_DISCOVERY_REGISTRY`.

**Remaining milestones**, per file 11 §H:
- A2″ (`batchSettled`)
- A5′ (CREATE2 proof) and the capability matrix with parity fixtures
- A8 (Morpho / Pancake / Algebra executor integration)
- platform core: shared storage, topic logs, V4 index
- C′, B′, D′, E′ (GO / NO_GO), F1′
