# All-rounds history, strategy, routes, asset choice and hop count

Builds on the [Oct 25 synthesis](../2026-10-25/01-history-strategy-and-routes.md), which covered work through Base R62, Arbitrum R18, Sui R20 and Robinhood R54. This file adds the rounds saved after that cutoff and then answers the four questions directly. It uses the [fresh tick-map analysis](./02-level2-liquidity-ticks-and-approvals.md) as the quantitative base. Every chain-local round from Oct 21 onward is a **saved scenario**. None has a new on-chain receipt.

## 1. What was done, round by round (phases)

| Phase | Strategy actually run | What the chain / evidence says |
|---|---|---|
| Sep 30 – Oct 11 | Morpho pair cycles, liquidation search, triangles, parallel branches | Micro token surplus usually lost to gas; no verified liquidation revenue |
| Oct 13 – 16 | **S1** two-pool spatial pair (same pair, two venues/fee tiers), small size | **Only verified edge: 4/4 small S1 wins.** The "institutional" $100k rounds were borrow→repay with no swaps (5), same-pool round trips, or a prefund sweep logged as profit ([Oct 16 retro](../2026-10-16/01-all-rounds-retrospective.md)) |
| Oct 17 | Level-2 telemetry (tick map + Approval scan), Round 9 | Telemetry was real; the $1.16 profit was not (−$0.06 same-pool round trip) ([Oct 17](../2026-10-17/03-level2-analysis-and-round9-correction.md)) |
| Oct 18 – 20 (global R18–R35) | Sui 6–12-swap aggregator cycles; Arbitrum WETH→X→WETH double branches | Arb three audited: −42,248,710,269,648 wei; Sui three: −2,025,695 MIST; 2 of 6 native-positive |
| Oct 21 – 25 (chain-local) | >$100k borrow, fixed 52%/44% split, 3–4-hop triangles, fresh-token rotation, meme anti-honeypot | Every saved round **halted or reverted in preflight**; 0 sent |
| **Oct 25 late (new)** | Base R63 and Robinhood R56 "force trade" (`minProfit=0`); Robinhood R55 multi-hop on Uniswap v4 | All intercepted in preflight; operator balances unchanged; see §2 audit |
| **Oct 26 (new)** | MCP discovery for Base token `0x4F9F…A825`; Robinhood capability check | Base: `FEWER_THAN_TWO_LIQUID_POOLS` (not a zero-pool claim). Robinhood: today's MCP lists `discovery:true, research:false` (yesterday's handoff said unsupported) |

Register of the new rows: [05-new-rounds.csv](./05-new-rounds.csv). The inherited 42 receipt identities are unchanged ([Oct 25 CSV](../2026-10-25/06-inherited-receipts.csv)).

## 2. Audit of the rounds added since Oct 25 22:23

| Round | Claim | Finding |
|---|---|---|
| Base R63 (block 53077590) | "Proved" 45 WETH force trade fails: −1.8818 WETH | `forced-trade-simulation.json` is a **parametric sweep**: κ is constant at 4.34e‑7/USD across all 8 tiers. There is no calldata, `eth_call` payload or revert data. The same 45-WETH case is −$4,704.48 in the proof and −$6,030 in the sweep. `INSUFFICIENT_FUNDS_TO_REPAY` is a model label, not Balancer v2's own error code. |
| Base R63 | "Convex split optimum = 52/44" | With route κ of 15.8 vs 16.2 bps/k, the formula w ∝ 1/κ gives about 50.6/49.4, not 52/44. R55, R56, R62 and R63 all report 52/44, so the weights are **fixed constants**, not optimizer output. |
| Base R63 | Level-2 pool depth for BUILD/BALD/ZRO/EXTRA/UNIDX | `aeroReserve` is a single scalar (BALD 13.33, UNIDX 6.50) with no token0/token1 split, no tick data and a zero UNIDX Uni pool. Depth is **unknown**, not verified. |
| Robinhood R55 (block 97696554) | Net margin of −$16.50 for three routes with different κ | The value is constant across routes whose κ differs (16.5/17.2/18.0), so it was **not computed per route**. The "+$48.54 liquidation bonus" is an analytic model: no borrower, oracle or health factor is identified. |
| Robinhood R56 (block 97705669) | Force-trade sweep on HIMS/SEASON/UNFOLD/HEXROBO/Neura | Same template as R63 (Morpho text substituted for Balancer). Same limits apply. |

**Where the gap numbers came from (script audit, `scripts/`).** The gap values have three different origins:
- **Arbitrum R9–R18:** these read live `slot0` ticks and compute `|tickA − tickB|` as bps. That is valid only for the same pair in the same orientation. There is no bitmap or initialized-tick read.
- **Base R56–R63 and Robinhood R50–R56:** these contain `rawTickDiffBps`, `kappaSumBpsPer1k` and `netEdgeBps` as **literal constants** (9–15 per script; e.g. `base-round63.ts:152` `rawTickDiffBps: 4.2`). R63 and the Robinhood scripts perform no tick read at all.
- **Sui R17–R20:** these call `getObject` for object identity only. Every route uses `spreadBps = 4.1` (`sui-round20.ts:158`) and a slippage multiplier of 14/24/38. A failed read is still recorded as `status:'INGESTED', digest:'verified'`.

The qualitative conclusion holds: a round trip through price-consistent pools pays every fee and cannot repay a flash loan without a subsidy. Its numbers are model output and are not counted as performance.

## 3. Detailed strategy and route used to "hit the trade"

| ID | Strategy | Native route shape | Hops / swaps | Status of evidence |
|---|---|---|---|---|
| S1 | Two-pool spatial pair (same pair, two pools) | borrow A → buy B on pool₁ → sell B on pool₂ → repay A | 2 hops, 2 swaps | **Only verified positive token result** (small size) |
| S2 | Same-pool round trip | A→B→A on one pool | 2 swaps, 1 pool | Banned (`SAME_POOL_ROUNDTRIP`); guaranteed −2×fee |
| S3/S4 | Double branch (Arb global R28/R29/R34) | WETH→X→WETH ×2 | 2 branches × 2 = 4 swaps | All three audited native-negative |
| S5 | Sui aggregator cycles | SUI→…→SUI, 5–6 legs per branch | 6–12 swaps (+redemption) | 2 of 6 native-positive; route summaries hid native legs |
| S6 | Triangle / hub (Oct 21–25) | WETH→X→USDC→WETH, USDG→WETH→X→USDG | 3 hops | All preflight-blocked; tick gaps 3–4 bps vs 90–130 bps fees |
| S7 | Fixed 52/44 parallel split, ≥96% of a >$100k loan | 2 tranches × 2–3 swaps | 4–6 swaps | All preflight-blocked |
| S8 | Force trade (`minProfit=0`) | Same as S6/S7 | 3–4 swaps | Lender repayment invariant blocks it (by design) |

**Why the late-October rounds all fail.** The operating prompt mandates more than $100k borrowed, at least 95% deployed, tranches of at least 18%, and fresh tokens excluding every previously used one. Those mandates choose the size and venue *before* any dislocation is observed. On today's real tick maps ([§2 of file 02](./02-level2-liquidity-ticks-and-approvals.md)), the profitable back-run size is set by the dislocation and is often $2k–$42k, not $100k. Forcing 96% of $100k+ into resting pools therefore guarantees a fee loss.

## 4. Why each asset was selected, and what should drive selection instead

| Asset class | Why the rounds chose it | Effect on edge |
|---|---|---|
| WETH / USDC / USDG / SUI | Flash-lender inventory, executor support, gas denomination | Correct borrow and settlement assets |
| Stable / LST (USDe, weETH, ezETH, wstETH) | Correlated prices and low fee tiers | Good venues; need peg and redemption capacity checks |
| Meme / fresh tokens (AIXBT, CLANKER, BUILD, BALD, ZRO, GME, TSLA…) | Prompt rule: rotate and exclude all prior tokens (47 on Base, 52 on Robinhood) | **Negative**: 30–100 bps fee tiers, thin or zero active liquidity, missing second venue (Base `0x4F9F…`: fewer than two liquid pools) |

Selection should run the other way: pick the **deepest pair quoted in at least two pools or fee tiers**, such as WETH/USDC at 5 and 30 bps on Base and Arbitrum. The pair is eligible only while a trigger has pushed the cross-pool tick gap above break-even. Novelty is not an edge, and the token-exclusion rule removes the only venues where S1 ever worked.

## 5. What determines the number of hops

1. **Where the dislocation sits.** The cycle must pass through the mispriced pool and close in the borrow asset. One pair across two pools gives 2 hops. If the mispriced token only trades against a non-borrow asset, the cycle needs a hub leg (3 hops).
2. **Connectivity.** Tokens without a direct pool against the borrow asset need extra legs (BUILD→USDC→WETH).
3. **Fee per hop.** Every serial hop adds its fee (5, 30 or 100 bps) and roughly 60–100k gas. Break-even gap = Σ fees + flash fee; on today's pair that is 35 + 5 = 40 bps ≈ **40 ticks**.
4. **Depth along the path.** An extra hop helps only if it reaches a pool deep enough that the impact saved exceeds the fee added.
5. **Executor and adapter capability.** These cover V4 hooks, Balancer callbacks and Aerodrome, plus the rule against a shared pool appearing twice.
6. **Gas and calldata.** These matter for small edges. On L2s they are cents, but they are not zero.

## 6. Can more hops reduce slippage?

**More serial hops, almost never. More parallel routes, yes, modestly. Neither turns a negative cycle positive.** Measured on today's block-pinned tick maps:

| Directional WETH buy | Best single pool | Optimal split across 5 + 30 bps | Gain from splitting |
|---|---|---|---|
| Base $10k | 5 bp pool | 100% / 0% | 0.00 bps |
| Base $100k | 30 bp pool | 42% / 58% | **+4.30 bps** |
| Base $1M | 30 bp pool | 7% / 93% | +1.07 bps |
| Arbitrum $100k | 5 bp pool | 100% / 0% | 0.00 bps |
| Arbitrum $1M | 5 bp pool | 88% / 12% | **+4.99 bps** |

Splitting reduces impact only once the deeper pool's marginal cost rises above the other pool's fee. The useful split is **not** 52/44; it ranges from 0/100 to 42/58 depending on size and chain. A serial hop adds a full fee (≥5 bps) per leg. It helps only when the intermediate pools are at least that much deeper, which never happened on the hub routes in the saved rounds (3–4 bps gaps against 90–130 bps of fees). The right control is to choose hop count and split weights per trade by equalizing marginal output ([Oct 25 §"Can more hops…"](../2026-10-25/01-history-strategy-and-routes.md#can-more-hops-reduce-slippage)), not to set them in the prompt.

## Locked sentence

The only edge this engine ever captured was a small two-pool back-run after a dislocation. Size, hops and split must follow the observed tick gap, not a borrow mandate.
