# 04 — Upgrading Flashloan MCP to contribute to XRPL

> **Scope note (revised):** this is the trading-tool lane only. The broader XRPL and Flare application map, which ranks higher, is in [06](06-ecosystem-use-case-map.md). From this file, keep U1 (capabilities fix) and the Batch dry-run, which [06](06-ecosystem-use-case-map.md) #4 shares. Treat U3–U6 as optional.

**Code ground truth:** `../../hypermove/hypermove-app` @ `000f807`, under `src/lib/mcp/flashloan/`. Each claim about the code below cites the file and line I read.

| Verified dependency | Location | Current behavior |
|---|---|---|
| XRPL native simulate | `xrpl.ts:147-152` | Accepts only a single `Payment` or `OfferCreate` from the snapshot account, then calls rippled `simulate` |
| Cycle estimator | `xrpl.ts:53-78` | Samples 10% of the balance and labels the result "multi-transaction atomicity is unproven" |
| Book depth | `xrpl.ts:109` | `book_offers` limit 200 (public servers return 100) |
| Capabilities | `engine.ts:38` → `networks.ts:38-44` `chainCatalog` | **No `xrpl` entry**, so `chain_capabilities` leaves XRPL out even though `networks`/`operations` list it. The gap has been open since the [Nov 7 fact](../2026-11-07-lending-contribution-pattern/02-product-and-adapter-map.md) and was reconfirmed live today. |
| rippled `simulate` with Batch | Live call to `s2.ripple.com`, rippled 3.4.1 | `notImpl` |

## The thesis

XRPL already hosts contract-free flash arbitrage: about 60 AllOrNothing Batches per ledger, of which about 3% land ([01](01-network-and-user-activity.md)). The missing piece is a **dry-run for an atomic Batch**. Searchers currently test on Mainnet itself, paying fees and filling ledgers. Flashloan MCP is already a stateless, proof-carrying, read-only XRPL research server, so it is the natural place to offer the dry-run. A native version can then go upstream.

That serves the Core: HyperMove is the platform layer, and the MCP is one of its agent-callable endpoints.

## Upgrade plan (ordered by dependency)

| # | Upgrade | What changes | Contribution to XRPL |
|---|---|---|---|
| **U1** | **Report XRPL in capabilities** | Append an `xrpl` row in `engine.capabilities()`: `family:'xrpl'`, `discovery:true`, `research:Boolean(endpoints.xrpl)`, `native_simulation:true`, `execution:false`. Do not add it to `chainCatalog`, because `discovery.ts:108` uses that catalog for EVM/Sui token-pair lookups. | Agents that select tools by capabilities can find XRPL |
| **U2** | **`batch` mode in `xrpl_simulate_arbitrage_route`** | Accept a `Batch` envelope with `tfAllOrNothing`/`tfOnlyOne`/`tfUntilFailure`/`tfIndependent`, 2–8 inner transactions of type Payment or OfferCreate, and inner `Account == funding.account`. Replay the inner transactions in order against the signed snapshot using the existing `quoteXrpl`, with a mutable copy of the edges, applying the mode's semantics. Return `would_apply`, the per-leg outputs, the net after the Batch fee (2 inner transactions were observed at 40 drops), and `status: ESTIMATE_ONLY`. Then run rippled `simulate` on leg 1 only as a native sanity check. | Gives searchers an off-ledger test before they submit, which reduces failed probes |
| **U3** | **`xrpl_discover_active_pools`** (XRPL counterpart of `flashloan_get_token_movers`) | Over a bounded window (≤1,000 ledgers, sampled), rank AMMs by `AccountRoot.AMMID` touches. Join each with `amm_info` (reserves, fee, auction slot) and issuer `account_info` (TransferRate, `lsfGlobalFreeze`, `lsfAllowTrustLineClawback`, `lsfDefaultRipple`). The method is the capture in this session (`.nim/xrpl-onchain-activity-20261124-capture.py`). | Gives a public, reproducible view of long-tail AMM risk |
| **U4** | **Auction-slot-aware quoting** | Add `auction_slot {owner, discounted_fee, expiration, price}` to AMM edges. In `account` funding mode, apply the discounted fee when the account owns the slot. This replaces the current warning that "estimate conservatively uses the undiscounted fee". | Makes the one paid edge visible, so slot bids are priced honestly |
| **U5** | **Issuer-rule restrictions in edges** | Fill `restrictions[]` (currently always `[]` in today's output) with transfer-rate, freeze, clawback and no-ripple flags. Apply TransferRate in `quoteXrpl`. | Catches losses on memecoin legs that the current quote cannot see |
| **U6** | **RLUSD flow signal** | Add the current RLUSD obligations, the delta against the previous call (caller supplies it; the server stays stateless) and the AMM stable-side reserve to `xrpl_get_holder_report_v1`. | Shows treasury flows versus DEX liquidity (L7) |

### Upstream (outside our repos, owner approval before any PR or comment)

| # | Target | Action |
|---|---|---|
| X1 | [rippled#7210](https://github.com/XRPLF/rippled/issues/7210) | A small C++ PR: move the `ttBATCH` rejection in `Simulate.cpp` ahead of `getTxJsonFromParams`/`autofillTx`/`STParsedJSONObject`. Low risk, and a credible first contribution. |
| X2 | [rippled#5637](https://github.com/XRPLF/rippled/pull/5637) ("Greatly enhance `simulate`", open) | Review and test with real Batch-arbitrage tx hashes from this session as fixtures. Ask the maintainers whether multi-transaction simulate can be extended to Batch. U2 is the reference behavior. |
| X3 | XRPL-Standards discussion | Publish the Batch-storm measurement (counts, about 3% landing, 40-drop cost, sender concentration) as data for the Batch fee and spam policy. No proposal from us, only data. |
| X4 | mcp-xrpl (per the [Nov 2 blueprint](../2026-11-01-applying-adams-pattern-to-xrpl-lending-tools/08-tier-1-and-2-collaboration-blueprint-flashloan-skill-and-mcp.md)) | Contribute U3 as a read-only tool once it is stable in our MCP |

## Acceptance tests (before U2/U3 ship)

1. **Replay a real Batch.** Take 20 Batch hashes from the probe ledgers. U2 must predict `would_apply` correctly for at least 18 of them, using a snapshot from ledger n−1. This depends on X2 or a full-history snapshot, so until then it is a gate rather than a claim.
2. **Unchanged when off.** With `batch` absent, U2 must return output byte-identical to today's for the Payment and OfferCreate fixtures. Config-gate it behind `FLASHLOAN_XRPL_BATCH=1`, following WR-05.
3. **U1 contract test.** `flashloan_capabilities.chain_capabilities` contains `network:'xrpl'`. The existing EVM/Sui rows are unchanged.
4. **U3 bounds.** At most 1,000 ledgers, at most 60 s, at most 4 workers, and failures counted in the payload. Never hard-fail on one ledger.

## What we deliberately do not build

- **Execution or signing.** The MCP stays `execution:false`. U2 is an estimate, not a submitter.
- **"Flash loans" from lending vaults.** XLS-65/66 are disabled on Mainnet (L9). Revisit when the amendments are enabled.
- **A searcher bot.** The 40-drop free option is open to anyone, and running a bot competes with the users we want to serve. Our value is the simulator and the data.
