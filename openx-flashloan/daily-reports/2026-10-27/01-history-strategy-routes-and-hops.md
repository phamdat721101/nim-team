# All-rounds history, strategy, routes, asset choice and hop count — update

Builds on the [Oct 26 synthesis](../2026-10-26/01-history-strategy-and-routes.md) (phases Sep 30 → Oct 26, strategy table S1–S8, asset classes, hop factors) and the [Oct 26 operational register](../2026-10-26/operational-review/05-all-saved-rounds.csv) (51 saved rounds + 42 inherited receipt identities). This file does not repeat them. It covers what changed:

1. Base R66 and R67 were missing from the register. They are audited below.
2. The four questions are re-answered against **today's** block-pinned tick maps ([file 02](./02-level2-liquidity-ticks-and-approvals.md)). The answer to "can more hops reduce slippage" changed in one important way.

No transaction was sent by the engine or by this review since the last verified receipts (Oct 20). Lifetime realized results are unchanged ([Oct 18 ledger](../2026-10-18/README.md), [Oct 20](../2026-10-20/README.md)).

## 1. What the engine did, end to end (one-screen recap)

| Phase | Strategy run | Outcome | Evidence class |
|---|---|---|---|
| Sep 30 – Oct 11 | Morpho pair cycles, liquidation search, triangles | Micro surplus lost to gas | RECEIPT |
| Oct 13 – 16 | **S1 two-pool spatial pair**, small size | **4/4 wins: the only verified edge.** The $100k "institutional" rounds were borrow→repay, same-pool round trips or a prefund sweep | RECEIPT |
| Oct 17 – 20 | Level-2 telemetry; Sui 6–12-swap cycles; Arbitrum WETH→X→WETH double branches | Arb −42,248,710,269,648 wei; Sui −2,025,695 MIST | RECEIPT |
| Oct 21 – 25 | >$100k borrow, fixed 52/44 split, 3–4-hop triangles, fresh-token rotation, meme anti-honeypot | Every round halted in preflight; 0 sent | PARAMETRIC / SNAPSHOT_MODEL |
| Oct 25 – 26 | "Force trade" (`minProfit=0`): Base R63–R67, Arb R19–R20, Sui R21–R22, Robinhood R56 | All "intercepted"; operator wallet 0 ETH, so nothing could be sent anyway | **PARAMETRIC** |

## 2. Audit of Base R66 and R67 (new today)

Source: saved evidence only, reproduced in [`evidence/r66-r67-audit.json`](./evidence/r66-r67-audit.json).

| Claim in the round | Finding | Flag |
|---|---|---|
| "Dual-lender solvency proof": Balancer v2 shortfall −1.8818 WETH, Aave −1.9043 WETH | Shortfall is **identical to 16 decimals in both rounds** (`1.8817920000000044`), although the tick gap moved 15 → 24 ticks between them. Removing 1.8 WETH leaves a constant 18.93 bps of active volume. The result does not depend on state, and there is no calldata, `eth_call` or revm payload. | `PARAMETRIC_FORCE_SIM_REPEATED` |
| Shortfall = loss | 1.8 WETH of the 1.88 shortfall is the **unused principal** (45 borrowed, 43.2 deployed). Unused principal sits in the executor and repays itself; it is not lost. The same defect was already open from R64. | `UNUSED_PRINCIPAL_BOOKED_AS_SHORTFALL` |
| Fresh discovery per round | R67's `pool-discovery.json` is **byte-identical** to R66's (sha256 `ebd106283a7a0137…`, same `request_id`, observed 16:02Z, before R67's block). | `ARTIFACT_REUSED_ACROSS_ROUNDS` |
| "Optimal back-run $2k–$42k" | The saved field reads `",000 to ,000 USD"`: the `$2`/`$42` were eaten by shell interpolation, so the evidence does not contain the number the TL;DR quotes. | `SHELL_INTERPOLATION_CORRUPTED_FIELD` |
| Fresh tokens ALB, cbXRP, BTCB, axlUSDC, AYB (R67); MORPHO, CRV, OLAS, AXIS, SOL (R66) | None appears in the evaluated route. Both rounds route **WETH/USDC 5 bp ↔ 30 bp only**. Rotation is a report ritual with no effect on the trade. | `ASSET_ROTATION_DECOUPLED_FROM_ROUTE` |
| 52%/44% "dynamic" tranches | Same weights as R55–R65. Today's exact solver gives 100/0 at $100k on both chains (§5). | `FIXED_SPLIT_52_44` |
| L2 snapshot | **Real**: signed `flashloan_ingest_l2_tickmap_and_reserves` tick maps (761 + 477 initialized ticks). These are the only valid numbers in the rounds; the gap readings (15 and 24 ticks) are kept. | — |

**Why this matters.** The Oct 26 lesson `flashloan-report-parametric-sim-20261026` was committed. R66 and R67 *recalled* it (each has `memory-recall.json`) and still produced the same artifact. Recall was not enforced at write time. See [file 03](./03-lessons-and-memory.md).

## 3. Strategy and route actually used to "hit the trade"

The last four days of rounds used one route, whatever the narrative said:

```
borrow 45 WETH (Balancer v2 0 bp | Aave v3 5 bp)
  ├─ tranche 1: 23.4 WETH  WETH→USDC→WETH across pool A and pool B
  └─ tranche 2: 19.8 WETH  same two pools (leg direction not recorded in the evidence)
  (1.8 WETH unused)
pool A = Uniswap v3 WETH/USDC 5 bp  0xd0b53d9277642d899df5c87a3966a349a798f224
pool B = Uniswap v3 WETH/USDC 30 bp 0x6c561b446416e1a00e8e93e221854d6ea4171372
```

That is S1 (two-pool spatial pair, 2 hops), split into two **serial** tranches through the **same two pools**. The second tranche trades against the price impact the first one left, so splitting this way adds impact instead of removing it. It is not the parallel split S2.

The route that worked historically and that today's tick math supports is **S10, the trigger-gated back-run**. Wait for an exogenous sell into the **thin** pool of the pair (Base: 5 bp; Arbitrum: 30 bp). Then buy in that pool and sell into the deep one, with size S\* solved at the block (see §5 and [file 02 §3](./02-level2-liquidity-ticks-and-approvals.md#3-trigger--back-run-grid-the-entry-point)).

## 4. Why these assets

| Asset | Why it was chosen | Verdict |
|---|---|---|
| WETH (borrow) | Largest flash inventory (Balancer 84k WETH, Aave 18k WETH on Base) and the gas asset | Correct |
| USDC (quote) | Deepest pairing for WETH, two fee tiers on both chains, 0-fee lender inventory | Correct |
| WETH/USDC 5 + 30 bp | The only pair where both pools are deep, so a trigger leaves a gap that can be closed | Correct, **but only after a trigger** |
| Rotated "fresh" tokens | Prompt rule: exclude every previously used token (67 excluded on Base) | **Wrong selection rule**: these tokens were never routed, and where they were (R50–R63) they had 30–100 bp tiers and one liquid pool |

Asset choice should follow: (1) flash-lender inventory ≥ S\*; (2) ≥ 2 independently priced pools with tick-map depth ≥ S\* at +25 bp; (3) a history of trigger-sized swaps on one of them (F3/F5 in the [Oct 16 entry factors](../2026-10-16/02-entry-factor-analysis.md)). Novelty is not a factor.

## 5. What sets the number of hops, and can more hops reduce slippage?

**Hop-count factors** (unchanged from [Oct 26 §5](../2026-10-26/01-history-strategy-and-routes.md#5-what-determines-the-number-of-hops)): where the dislocation sits; connectivity to the borrow asset; fee per hop; depth along the path; executor/adapter capability; gas.

**What today's tick maps add.** Impact has to be split into the two legs of the back-run and read per leg (exact tick crossing, [`evidence/l2-clmm-analysis.json`](./evidence/l2-clmm-analysis.json)):

| Chain | Leg | Pool | Impact only (excl. fee) at $10k / $50k / $100k / $250k |
|---|---|---|---|
| Base | buy WETH (dislocated leg) | 5 bp | 2.3 / 11.1 / 22.3 / 56.6 bps |
| Base | sell WETH | 30 bp | 0.1 / 0.4 / 0.6 / 1.4 bps |
| Arbitrum | buy WETH (dislocated leg) | 5 bp | 0.6 / 2.8 / 5.6 / 14.1 bps |
| Arbitrum | sell WETH | 30 bp | 3.3 / 16.1 / 32.2 / 80.0 bps |

The answer depends on **which leg holds the impact**:

- **Base: no.** Nearly all the slippage is in the 5 bp pool. That pool *is* the dislocation: the profit comes from moving its price back. Routing around it removes the edge. The sell leg (30 bp pool, 42× deeper at +10 bp) is already almost impact-free, so an extra hop there only adds fee and gas. The lever on Base is **size**: stop at S\*, where marginal buy cost equals the remaining gap.
- **Arbitrum: yes, on the 30 bp leg when it is the exit**, i.e. for a back-run after a trigger into the deep 5 bp pool. After a trigger into the thin 30 bp pool (the stronger entry, [file 02 §3](./02-level2-liquidity-ticks-and-approvals.md#3-trigger--back-run-grid-the-entry-point)), the 30 bp pool becomes the dislocated leg and the Base rule applies. The 30 bp pool is 5.7× thinner than the 5 bp pool and costs 32 bps of impact at $100k. Splitting the sell leg across additional non-dislocated WETH/USDC venues (another fee tier, PancakeSwap v3, Camelot) or a deep detour (WETH→USDT 5 bp → USDC 1 bp) would cut that impact. Accept it only if impact saved > added fee + added gas at the same block. This is **provisional**: those venues were not snapshotted today, so the saving is not measured. Next-round test: [sheet §6d](./00-daily-sheet.md#6d-hops-and-split-decision-per-proposed-trade).
- **Parallel split of a one-directional buy** (S2) gives 0 bps of gain at ≤ $100k on both chains today. With a 25-tick gap, the 30 bp pool is effectively 55 bps more expensive. Base reaches +12.3 bps only at $250k (46/54). The Oct 26 result (42/58 at $100k, +4.3 bps) came from a different gap. Split weights are **per-block outputs**, never constants like 52/44.

## Locked sentence

R66 and R67 recalled the parametric-simulation lesson and repeated it anyway. Today's tick maps say the extra hop belongs only on a thin sell leg (Arbitrum), never on the dislocated leg (Base).
