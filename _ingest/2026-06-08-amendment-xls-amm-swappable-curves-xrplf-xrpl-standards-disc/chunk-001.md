---
source: https://github.com/XRPLF/XRPL-Standards/discussions/547
type: url
title: Amendment XLS: AMM Swappable Curves · XRPLF/XRPL-Standards · Discussion #547 · GitHub
chunk: 1
total_chunks: 1
heading_path: []
content_hash: d1e9ad8cacf36dca4ea42adaeafb88b3b92d6e57ae8bc2a4cb7ec238c9233a9d
ingested_at: 2026-06-08T08:50:01.968Z
---

Skip to content
You signed in with another tab or window. Reload to refresh your session.
You signed out in another tab or window. Reload to refresh your session.
You switched accounts on another tab or window. Reload to refresh your session.
Dismiss alert
{{ message }}
XRPLF
/
XRPL-Standards
Public
Notifications
You must be signed in to change notification settings
Fork
1.3k
Star
277
Amendment XLS: AMM Swappable Curves
#547
dangell7
started this conversation in
XLS Proposals
Amendment XLS: AMM Swappable Curves
#547
dangell7
May 26, 2026
&middot;
7 comments
&middot;
9 replies
Return to top
Discussion options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
edited
Uh oh!
There was an error while loading. Please reload this page.
{{editor}}'s edit
{{actor}} deleted this content
.
{{editor}}'s edit
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
dangell7
May 26, 2026
Maintainer
-
xls: XX
title: AMM Swappable Curves
description: Extends the XRPL AMM with pluggable invariant functions selectable at pool creation.
implementation: https://github.com/Transia-RnD/rippled/tree/dangell7/amm-curves
author: Denis Angell (@dangell7), Roman Thpt (@RomThpt)
category: Amendment
status: Draft
requires: XLS-30 (AMM)
created: 2026-04-17
updated: 2026-05-30
Abstract
This specification extends the XRPL's native AMM (XLS-30) with a pluggable curve architecture. Pool creators select an invariant function at creation time. The initial set includes:
Curve ID
Name
Invariant
Analogue
0
ConstantProduct
x * y = k
Uniswap v2 / XLS-30
1
ConcentratedLiquidity
Tick-range x * y = k with virtual reserves
Uniswap v3
2
StableSwap
A*n^n*sum + D = A*D*n^n + D^(n+1)/(n^n*prod)
Curve v1
3
Binned
Per-bin constant-sum (x + y * p_i = k_i) with discretised price grid
Trader Joe Liquidity Book / Meteora DLMM
Curves 0-2 are gated behind featureAMMCurves. CurveType 3 (Binned) is gated behind the separate featureAMMBinnedCurve amendment so it can ship — and be reverted — independently of the broader curves bundle.
Weighted / Balancer-style pools are not included and are not reserved at any specific CurveType ID — see Open Questions Q3.
Motivation
The current XLS-30 AMM implements a single invariant (constant product) with uniform liquidity. This is capital-inefficient for correlated pairs and inflexible for specialized markets.
Capital efficiency gap: Constant product spreads liquidity uniformly across the entire price range, so the share active near the current price is small. Concentrated liquidity lets LPs target a narrow band, yielding substantially more usable depth per unit of deposited value.
Curve diversity gap: Volatile pairs benefit from constant product. Stablecoin pairs benefit from StableSwap. Long-tail pairs benefit from asymmetric weighting. A single-curve AMM forces all pairs into the same model.
Composability gap: The XRPL payment engine already routes across AMM pools and the order book. Adding curve diversity multiplies liquidity sources without changes to pathfinding — each curve type produces an offer at its equilibrium price.
Prior Art
XLS-30 (Discussion  0030 XLS 30d: Automated Market Maker on XRPL #78): Current constant product AMM. Notes weighted pools as a future direction.
XRPL-Standards Discussion  Amendment Idea: Concentrated Liquidity AMM #427: Concentrated liquidity proposal (CL AMM) by RomThpt. This spec incorporates and extends that work.
XRPL-Standards Discussion  AMM Fee Enhancements #282: AMM fee enhancements. Addressed in part by per-curve fee configuration.
Uniswap v4: Smart-contract hooks on CL pools. Out of scope for this spec.
Specification
1. Ledger Entry: ltAMM (Modified)
1.1 Object Identifier
keylet::amm(Asset, Asset2, CurveType) computes the pool key from the two assets and the curve type. When CurveType == 0 (ConstantProduct), the hash is identical to the pre-amendment keylet::amm(Asset, Asset2), preserving backward compatibility with XLS-30 pools.
For CurveType > 0, the curve type is included in the hash, producing a distinct keylet per curve type. This allows multiple pools per token pair — one for each curve type — enabling new curve deployments without affecting existing constant product pools.
CurveType == 0: SHA512-Half(AMM_SPACE, min(Asset), max(Asset))
CurveType 1-3: SHA512-Half(AMM_SPACE, min(Asset), max(Asset), CurveType)
1.2 New Fields
Curve-specific fields are stored as top-level fields on the AMM SLE, not as a nested inner object. XRPL ledger entries have fixed schemas; polymorphic inner objects are not supported. Each curve type uses a different subset of these optional fields.
Field Name
Required
Internal Type
Default
Description
sfCurveType
Default
UINT8
0
Curve type identifier (0-3 this spec)
sfFeeTier
Optional
UINT8
—
CL: 0=STABLE(1bp), 1=LOW(5bp), 2=MEDIUM(30bp), 3=HIGH(100bp)
sfTickSpacing
Optional
UINT16
—
CL: Derived from fee tier
sfCurrentTick
Optional
INT32
—
CL: Current price tick
sfActiveLiquidity
Optional
UINT64
—
CL: Active liquidity in current tick range
sfSqrtPriceX96
Optional
UINT256
—
CL: Current sqrt(price) scaled representation
sfFeeGrowthGlobal0
Optional
UINT256
—
CL: Cumulative fee growth for token 0
sfFeeGrowthGlobal1
Optional
UINT256
—
CL: Cumulative fee growth for token 1
sfAmplification
Optional
UINT32
—
StableSwap: Amplification coefficient A (1-5000)
sfAmplificationTime
Optional
UINT32
—
StableSwap: ledger time after which the next amplification vote may take effect (24h cooldown after a successful change)
sfPositionCount
Default
UINT32
0
CL: number of outstanding ltAMM_POSITION SLEs referencing this pool. Incremented by AMMDeposit on new position mint, decremented by AMMWithdraw on full position close. AMMDelete is rejected with tecHAS_OBLIGATIONS while this is non-zero.
sfBinStep
Optional
UINT16
—
Binned: price increment between adjacent bins, in basis points. Curated set {1, 5, 10, 25, 100}. Frozen at pool creation.
sfActiveBinID
Optional
INT32
—
Binned: ID of the bin currently sitting at the marginal swap price. Each bin i has price(i) = (1 + binStep/10000)^i. Bin 0 is the unit-price bin. Range [-221818, 221818] covers all representable XRPL prices at binStep = 1.
sfBinCount
Default
UINT32
0
Binned: number of outstanding ltAMM_BIN SLEs referencing this pool. Incremented by AMMBinCreate, decremented by AMMBinDestroy. AMMDelete is rejected with tecHAS_OBLIGATIONS while non-zero.
For existing pools created before featureAMMCurves activates, sfCurveType defaults to 0 (ConstantProduct) — identical to current behavior.
1.3 Fields by Curve Type
CurveType 0 — ConstantProduct:
No additional fields. Behaves identically to XLS-30.
CurveType 1 — ConcentratedLiquidity:
Uses: sfFeeTier, sfTickSpacing, sfCurrentTick, sfActiveLiquidity, sfSqrtPriceX96, sfFeeGrowthGlobal0, sfFeeGrowthGlobal1, sfPositionCount
CurveType 2 — StableSwap:
Uses: sfAmplification, sfAmplificationTime
CurveType 3 — Binned:
Uses: sfBinStep, sfActiveBinID, sfBinCount
1.4 Ownership
Unchanged from XLS-30.
1.5 Reserves
Object Type
Owner Reserve
ltAMM (any curve)
1 owner reserve (unchanged)
ltAMM_POSITION
1 owner reserve per position
ltAMM_TICK
Pool-owned; tick creation incurs the standard owner reserve
1.6 Invariants
Exactly one pool per (Asset, Asset2, CurveType) triple — AMMCreate returns tecDUPLICATE on a second attempt with the same triple. Different curve types for the same token pair occupy distinct keylets and coexist.
CurveType is immutable after creation.
To switch curve types, the pool must be fully withdrawn and a new pool created with the desired curve type.
Cross-curve invariants enforced by ValidAMM (under fixAMMv1_3):
feeGrowthGlobal monotonicity (audit  Discuss @ Discussions, then: discussion to pull requests to commit #21). sfFeeGrowthGlobal0 and sfFeeGrowthGlobal1 on the AMM SLE are non-decreasing across any transaction. Decreases indicate fees being stolen from LPs and trigger tecINVARIANT_FAILED.
CL structural coherence (audit #17,  0008 XLS-8d Tickets: Supporting out-of-sequence transactions on the XRP Ledger #23 partial). For CurveType == 1: sfPositionCount == 0 ⟺ sfActiveLiquidity == 0; sfCurrentTick ∈ [minTick, maxTick]. Catches the coarse desync cases observable from the AMM SLE alone. The full sum(in-range position liquidity) == sfActiveLiquidity invariant is deferred pending a per-AMM positions index.
CL checkInvariant direction. AMMOffer::checkInvariant for CL verifies the swap moved value in the correct direction (pool gained input asset, lost output asset, no spurious one-sided change).
Tick-bitmap ↔ tick-SLE consistency (§3.6.4). For every tick SLE whose existence changed during a transaction, the bitmap word's corresponding bit must match.
1.7 Example JSON
{
"Account": "rAMMACCOUNT...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"LPTokenBalance": {"currency": "03A...", "issuer": "rAMMACCOUNT...", "value": "1000"},
"TradingFee": 30,
"CurveType": 2,
"Amplification": 100,
"LedgerEntryType": "AMM"
}
2. Ledger Entry: AMMPosition (CurveType 1 only)
Concentrated liquidity positions are non-fungible. Each position is a separate ledger entry.
2.1 Object Identifier
keylet::ammPosition(ammID, owner, seq)
ID = SHA512-Half(AMM_POSITION_SPACE, ammID, owner, seq)
2.2 Fields
Field Name
Required
Internal Type
Default
Description
sfAccount
Required
ACCOUNTID
—
Position owner
sfAMMID
Required
UINT256
—
Parent pool key
sfTickLower
Required
INT32
—
Lower tick bound
sfTickUpper
Required
INT32
—
Upper tick bound
sfPositionLiquidity
Required
UINT64
—
Liquidity amount
sfFeeGrowthInsideLast0
Required
UINT256
0
Fee accumulator token 0
sfFeeGrowthInsideLast1
Required
UINT256
0
Fee accumulator token 1
sfTokensOwed0
Default
AMOUNT
0
Fees owed in token 0
sfTokensOwed1
Default
AMOUNT
0
Fees owed in token 1
sfOwnerNode
Required
UINT64
—
Owner directory node
2.3 Ownership
Owned by the position creator. One owner reserve per position.
2.4 Deletion
Deleted when liquidity is fully withdrawn via AMMWithdraw.
2.5 RPC Name
amm_position
2.6 Example JSON
{
"Account": "rLP...",
"AMMID": "ABC123...",
"TickLower": -100,
"TickUpper": 100,
"PositionLiquidity": "500000",
"FeeGrowthInsideLast0": "0",
"FeeGrowthInsideLast1": "0",
"TokensOwed0": {"currency": "XRP", "value": "0"},
"TokensOwed1": {"currency": "USD", "issuer": "rISSUER...", "value": "0"},
"LedgerEntryType": "AMMPosition"
}
3. Ledger Entry: AMMTick (CurveType 1 only)
Sparse tick storage — only ticks with active liquidity boundaries are materialized.
3.1 Object Identifier — Structured Keys
AMMTick uses structured (non-hashed) keys for natural SHAMap ordering, following the same pattern as NFTokenPages. This enables efficient ordered traversal during tick crossing.
keylet::ammTick(ammID, tickIndex)
High 192 bits: SHA512-Half(AMM_TICK_SPACE, ammID)[0..191]  (pool scope)
Low  64 bits:  offset-binary-encoded tickIndex (big-endian)
Offset binary encoding: tickIndex + 887272 maps the full tick range [-887272, +887272] to [0, 1774544], producing correct unsigned/lexicographic ordering in the SHAMap. Big-endian encoding ensures byte-level ordering matches numeric ordering.
Range keylets for bounded traversal:
keylet::ammTickBase(ammID)  — low 64 bits all zeros (range start)
keylet::ammTickEnd(ammID)   — low 64 bits all ones (range end)
Tick traversal during swaps: Two dispatchable paths — a structured-key SHAMap range walk (fallback, O(log n)) and a sparse 256-bit-per-word presence bitmap (optimized, see §3.6). findNextTick picks the bitmap path when the pool has any ltAMM_TICK_BITMAP SLEs, and falls back to range walking otherwise. Both paths are bounded by ammTickBase/ammTickEnd.
// Forward (token1 → token0): find next higher tick
nextKey = view.succ(currentTickKey, ammTickEnd)
// Backward (token0 → token1): find next lower tick
prevKey = view.pred(currentTickKey, ammTickBase)
On the desync risk that initially motivated a "no bitmap" stance: The original version of this section argued for the structured-key walk alone, citing the standard cautionary tale (Raydium-style bitmap vulnerabilities where two sources of truth — bitmap + tick records — drift if any code path updates one without the other). The implementation now ships a bitmap with three mitigations against exactly that drift:
Single-writer. Only AMMDeposit and AMMWithdraw modify CL tick state, and both call the bitmap-maintenance helpers (setTickBitmap / clearTickBitmap) atomically with the tick SLE create / delete.
AMMClawback is structurally inert for CL. Clawback uses the LP-token-based withdraw path, which short-circuits on sfLPTokenBalance == 0 — always true for CL — so it cannot reach tick state. Any future CL-aware clawback must use the same maintenance helpers; this contract is documented in the AMMClawback source.
Invariant enforcement. §3.6.4 specifies a ValidAMM-side invariant that asserts, for every tick SLE whose existence changed during a transaction, the corresponding bitmap bit matches.
The originally-cited concerns are addressed concretely:
uint256 bit operations are implemented byte-wise using __builtin_clz/__builtin_ctz; not native to XRPL, but well-localized in AMMCurve.cpp's helpers.
Negative tick mapping uses the same offset-binary scheme (tick + 887272) that the ammTick keylet encoding uses (§3.1). A single, reused offset rather than a second fragile mapping.
Osmosis-style range walk is preserved as the fallback path; the bitmap is a strict additive optimization.
Why not order book directories:
Ticks are aggregate boundary markers (liquidityNet delta), not discrete consumed orders
Ticks persist across trades and earn fees — they are not consumed like offers
Different data structure for fundamentally different access patterns
3.2 Fields
Field Name
Required
Internal Type
Default
Description
sfAMMID
Required
UINT256
—
Parent pool
sfTickIndex
Required
INT32
—
Tick number
sfLiquidityNet
Required
UINT64
—
Signed liquidity delta (encoded)
sfLiquidityGross
Required
UINT64
—
Total liquidity referencing this tick
sfFeeGrowthOutside0
Required
UINT256
0
Fee growth outside token 0
sfFeeGrowthOutside1
Required
UINT256
0
Fee growth outside token 1
sfOwnerNode
Required
UINT64
—
Directory node
3.3 Deletion
Deleted when no positions reference the tick (sfLiquidityGross == 0).
3.4 RPC Name
amm_tick
3.5 Range Enumeration RPC: amm_ticks
Single-tick lookup via ledger_entry / amm_tick requires the caller to already know each tick index. Frontends rendering CL depth charts need to enumerate all initialized ticks for a pool in a single round-trip. amm_ticks (plural) provides that snapshot.
Request:
{
"command": "amm_ticks",
"asset":  {"currency": "XRP"},
"asset2": {"currency": "USD", "issuer": "r..."},
"curve_type": 1,
"tick_lower": -887272,
"tick_upper":  887272,
"limit": 200,
"marker": "<hex>",
"ledger_index": "validated"
}
Field
Required
Description
asset + asset2
one of (asset+asset2, amm_account)
Pool selectors
amm_account
one of (asset+asset2, amm_account)
Alternative pool selector
curve_type
Required when using asset+asset2
Must be 1 (CL pools only)
tick_lower
Optional
Inclusive lower bound, default -887272
tick_upper
Optional
Inclusive upper bound, default +887272
limit
Optional
Page size, default 200, max 400
marker
Optional
Opaque continuation token (the last tick's full key hex from the previous page)
Response:
{
"amm_id": "<hex>",
"current_tick": -42,
"sqrt_price_x96": "<hex>",
"active_liquidity": "<decimal>",
"ticks": [
{
"tick_index": -60,
"liquidity_net":   "<decimal UINT64 raw>",
"liquidity_gross": "<decimal UINT64>",
"fee_growth_outside_0": "<hex UINT256>",
"fee_growth_outside_1": "<hex UINT256>",
"index": "<full SLE hex key>"
}
],
"marker": "<hex>",
"ledger_index": 12345,
"validated": true
}
marker is present only when more results exist. Pass it back as the request's marker to continue.
Failure conditions:
Code
Condition
temDISABLED
featureAMMCurves not enabled
RpcInvalidParams
curve_type missing or not 1 when using asset+asset2
RpcInvalidParams
both asset+asset2 and amm_account supplied (or neither)
RpcActNotFound
no AMM pool exists for the given parameters
Implementation: range-bounded view.succ() loop between keylet::ammTickBase(ammID) and keylet::ammTickEnd(ammID) (§3.1), capped at limit. Read-only and idempotent.
3.6 Ledger Entry: AMMTickBitmap (CurveType 1 only)
Sparse presence bitmap of initialized ticks within a CL pool, packed at 256 ticks per word. Each entry holds the membership flags for one contiguous 256-tick window; an entry exists only when at least one tick in its window is initialized. Replaces the per-crossing SHAMap succ/pred descent in §3.1 with a bit-scan over the cached uint256 word.
Rationale for shipping in this amendment (rather than deferring to a follow-up perf-only amendment):
The benefit is invisible on the current branch's bench (per-Payment ledger close ~5ms dominates; per-crossing arithmetic is below this resolution). It becomes visible once consensus-repo Plan-2 (close-time floors) and Plan-6 (flat state cache) drop the close-time floor.
The schema additions (ltAMM_TICK_BITMAP, sfBitmapWordIndex, sfBitmapBits) are one-way: removing them later requires another amendment. Shipping with the apply-path amendment avoids splitting that surgery across two amendment cycles.
The desync risk that originally motivated this section's "no bitmap" stance is mitigated by §3.6.4's invariant — single-writer maintenance + atomic-with-tick-SLE updates + finalize-time consistency check.
The fallback range walk (§3.1) is preserved and exercised by tests, so pools that — by bug or pathological state — lack bitmap coverage still find their next tick correctly.
3.6.1 Object Identifier — Structured Keys
keylet::ammTickBitmapWord(ammID, wordIndex)
High 192 bits: SHA512-Half(AMM_TICK_BITMAP_SPACE, ammID)[0..191]  (pool scope)
Low  64 bits:  wordIndex (uint16), big-endian
wordIndex is derived from a tick by offset-binary scaling: wordIndex = (tick + 887272) >> 8. The same + 887272 offset used by ammTick keylets — one constant, one source of fragility.
Range keylets for cleanup walks:
keylet::ammTickBitmapBase(ammID)  — low 64 bits all zeros
keylet::ammTickBitmapEnd(ammID)   — low 64 bits all ones
3.6.2 Fields
Field Name
Required
Internal Type
Default
Description
sfAMMID
Required
UINT256
—
Parent pool
sfBitmapWordIndex
Required
UINT16
—
Window index in [0, 6931]
sfBitmapBits
Required
UINT256
—
256-bit presence flags
sfOwnerNode
Required
UINT64
—
Reserved; bitmap SLEs are not currently placed in a directory
Bit indexing convention: bit i (0-indexed) corresponds to tick (wordIndex * 256 + i) - 887272. Bit 0 is the least-significant bit of byte 0 of the uint256 storage. The convention is internal to the implementation; on-the-wire byte order does not affect correctness as long as read and write use the same scheme.
3.6.3 Maintenance
Trigger
Action
AMMDeposit initializes a tick (transition sfLiquidityGross 0 → positive)
Set the corresponding bit. Create the bitmap word SLE if none exists.
AMMWithdraw uninitializes a tick (transition sfLiquidityGross positive → 0)
Clear the corresponding bit. If the word becomes all-zero, delete the bitmap word SLE.
AMMDelete
The deleteAMMAccount sweep walks ammTickBitmapBase/End and erases any residual bitmap word SLEs. Required only as defense-in-depth: in normal flow AMMWithdraw of the last position(s) will have already cleared them.
setTickBitmap / clearTickBitmap are idempotent — calling set on an already-set bit, or clear on an already-clear bit, is a no-op.
3.6.4 Invariant
ValidAMM records every tick SLE whose existence changes during a transaction (before == null && after != null → "created"; before != null && after == null → "deleted"). At finalize, for each recorded change, the invariant reads the bitmap word at the corresponding wordIndex and verifies the bit at bitInWord matches:
Created → bit must be 1 in the (existing) word SLE.
Deleted → bit must be 0, or the word SLE must not exist (the maintenance code deletes the SLE when all bits become zero).
Mismatch returns tecINVARIANT_FAILED under fixAMMv1_3 (logged but tolerated otherwise). This is the primary defense against the Raydium-style bitmap-record drift class of bugs.
3.6.5 Traversal — findNextInitTickBitmap
For a given pool, current tick T, and direction zeroForOne:
zeroForOne = false (price up): walk to the next strictly-greater initialized tick. Bit-scan the current word from position bitInWord(T) + 1 upward; if none, move to wordIndex + 1 and scan from bit 0.
zeroForOne = true (price down): walk to the next strictly-less initialized tick. Bit-scan the current word from position bitInWord(T) - 1 downward; if none, move to wordIndex - 1 and scan from bit 255.
Bounded by [minTick, maxTick]. Returns the tick index plus the tick's ltAMM_TICK SLE (a separate, expected read; the SLE is needed for sfLiquidityNet regardless of which traversal path is used).
findNextTick dispatches: if poolUsesTickBitmap(view, ammID) (one cheap succ at the bitmap range base) the bitmap path is taken; otherwise the §3.1 range walk is used. New pools created post-amendment-activation always populate the bitmap.
3.7 Ledger Entry: AMMBin (CurveType 3 only)
A ltAMM_BIN SLE holds the constant-sum reserves for a single price bin of a binned pool. Bins are the unit of liquidity in a binned AMM: each bin trades on its own constant-sum line x + p_i · y = k_i where p_i = (1 + binStep/10000)^i. Bins are sparse — only bins that have been provisioned via AMMBinCreate exist on the ledger.
Each ltAMM_BIN also has a paired MPT issuance (issued by the AMM pseudo-account) which represents fungible LP shares of that specific bin. The issuance is created atomically with the bin SLE in AMMBinCreate. Deposits mint MPT shares; withdrawals burn them. The MPT issuance is the source of truth for outstanding share count; the bin SLE does not duplicate it.
3.7.1 Object Identifier — Structured Keys
keylet::ammBin(ammID, binID)
High 192 bits: SHA512-Half(AMM_BIN_SPACE, ammID)[0..191]  (pool scope)
Low  64 bits:  (binID + 221818) as uint64, big-endian
The +221818 offset converts the signed binID ∈ [-221818, +221818] into an unsigned key range, preserving lexicographic order. A view.succ() walk from keylet::ammBinBase(ammID) therefore visits bins in ascending price order, regardless of which bins are populated. This is the basis for the swap walk in §9.4 — it makes sparse pools (where most bins are empty) cheap to traverse.
Range keylets for sweeps and AMMDelete cleanup:
keylet::ammBinBase(ammID)  — low 64 bits all zeros
keylet::ammBinEnd(ammID)   — low 64 bits all ones
3.7.2 Fields
Field Name
Required
Internal Type
Default
Description
sfAMMID
Required
UINT256
—
Parent pool
sfBinID
Required
INT32
—
Signed bin identifier; price is (1 + binStep/10000)^binID
sfReserve0
Required
AMOUNT
0
Bin reserve of asset0 (lex-min of the pair)
sfReserve1
Required
AMOUNT
0
Bin reserve of asset1 (lex-max of the pair)
sfMPTokenIssuanceID
Required
UINT192
—
The bin's LP-share MPT issuance, issued by the AMM pseudo-account
sfFeeGrowthBin0
Default
NUMBER
0
Cumulative per-share fee growth credited to inbound asset0 since bin creation
sfFeeGrowthBin1
Default
NUMBER
0
Cumulative per-share fee growth credited to inbound asset1 since bin creation
sfOwnerNode
Required
UINT64
—
Reserved; bin SLEs are not currently placed in a directory
sfFeeGrowthBin{0,1} are per-bin analogues of CL's sfFeeGrowthGlobal{0,1} — they accumulate delta_fee / outstanding_shares on every swap-step that touches the bin, so an LP collecting fees can compute accrued = shares × (feeGrowthNow − feeGrowthLast) independent of when they entered or left.
3.7.3 Outstanding-Share Source of Truth
The MPT issuance pointed to by sfMPTokenIssuanceID is the single source of truth for the total LP shares outstanding against the bin. The bin SLE does NOT carry an sfOutstandingShares field — duplicating the MPT issuance's count would invite drift on every mint/burn. Code paths that need the outstanding count (e.g. the per-share fee accrual update in §9.4) read sfOutstandingAmount from the ltMPTokenIssuance SLE directly.
3.7.4 Maintenance
Trigger
Action
AMMBinCreate
Create the bin SLE with zero reserves + zero feeGrowth. Create the paired MPT issuance (issuer = AMM pseudo-account). Increment sfBinCount on the AMM.
AMMDeposit(BinID)
Atomically add reserves to sfReserve{0,1} AND mint MPT shares (per §5.4). The bin's outstanding-shares total is the MPT issuance's sfOutstandingAmount.
AMMWithdraw(BinID)
Atomically remove reserves from sfReserve{0,1} AND burn MPT shares (per §6.4). Partial withdraws auto-collect accrued fees against the LP's pre-burn balance first (so the LP doesn't forfeit fees by reducing their stake).
Swap walk (§9.4)
Update sfReserve{0,1} and sfFeeGrowthBin{0,1} per step; advance sfActiveBinID on the AMM if the walk crossed a bin boundary.
AMMBinDestroy
Refuse with tecHAS_OBLIGATIONS unless both reserves are zero AND the MPT issuance's sfOutstandingAmount is zero. On success, delete the bin SLE and the paired MPT issuance, and decrement sfBinCount on the AMM.
AMMDelete
The sweep walks ammBinBase/End for any residual bin SLEs and refuses with tecHAS_OBLIGATIONS if any exist. In normal flow, all bins must be destroyed via AMMBinDestroy before AMMDelete is callable.
3.7.5 Reserves — AMM-Owned, Exempted
Each ltAMM_BIN SLE plus its paired ltMPTokenIssuance are AMM-owned. The pseudo-account is not a user account and cannot fund reserves — without exemption, pool growth would deadlock at the global reserve cost per provisioned bin.
The exemption is anchored on the MPT issuance side, where the owner-count increment actually happens: MPTokenIssuanceCreate::create unconditionally calls adjustOwnerCount(+1) on the issuer. AMMBinCreate immediately cancels this with exemptAMMOwnedSLE (one adjustOwnerCount(-1) on the AMM pseudo-account). The bin SLE itself is placed in the AMM's owner directory via dirInsert but is not owner-counted on either creation or deletion — it is treated as a protocol-managed inner record, not a user-owned ledger object, on the same logical footing as XLS-30's AMM trustline pair (which is also exempted).
AMMBinDestroy mirrors this: it erases both SLEs and removes them from the AMM's owner directory without any adjustOwnerCount call. Across the full create → destroy lifecycle, the AMM pseudo-account's owner count delta is exactly zero — confirmed by an AMMDelete-time invariant that requires the pseudo-account's owner count to reach zero before the account can be removed.
LP-side: the per-LP ltMPToken authorization against the bin issuance is exempted via authorizeAMMIssuedMPT, so depositing into a binned pool does not raise the LP's reserve requirement beyond the standard lsfAMMNode trustline pair.
3.8 Ledger Entry: AMMBinHolding (CurveType 3 only)
An ltAMM_BIN_HOLDING SLE is the per-LP, per-bin fee-accounting record. It pairs with the LP's MPT balance against the bin issuance: the MPT carries the LP's share count, the holding SLE carries the bookmark needed to compute fees accrued since the LP's last collection.
3.8.1 Object Identifier
keylet::ammBinHolding(ammID, binID, account)
SHA512-Half(AMM_BIN_HOLDING_SPACE, ammID, binID, account)
3.8.2 Fields
Field Name
Required
Internal Type
Default
Description
sfAMMID
Required
UINT256
—
Parent pool
sfBinID
Required
INT32
—
Bin this holding tracks
sfAccount
Required
ACCOUNT
—
LP account
sfFeeGrowthInsideLast0
Default
NUMBER
0
Snapshot of sfFeeGrowthBin0 at the LP's last fee collection (or holding creation)
sfFeeGrowthInsideLast1
Default
NUMBER
0
Snapshot of sfFeeGrowthBin1 at the LP's last fee collection (or holding creation)
sfOwnerNode
Required
UINT64
—
Reserved; holding SLEs are not currently placed in a directory
The MPT balance against the bin's issuance is the LP's authoritative share count; this SLE deliberately does NOT duplicate it. Fee accrual = (feeGrowthBinNow − feeGrowthInsideLast) × mptBalance. Collection sets the Last fields equal to the bin's current feeGrowthBin{0,1}.
3.8.3 Lifecycle
Created lazily on first AMMDeposit(BinID) by the LP, with sfFeeGrowthInsideLast{0,1} snapshotted to the bin's current sfFeeGrowthBin{0,1} so the LP doesn't retroactively claim fees accrued before their deposit.
Updated on partial AMMWithdraw(BinID) (auto-collect runs against pre-burn MPT balance, then Last advances) and on standalone AMMCollectFees(BinID).
Deleted on full AMMWithdraw(BinID) once the LP's MPT balance against the issuance is zero. The deletion is paired with the MPT authorisation removal so an LP exiting a bin cleanly leaves no orphan ledger objects.
3.8.4 Reserves
The holding SLE plus the LP's ltMPToken authorisation against the bin issuance are similarly exempted from owner-count contribution on the LP's side (see §3.7.5), via the same authorizeAMMIssuedMPT / exemptAMMOwnedSLE helpers. An LP holding shares in N bins of the same pool sees exactly the same reserve burden as an XLS-30 LP holding the AMM's fungible LP token — the per-bin granularity is purely a fee-accounting concern, not a reserve-cost amplifier.
4. Transaction: AMMCreate (Modified)
4.1 New Fields
Curve-specific parameters are top-level fields on the transaction, not a nested object.
Field Name
Required
JSON Type
Internal Type
Default
Description
sfCurveType
Optional
Number
UINT8
0
Curve type (0-3 this amendment)
sfFeeTier
Optional
Number
UINT8
—
CL: fee tier (0-3)
sfAmplification
Optional
Number
UINT32
—
StableSwap: amplification coefficient
sfBinStep
Optional
Number
UINT16
—
Binned: price increment in bps; must be one of {1, 5, 10, 25, 100}
4.2 Failure Conditions
4.2.1 Data Verification (tem codes)
Code
Condition
temDISABLED
sfCurveType ∈ {1,2} but featureAMMCurves not enabled
temDISABLED
sfCurveType == 3 but featureAMMBinnedCurve not enabled
temMALFORMED
sfCurveType is unknown / outside {0,1,2,3}
temMALFORMED
CurveType 1: sfFeeTier missing or >= 4
temMALFORMED
CurveType 2: sfAmplification missing or outside [1, 5000]
temMALFORMED
CurveType 3: sfBinStep missing or not in {1, 5, 10, 25, 100}
4.3 State Changes (on tesSUCCESS)
Creates ltAMM with sfCurveType and curve-specific fields set directly on the SLE
CurveType 0 (ConstantProduct): unchanged from XLS-30 — mints initial LP tokens to the creator (sqrt(Amount * Amount2)), transfers both deposit amounts into the AMM, sets LPTokenBalance.
CurveType 1 (ConcentratedLiquidity): initializes sfFeeTier, sfTickSpacing, sfCurrentTick (0), sfActiveLiquidity (0), sfSqrtPriceX96 (0), sfFeeGrowthGlobal0 (0), sfFeeGrowthGlobal1 (0), sfPositionCount (0). LPTokenBalance is set to zero. No assets are transferred — Amount / Amount2 in the tx define the initial price ratio only. Ownership of CL liquidity is per-position (ltAMM_POSITION), not via LP tokens; first liquidity arrives via AMMDeposit, which mints a position SLE spanning a chosen [tickLower, tickUpper] and establishes the AMM-side trustline + lsfAMMNode flag lazily on first asset transfer. This matches the Uniswap v3 / v4 / Trader Joe LB pattern of separating pool creation from liquidity provision.
CurveType 2 (StableSwap): stores sfAmplification; otherwise unchanged from CurveType 0 — mints initial LP tokens and transfers both deposit amounts.
CurveType 3 (Binned): stores sfBinStep and initializes sfActiveBinID = 0 (unit-price bin) and sfBinCount = 0. LPTokenBalance is set to zero and no assets are transferred — Amount / Amount2 in the tx only declare the asset pair and seed accounting metadata. Bins must be provisioned subsequently via AMMBinCreate and funded via AMMDeposit(BinID, …). The AMM-side trustlines + lsfAMMNode flags on the pseudo-account are established lazily on first asset transfer (same mechanism as CurveType 1).
4.4 Example JSON
{
"TransactionType": "AMMCreate",
"Account": "rCREATOR...",
"Amount": {"currency": "USD", "issuer": "rISSUER1...", "value": "1000000"},
"Amount2": {"currency": "USD", "issuer": "rISSUER2...", "value": "1000000"},
"TradingFee": 10,
"CurveType": 2,
"Amplification": 100
}
5. Transaction: AMMDeposit (Modified)
5.1 New Fields
Field Name
Required
JSON Type
Internal Type
Default
Description
sfTickLower
Optional
Number
INT32
—
CurveType 1 only: lower tick bound
sfTickUpper
Optional
Number
INT32
—
CurveType 1 only: upper tick bound
sfBinID
Optional
Number
INT32
—
CurveType 3 only: target bin for the deposit; required, must reference a previously-provisioned ltAMM_BIN
For CurveType 0, 2: no changes — fungible LP tokens work as today.
For CurveType 3 (Binned): deposits are scoped to a single bin. sfBinID is required; the targeted ltAMM_BIN must already exist (provisioned via AMMBinCreate). Only tfTwoAsset is valid — both reserves must be funded to keep the bin's x + p·y = k constant-sum invariant well-defined. The LP receives bin-scoped MPT shares (per §3.7) rather than fungible AMM-wide LP tokens; the AMM SLE's LPTokenBalance is not modified.
5.2 Flag Interaction (CurveType 1)
CL deposits create non-fungible positions, not fungible LP tokens. Only a subset of existing deposit flags are valid for CurveType 1 pools.
Flag
CurveType 0, 2
CurveType 1 (CL)
Rationale
tfTwoAsset
Valid
Valid — standard CL deposit. Amount and Amount2 are maximums; actual deposit amounts are back-computed from liquidity.
Both tokens needed when current tick is within [tickLower, tickUpper)
tfSingleAsset
Valid
Valid — out-of-range CL deposit. Only one token deposited.
When current tick < tickLower (token0 only) or current tick >= tickUpper (token1 only)
tfLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
tfOneAssetLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
tfLimitLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
tfTwoAssetIfEmpty
Valid
Invalid → temMALFORMED
CL initial price is set at AMMCreate; use tfTwoAsset for first position
CL deposit field requirements:
tfTwoAsset: sfTickLower (required), sfTickUpper (required), sfAmount (required, max token0), sfAmount2 (required, max token1). No sfEPrice, sfLPTokenOut, sfTradingFee.
tfSingleAsset: sfTickLower (required), sfTickUpper (required), sfAmount (required). No sfAmount2, sfEPrice, sfLPTokenOut, sfTradingFee. Fails with tecAMM_FAILED if current tick is within the specified range (both tokens would be needed).
CL deposit amount computation:
The user-specified amounts are maximums. Actual deposit amounts are back-computed from the computed liquidity value:
If currentTick < tickLower (token0 only):
liquidity = amount0 * sqrtPriceLower * sqrtPriceUpper / (sqrtPriceUpper - sqrtPriceLower)
actualAmount0 = liquidity * (sqrtPriceUpper - sqrtPriceLower) / (sqrtPriceLower * sqrtPriceUpper)
actualAmount1 = 0
If currentTick >= tickUpper (token1 only):
liquidity = amount1 / (sqrtPriceUpper - sqrtPriceLower)
actualAmount0 = 0
actualAmount1 = liquidity * (sqrtPriceUpper - sqrtPriceLower)
If tickLower <= currentTick < tickUpper (both tokens):
l0 = amount0 * sqrtPriceCurrent * sqrtPriceUpper / (sqrtPriceUpper - sqrtPriceCurrent)
l1 = amount1 / (sqrtPriceCurrent - sqrtPriceLower)
liquidity = min(l0, l1)
actualAmount0 = liquidity * (sqrtPriceUpper - sqrtPriceCurrent) / (sqrtPriceCurrent * sqrtPriceUpper)
actualAmount1 = liquidity * (sqrtPriceCurrent - sqrtPriceLower)
Only actualAmount0 and actualAmount1 are transferred from the user. This prevents overcharging when the user-specified maximums exceed what the computed liquidity requires.
5.3 Failure Conditions (CurveType 1)
Code
Condition
temMALFORMED
Flag is not tfTwoAsset or tfSingleAsset for CL pool
temMALFORMED
sfTickLower or sfTickUpper missing for CL pool
temMALFORMED
sfTickLower >= sfTickUpper
temMALFORMED
Tick outside global range [minTick, maxTick] ([-887272, 887272]) — preflight
temMALFORMED
Tick not aligned to pool's sfTickSpacing — apply (requires the pool SLE; not knowable at preflight)
tecAMM_FAILED
Computed liquidity <= 0
tecAMM_FAILED
tfSingleAsset used but current tick is within [tickLower, tickUpper)
tecDIR_FULL
Owner directory full
5.4 State Changes (CurveType 1, on tesSUCCESS)
Transfers actual computed deposit amounts (not user maximums) from user to AMM account
Creates ltAMM_POSITION with tick range and liquidity
Adds position to owner directory
Creates or updates ltAMM_TICK entries at tick boundaries
For each tick newly initialised (transition sfLiquidityGross 0 → positive), sets the corresponding bit in the §3.6 tick bitmap (creating the bitmap word SLE if absent)
Updates sfActiveLiquidity on AMM if current tick is in range
Increments sfPositionCount on the AMM SLE (used by AMMDelete's tecHAS_OBLIGATIONS gate)
Adjusts owner count (+1)
5.5 Example JSON (Two-Asset CL Deposit)
{
"TransactionType": "AMMDeposit",
"Account": "rLP...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"Amount": {"currency": "XRP", "value": "10000000"},
"Amount2": {"currency": "USD", "issuer": "rISSUER...", "value": "5000"},
"Flags": 1048576,
"CurveType": 1,
"TickLower": -100,
"TickUpper": 100
}
5.6 Example JSON (Single-Asset CL Deposit, Out-of-Range)
{
"TransactionType": "AMMDeposit",
"Account": "rLP...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"Amount": {"currency": "XRP", "value": "10000000"},
"Flags": 524288,
"CurveType": 1,
"TickLower": -200,
"TickUpper": -100
}
6. Transaction: AMMWithdraw (Modified)
6.1 New Fields (CurveType 1 only)
Field Name
Required
JSON Type
Internal Type
Default
Description
sfNFTokenID
Optional
String
UINT256
—
Position to withdraw from (position ledger entry ID)
sfPositionLiquidity
Optional
String
UINT64
—
Partial withdrawal amount (if absent, full withdrawal)
For CurveType 0, 2: no changes.
Note: The position identifier uses the sfNFTokenID serialized field (JSON field name NFTokenID). Despite the name, this value is not an XLS-20 NFT — it is the uint256 keylet hash of the position SLE, equivalent to keylet::ammPosition(ammID, owner, seq) computed at deposit time. Callers obtain it by reading the position SLE's index from account_objects or from the AMMDeposit transaction's metadata. The 256-bit field is reused for type compatibility only; no XLS-20 NFTokenPage is involved. AMMWithdraw and AMMCollectFees both look up the position by this keylet directly.
6.2 Flag Interaction (CurveType 1)
CL withdrawals operate on non-fungible positions identified by sfNFTokenID. LP-token-based withdrawal modes are invalid.
Flag
CurveType 0, 2
CurveType 1 (CL)
Rationale
tfWithdrawAll
Valid
Valid — withdraw from a CL position. Full withdrawal if sfPositionLiquidity absent; partial if present.
The only valid flag for CL withdrawals
tfLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
tfOneAssetWithdrawAll
Valid
Invalid → temMALFORMED
CL withdrawal amounts are determined by tick geometry, not user choice
tfSingleAsset
Valid
Invalid → temMALFORMED
CL withdrawal amounts are determined by tick geometry
tfTwoAsset
Valid
Invalid → temMALFORMED
Use tfWithdrawAll + sfPositionLiquidity for partial withdrawal
tfOneAssetLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
tfLimitLPToken
Valid
Invalid → temMALFORMED
CL has no fungible LP tokens
CL withdrawal field requirements:
tfWithdrawAll (full withdrawal): sfNFTokenID (required). No sfAmount, sfAmount2, sfLPTokenIn, sfEPrice, sfPositionLiquidity.
tfWithdrawAll (partial withdrawal): sfNFTokenID (required), sfPositionLiquidity (required). No sfAmount, sfAmount2, sfLPTokenIn, sfEPrice.
CL withdrawal amount computation:
Withdrawal amounts are computed from the position's tick range, liquidity, and the pool's current price:
If currentTick < tickLower (position is entirely token0):
amount0 = liquidity * (sqrtPriceUpper - sqrtPriceLower) / (sqrtPriceLower * sqrtPriceUpper)
amount1 = 0
If currentTick >= tickUpper (position is entirely token1):
amount0 = 0
amount1 = liquidity * (sqrtPriceUpper - sqrtPriceLower)
If tickLower <= currentTick < tickUpper (position spans current price):
amount0 = liquidity * (sqrtPriceUpper - sqrtPriceCurrent) / (sqrtPriceCurrent * sqrtPriceUpper)
amount1 = liquidity * (sqrtPriceCurrent - sqrtPriceLower)
For partial withdrawal, liquidity is sfPositionLiquidity from the transaction. For full withdrawal, liquidity is the position's full sfPositionLiquidity.
6.3 Failure Conditions (CurveType 1)
Code
Condition
temMALFORMED
Flag is not tfWithdrawAll for CL pool
temMALFORMED
sfNFTokenID missing for CL pool
temMALFORMED
sfPositionLiquidity exceeds position's liquidity
tecNO_ENTRY
Position not found
tecNO_PERMISSION
Caller is not position owner
tecAMM_FAILED
Computed withdrawal amounts are zero
6.4 State Changes (CurveType 1, on tesSUCCESS)
Full withdrawal (no sfPositionLiquidity):
Transfers computed token amounts from AMM account to position owner
Updates tick entries: decrements sfLiquidityGross and adjusts sfLiquidityNet
Deletes tick entries where sfLiquidityGross reaches 0
For each tick deleted, clears the corresponding bit in the §3.6 tick bitmap; deletes the bitmap word SLE if all bits become zero
Updates sfActiveLiquidity on AMM if current tick was in position range
Decrements sfPositionCount on the AMM SLE
Removes position from owner directory
Deletes the ltAMM_POSITION entry
Adjusts owner count (-1)
Partial withdrawal (sfPositionLiquidity present):
Same as full withdrawal, except:
Position's sfPositionLiquidity is reduced (not deleted)
Position entry is updated, not deleted
Owner directory and owner count unchanged
6.5 Example JSON (Full CL Withdrawal)
{
"TransactionType": "AMMWithdraw",
"Account": "rLP...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"Flags": 131072,
"CurveType": 1,
"NFTokenID": "ABC123..."
}
6.6 Example JSON (Partial CL Withdrawal)
{
"TransactionType": "AMMWithdraw",
"Account": "rLP...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"Flags": 131072,
"CurveType": 1,
"NFTokenID": "ABC123...",
"PositionLiquidity": "250000"
}
7. Transaction: AMMCollectFees (New, CurveType 1 only)
Collects accumulated trading fees for a concentrated liquidity position without removing liquidity.
7.1 Fields
Field Name
Required
JSON Type
Internal Type
Default
Description
sfAsset
Required
Object
ASSET
—
Pool asset 1
sfAsset2
Required
Object
ASSET
—
Pool asset 2
sfNFTokenID
Required
String
UINT256
—
Position to collect from
7.2 Transaction Fee
Standard.
7.3 Failure Conditions
Code
Condition
temDISABLED
featureAMMCurves not enabled
tecNO_ENTRY
Position not found (keylet lookup miss or sfAMMID mismatch)
tecNO_PERMISSION
Caller is not the position owner
Collecting when no new fees have accrued since the position's last interaction is not an error — AMMCollectFees returns tesSUCCESS with zero transfers, matching the Uniswap v3 / v4 collect() convention. This keeps the transaction idempotent and lets clients call it speculatively without first probing for accrued fees.
7.4 State Changes (on tesSUCCESS)
Computes fees owed: liquidity * (feeGrowthInside - feeGrowthInsideLast)
Transfers fee amounts from AMM account to position owner
Updates feeGrowthInsideLast on position
Resets sfTokensOwed0, sfTokensOwed1
7.5 Example JSON
{
"TransactionType": "AMMCollectFees",
"Account": "rLP...",
"Asset": {"currency": "XRP"},
"Asset2": {"currency": "USD", "issuer": "rISSUER..."},
"NFTokenID": "ABC123..."
}
7.6 CurveType 3 Variant (Binned)
For binned pools, AMMCollectFees operates per-bin: the LP names the bin via sfBinID (instead of sfNFTokenID), and the fee owed is computed from the per-LP holding's sfFeeGrowthInsideLast{0,1} snapshot vs. the bin's current sfFeeGrowthBin{0,1}, scaled by the LP's MPT balance against the bin issuance. Including both sfBinID and sfNFTokenID in the same tx is temMALFORMED — the LP is unambiguously either a CL position holder or a binned LP, not both.
Field Name
Required
JSON Type
Internal Type
Default
Description
sfBinID
Optional
Number
INT32
—
CurveType 3 only: bin to collect fees from. Required for binned pools.
7.7 Transaction: AMMBinCreate (New, CurveType 3 only)
Provisions a previously-unallocated bin in a binned pool: creates the ltAMM_BIN SLE and its paired MPT issuance atomically. Required before any AMMDeposit(BinID = i) for an i that hasn't been touched yet.
7.7.1 Fields
Field Name
Required
JSON Type
Internal Type
Default
Description
sfAsset
Required
Object
ASSET
—
Pool asset 1
sfAsset2
Required
Object
ASSET
—
Pool asset 2
sfBinID
Required
Number
INT32
—
Bin to provision, in [minBinID, maxBinID] for the pool's binStep
7.7.2 Transaction Fee
AMMBinCreate charges the owner reserve as its base fee (via calculateOwnerReserveFee), not the standard transaction fee — same pattern as AMMCreate and MPTokenIssuanceCreate. The intent is anti-spam: provisioning a bin SLE plus its MPT issuance consumes durable ledger state, and the fee makes that cost visible to the submitter. The exempt-on-success reserve accounting in §3.7.5 still applies — the AMM pseudo-account is not charged owner reserve for the artifacts; the fee is charged on the submitter's tx as a one-time cost.
7.7.3 Failure Conditions
Code
Condition
temDISABLED
featureAMMBinnedCurve not enabled
temMALFORMED
Target AMM is not CurveType 3
temMALFORMED
sfBinID outside [minBinID, maxBinID] for the pool's binStep
tecDUPLICATE
The bin already exists
terNO_AMM
The AMM does not exist for (Asset, Asset2, CurveType=3)
7.7.4 State Changes (on tesSUCCESS)
Creates ltAMM_BIN with zero reserves and zero feeGrowth.
Creates the paired ltMPTokenIssuance (issuer = AMM pseudo-account); records its MPTokenIssuanceID on the bin SLE.
Increments sfBinCount on the AMM SLE.
Decrements the AMM pseudo-account's owner count by 2 (one for each created SLE), per §3.7.5.
7.8 Transaction: AMMBinDestroy (New, CurveType 3 only)
Destroys a fully-drained bin: removes its ltAMM_BIN SLE and the paired MPT issuance.
7.8.1 Fields
Field Name
Required
JSON Type
Internal Type
Default
Description
sfAsset
Required
Object
ASSET
—
Pool asset 1
sfAsset2
Required
Object
ASSET
—
Pool asset 2
sfBinID
Required
Number
INT32
—
Bin to destroy
7.8.2 Failure Conditions
Code
Condition
temDISABLED
featureAMMBinnedCurve not enabled
tecNO_ENTRY
Bin does not exist
tecHAS_OBLIGATIONS
Either sfReserve0 or sfReserve1 is non-zero, OR the MPT issuance has sfOutstandingAmount > 0
7.8.3 State Changes (on tesSUCCESS)
Increments AMM pseudo-account owner count by 2 (reversing §3.7.5 exemption).
Deletes the ltAMM_BIN and its paired ltMPTokenIssuance.
Decrements sfBinCount on the AMM SLE.
8. Transaction: AMMVote (Modified)
8.1 New Fields
Field Name
Required
JSON Type
Internal Type
Default
Description
sfAmplification
Optional
Number
UINT32
—
Vote for amplification (CurveType 2 only)
Amplification changes are rate-limited: each successful vote may move the current amplification by at most 10% (toward sfAmplification in the tx, clamped within [minAmplification, maxAmplification]), and the next change is gated for 24 hours via sfAmplificationTime. The change is a single clamped step at apply time, not a linear interpolation over the 24-hour window — the cooldown only blocks further changes, it does not smear the prior change across the interval.
8.2 CurveType 3 (Binned) Interaction
AMMVote and AMMBid both return tecAMM_FAILED at preclaim when targeted at a binned pool. Vote weighting and auction-slot bidding are both defined as functions of the LP's share of the AMM's fungible LP token; binned pools have no fungible LP token (LP shares are per-bin MPTs, see §3.7) so both weights are undefined. The explicit failure code distinguishes this from tecAMM_EMPTY, which would otherwise be returned by the existing zero-LPTokenBalance check on a deeply-funded binned pool and would mislead clients into thinking the pool is empty.
If a future amendment introduces binned-specific governance (per-bin fee vote, per-bin auction slot, etc.), it would be a new transaction type, not an extension of AMMVote / AMMBid.
9. Curve Implementations
9.1 CurveType 0 — ConstantProduct
Identical to XLS-30.
Invariant: x * y = k
Swap formula:
assetOut = poolOut - (poolIn * poolOut) / (poolIn + assetIn * (1 - fee))
9.2 CurveType 1 — ConcentratedLiquidity
Tick-based concentrated liquidity. LPs specify a price range [tickLower, tickUpper].
Tick math:
price(tick) = 1.0001^tick
sqrtPrice(tick) = 1.0001^(tick/2)
Virtual reserves:
x_virtual = L / sqrtPrice
y_virtual = L * sqrtPrice
Swap within a single tick range:
token0 -> token1: sqrtPrice_next = (L * sqrtP) / (L + in * sqrtP)
out = L * (sqrtP - sqrtPrice_next)
token1 -> token0: sqrtPrice_next = sqrtP + in / L
out = L * (sqrtPrice_next - sqrtP) / (sqrtP * sqrtPrice_next)
When a swap crosses a tick boundary:
Find the next initialized tick via ReadView::succ() (forward) or ReadView::pred() (backward) using structured tick keys
Compute partial swap to the tick boundary
Read the tick SLE and update active liquidity by the crossed tick's liquidityNet
Continue in the next tick range
Fee tiers (fixed at pool creation):
Tier
Fee (bps)
Tick Spacing
Use Case
STABLE
1
1
Pegged pairs
LOW
5
10
Correlated assets
MEDIUM
30
60
Standard pairs
HIGH
100
200
Volatile pairs
Position coverage range. A position spanning N tickSpacings covers a price ratio of 1.0001^(N * tickSpacing). Concrete numbers (price ratio pUpper/pLower, i.e. how much the price can move within range before the position goes out-of-range and stops earning fees):
Tier
tickSpacing
1 spacing wide
10 spacings wide
100 spacings wide
minTick..maxTick (max possible)
STABLE
1
0.01%
0.10%
1.005%
~5.66e76×
LOW
10
0.10%
1.005%
10.5%
~5.66e76×
MEDIUM
60
0.60%
6.18%
80.96%
~5.66e76×
HIGH
200
2.02%
22.1%
484.05%
~5.66e76×
(The min..max range column is identical across tiers — it spans the global [minTick, maxTick] = [-887272, 887272] ticks. The tier only constrains which subset of ticks an LP may use for position boundaries.) These are exactly Uniswap v3's numbers — we inherit the tick math (price = 1.0001^tick) and the four-tier ladder. Narrow positions on the STABLE tier are appropriate for tightly pegged assets; passive LPs on the HIGH tier set 100-spacing positions that cover a roughly 5x price range.
Fee accumulation:
feeGrowthInside = feeGrowthGlobal - feeGrowthBelow(tickLower) - feeGrowthAbove(tickUpper)
feesOwed = liquidity * (feeGrowthInside - feeGrowthInsideLast)
Single-range fallback for swap math: swapIn / swapOut accept an optional CurveContext { view, ammID }. When both are present the curve walks initialised tick SLEs across the swap (capped at maxTickCrossings = 1000 crossings per swap). When the context is absent — e.g. an offer-quality probe by the payment engine that does not have a ReadView threaded through — the curve falls back to single-range math using only sfActiveLiquidity and sfCurrentTick, with no tick crossings. The result is correct when the swap stays within the active tick band and a conservative under-estimate when it would have crossed boundaries. This is the right behaviour for upper-bound quality estimates but must not be used to settle a swap that consumes liquidity; the apply path always supplies the full context.
Partial fill on tick cap: when a swap would cross more than maxTickCrossings initialised ticks, the curve stops at the cap and returns the output realised over the first maxTickCrossings boundaries. This is a silent partial fill: the curve does not surface a distinct error code, and the caller (BookStep / payment engine) infers the cap was hit by comparing the requested input against the realised output. Callers that need a hard "all or nothing" guarantee should set a delivered-amount minimum (e.g. Sendmax + non-partial Payment) — the payment engine will then fail the strand if the realised amount falls short. With tickSpacing=1 (FtStable) the cap spans a ~10% price range, with tickSpacing=60 (FtMedium) ~4×; legitimate single-tx swaps rarely approach this.
9.3 CurveType 2 — StableSwap
Curve Finance invariant optimized for assets that trade near 1:1.
Invariant (2 assets):
A*4*(x + y) + D = A*4*D + D^3 / (4*x*y)
Where A = amplification coefficient, D = total deposit value at balance.
Computing D (Newton's method):
D_n+1 = (A*n*S + n*D_p) * D_n / ((A*n - 1)*D_n + (n+1)*D_p)
where S = sum of reserves, D_p = D^(n+1) / (n^n * product of reserves), n = 2
Computing swap output (Newton's method):
y_n+1 = (y^2 + c) / (2*y + b)
where c = D^3 / (4*A*x'), b = x' + D/(4*A) - D
Amplification behavior:
A = 1: degenerates to constant product
A = 100: ~100x capital efficiency near peg
A = 5000: nearly flat curve, for tightly pegged assets
9.4 CurveType 3 — Binned
Per-bin constant-sum liquidity over a geometric price grid. Each populated bin i trades on its own line x_i + p_i · y_i = k_i with p_i = (1 + binStep/10000)^i. Inside a bin the curve is exactly constant-sum (zero slippage within the bin); across bins, swaps "walk" from the active bin to adjacent populated bins. This is the Trader Joe Liquidity Book / Meteora DLMM construction.
Why bins instead of ticks:
CL stores a single virtual reserve L and a sqrt-price; bins store explicit per-bin reserves and a single per-bin invariant. Two consequences for the AMM model:
Zero slippage within a bin. All trades that don't deplete a bin trade at exactly p_i. A market maker who wants to quote ±0.10% around a peg sets binStep = 10 (10 bp) and seeds bins -10..+10; every trade up to bin-depletion clears at one of 21 fixed prices. CL approximates this with a narrow tick range but still has within-range slippage because it preserves a constant-product invariant.
No tick-range coupling. A CL LP's position spans [tickLower, tickUpper); fees on a tick range can only be claimed by positions covering that range. A binned LP holds shares of exactly one bin; their fee accrual is per-bin (sfFeeGrowthBin{0,1} on the bin SLE) and independent of every other LP's choices. This makes JIT MEV strictly less profitable than CL — a JIT bot adding liquidity to a bin right before a large trade dilutes pro-rata against existing LPs in the same bin, where in CL a JIT bot can target a tight tick range nobody else covers.
Swap walk:
A swap consuming assetIn against assetOut starts at sfActiveBinID and consumes bins in price order. Direction is determined by inIsAsset0 = assetIn < assetOut (lex ordering):
inIsAsset0: walk toward smaller binID (price favours assetIn going down).
otherwise: walk toward larger binID.
For each visited bin i:
maxIn = reserveOut(i) / p_i      (consume all of this bin's outbound reserve)
take  = min(remainingIn, maxIn)
out_step  = take × p_i           (or take / p_i in the opposite direction)
remainingIn  -= take
totalOut     += out_step
reserveIn(i)  += take
reserveOut(i) -= out_step
When remainingIn > 0 after fully draining bin i, advance to the next populated bin via the view.succ() / view.pred() walk on keylet::ammBin(ammID, …) (§3.7.1) — NOT a linear ±1 scan. Sparse pools (e.g. one bin at bin 0 and one at bin 5000) walk past the gap in O(log n) SHAMap operations, not O(gap) reads. There is no analogue of CL's maxTickCrossings cap; bin SLEs are concrete (no virtual reserves) and the SHAMap walk costs are uniform per crossing.
Fee accrual:
feeGrowthBin{0,1} accumulate per-share fees on every swap step that touches the bin:
feePerShare = stepFee / outstandingShares(bin)
sfFeeGrowthBinX += feePerShare
where outstandingShares is read from the bin's MPT issuance (sfOutstandingAmount), and stepFee is the surplus consumed by the fee scale 1/(1 - feeRate) applied to the bin's marginal cost. Fees credit to Bin0 when the inbound asset is asset0, Bin1 when it's asset1 — symmetric with CL's feeGrowthGlobal{0,1}.
LP fee collection is per-bin via AMMCollectFees(BinID): owed = mptBalance × (feeGrowthBinNow − feeGrowthInsideLast). The bin's holding SLE (§3.8) carries the Last snapshot. Partial withdraw auto-collects against the LP's pre-burn MPT balance before burning shares, so reducing a stake never silently forfeits accrued fees.
Curated binStep values:
binStep ∈ {1, 5, 10, 25, 100} basis points. These are the values Trader Joe and Meteora exposed across thousands of live pools; they cover the working range from tightly-pegged (1 bp = 0.01% per bin) to volatile (100 bp = 1% per bin). Allowing arbitrary binStep would let pools pick adversarial values (e.g. binStep = 7) that fragment LPs across incompatible pools for the same pair; the curated set keeps pool fragmentation minimal.
maxBinID = 221818 is the largest bin index for which (1 + 1/10000)^binID fits within Number's exponent range — equivalent to ~1.0001^221818 ≈ 4.5 × 10^9 price ratio at binStep = 1. minBinID = -221818 by symmetry.
9.5 Computational Cost Per Swap
Each curve type has different computational overhead. The bounds below are the protocol-enforced caps.
Curve
Per-swap work
Hard cap
DeFi analogue
ConstantProduct (0)
Fixed-cost closed-form math (multiply / divide).
—
Uniswap v2
ConcentratedLiquidity (1)
One SHAMap traversal + one SLE read per tick crossed. Most swaps cross only a small number of initialised ticks.
maxTickCrossings = 1000 per swap; silent partial fill on cap hit
Uniswap v3
StableSwap (2)
Two Newton iterations per swap (computeD and computeY). Converges quickly for well-conditioned pools.
256 iterations per Newton call
Curve v1
Binned (3)
One view.peek per bin touched + closed-form constant-sum math; bin-to-bin advance via view.succ() / view.pred() on ammBin keylets (no linear scan).
No hard cap on bin crossings — the SHAMap walk is uniform-cost per crossing and pools are bounded by sfBinCount (created bins are reserve-charged)
Trader Joe LB / Meteora DLMM
Why these curves and not others: ConstantProduct, ConcentratedLiquidity, StableSwap and Binned together cover the large majority of AMM volume across existing DeFi ecosystems. They are complementary: ConstantProduct for volatile pairs, ConcentratedLiquidity for capital-efficient market making over a continuous range, StableSwap for tightly correlated assets via amplification, and Binned for zero-slippage-within-band market making with cleanly per-band fee accounting (the cleanest model for LP MEV resistance against tick-band JIT bots).
10. Payment Engine Integration
10.1 Multi-Curve Routing
Because a token pair can have one pool per protocol-compiled curve type, BookStep collects every live pool for the pair and defers selection to offer-generation time. For each candidate it asks the curve to generate an offer and picks the candidate whose offer has the best realized quality out/in over the offer's actual amounts — not the marginal spot quality balances.out/balances.in. Selection by marginal spot price is rejected because it ignores fillable depth and bakes the trading fee into the comparison metric: a shallow concentrated-liquidity pool can have the tightest marginal price while delivering an order of magnitude less for the step's actual size than a deep StableSwap pool at the same price.
// Protocol-compiled curves: at most one pool per (pair, curveType).
// Empty-pool detection is curve-aware: CP/SS use sfLPTokenBalance
// (canonical), CL uses sfActiveLiquidity (no LP tokens are minted for CL,
// so its LPTokenBalance is always 0). Pre-amendment, the dispatch
// short-circuits non-CP curve probes entirely — no SHAMap descent for
// pool types that cannot exist yet.
candidates = []
for curveType in protocolCurveTypes:
if curveType != CtConstantProduct and not rules.enabled(featureAMMCurves):
continue                                   // AMM-1 pre-amendment gate
amm = read(keylet::amm(assetIn, assetOut, curveType))
if amm is null: continue
empty = (curveType == CL)
? amm.sfActiveLiquidity == 0
: amm.sfLPTokenBalance == 0
if not empty: candidates.add(amm)
// At each call to getAMMOffer, ask every candidate for an offer and keep
// the one with the highest realized quality (out/in over the offer
// amounts). CL candidates additionally cap their advertised output at
// the within-current-tick-range maximum (audit #19, see §10.2) so the
// offer's quality reflects only the marginal range, not a blend across
// crossings.
bestOffer = null
for amm in candidates:
offer = amm.generateOffer(currentBalances(amm), clobQuality)
if offer is null: continue
if bestOffer is null or quality(offer.amounts) > quality(bestOffer.amounts):
bestOffer = offer
return bestOffer
Selection is re-evaluated on every offer iteration; as a pool's balances drift under consumption, a different candidate may become best on the next call. This is correct because each candidate fetches fresh balances from the current view.
Fee semantics. out/in over the offer amounts is post-fee: each curve's swapIn/swapOut deducts the trading fee on the input side, so the offer's amount.out reflects what the taker actually receives. The diagnostic spotPrice() exposed on amm_info retains the XLS-30 post-fee convention (balances.out/balances.in / (1 - fee)) but is not used by the payment engine for routing.
10.2 Per-Curve Offer Generation
ConstantProduct: Unchanged from XLS-30.
ConcentratedLiquidity (audit  0011 XLS-11d: Retiring Amendments #19, cap-aware sizing): maxOffer for CL caps the advertised output at the within-current-tick-range maximum, computed as outputAtTickBoundary(L, sqrtP_current, sqrtP_target, zeroForOne) where sqrtP_target is the next initialised tick boundary in the swap direction. Each AMMOffer therefore carries the marginal quality of one tick range — not a blended average across multiple crossings. When a payment requires more than one range, BookStep iterates: consume the within-range offer, applySwap crosses the tick, the next getOffer call returns the next range's offer, and BookStep repeats. The per-strand AMM iteration cap (AMMContext::kMaxIterations = 30) bounds the cost of pathological multi-range traversals. Strict-less boundary comparisons in the swap-math loops (< rather than <=) ensure exact-fill consumption commits the cross so subsequent offer queries see post-cross state.
StableSwap: Offer at StableSwap spot price. Flatter curve absorbs larger amounts.
tecAMM_TICK_CAP_HIT (defensive). applySwap returns this code when a single curve call exhausts the maxTickCrossings = 1000 budget. Under the per-range iteration model above this is unreachable through normal Payment routing — each applySwap call processes at most one tick crossing. The TER is retained as the contract for direct curve callers and as a safety net for any future code path that bypasses the per-range model.
10.3 Lifecycle Interactions
AMMBid applies to all curve types unchanged. The auction slot is a property of the AMM object itself; its discounted-fee semantics are independent of the curve shape, and CurveType 1 / CurveType 2 pools participate on the same terms as CurveType 0.
AMMDelete on CurveType 0 is unchanged from XLS-30 (preclaim requires LPTokenBalance == 0). For CurveType 1, the AMM SLE carries an sfPositionCount counter that AMMDeposit increments on every new position mint and AMMWithdraw decrements on every full-position close. AMMDelete's preclaim rejects the tx with tecHAS_OBLIGATIONS while sfPositionCount > 0. Because CL pools start with LPTokenBalance == 0 (no LP tokens are minted at create) and gain liquidity only through positions, the empty-pool case (no positions ever minted, or all positions fully withdrawn) deletes cleanly: trustlines were either never created or were drained back to zero by the last withdraw. For CurveType 2, delete is unchanged from CurveType 0 — StableSwap pools own no auxiliary directory entries beyond the LPTokenBalance.
10.4 LP Token Identity
Each pool type produces unique LP tokens. The LP token currency code hashes CurveType into the currency when non-zero:
CurveType == 0: ammLPTCurrency(cur1, cur2)           // backward compatible
CurveType >  0: ammLPTCurrency(cur1, cur2, curveType) // distinct LP token
This prevents LP tokens from different curve types being confused or mixed.
11. Amendment Activation
featureAMMCurves
Supported::yes, VoteBehavior::DefaultNo
Activates: CurveType 1 (ConcentratedLiquidity)
CurveType 2 (StableSwap)
New ledger entries: ltAMM_POSITION, ltAMM_TICK, ltAMM_TICK_BITMAP
New transaction: AMMCollectFees (ttAMM_COLLECT_FEES)
Extends: AMMCreate, AMMDeposit, AMMWithdraw, AMMVote
Requires: featureAMM, fixAMMv1_1
featureAMMBinnedCurve
Supported::yes, VoteBehavior::DefaultNo
Activates: CurveType 3 (Binned)
New ledger entries: ltAMM_BIN, ltAMM_BIN_HOLDING
New transactions: AMMBinCreate, AMMBinDestroy
Extends: AMMCreate, AMMDeposit, AMMWithdraw, AMMCollectFees, AMMClawback
Requires: featureAMMCurves, featureMPTokensV2
The two amendments are intentionally separable. featureAMMCurves ships CL + StableSwap; featureAMMBinnedCurve ships Binned. A validator may enable one without the other. This isolates the per-bin MPT machinery (which depends on featureMPTokensV2) from the tick / amplification machinery and lets the binned curve be reverted independently if a defect is discovered post-launch without disabling CL + StableSwap.
12. Migration
Existing XLS-30 pools require NO migration:
sfCurveType defaults to 0 when not present
All existing transactions are byte-identical to pre-amendment behavior
The amendment only unlocks creation of pools with sfCurveType > 0
Rationale
Why pluggable curves? Different asset classes have fundamentally different price dynamics. A single curve forces all pairs into the same model, leaving capital efficiency on the table.
Why one pool per (pair, curve type)? keylet::amm(Asset, Asset2, CurveType) includes the curve type in the hash for non-zero curve types, so a constant product pool (CurveType 0) and a concentrated liquidity pool (CurveType 1) for the same token pair occupy distinct keylets and coexist. AMMCreate rejects duplicates at the same (Asset, Asset2, CurveType) triple with tecDUPLICATE, so each pair has at most one pool per curve type. This preserves existing XLS-30 pools (which keep their original CurveType 0 keylet) while letting new curve types be deployed alongside them. BookStep iterates the protocol-compiled curve types when building an offer for the pair and selects the pool whose generated offer has the best realized post-fee quality (see §10.1).
Why protocol-compiled curves (0-2)? Protocol-compiled curves are deterministic by construction, have zero runtime overhead, and can be audited before amendment activation.
Why include Binned (CurveType 3) over Weighted? Binned pools provide what Weighted pools don't: zero within-band slippage for tightly-pegged or actively market-made pairs, with cleanly per-bin fee accounting that makes JIT MEV strictly less profitable than CL's tick ranges. Trader Joe LB and Meteora DLMM together capture a meaningfully larger share of stable / market-made volume than Balancer-weighted pools, and the binned model composes with the existing CL/StableSwap pools by occupying a distinct keylet per pair. See Open Questions Q3 for the case for Weighted.
Why immutable curve type? Allowing curve changes on a live pool would require migrating all CL positions, recalculating LP token values, and handling edge cases where the new curve produces different prices. Immutability is simpler and safer.
Open Questions
Q1: Should CL positions be NFTs or full ledger objects?
Decision: Full ledger objects (ltAMM_POSITION), no NFToken link.
The position data (tick range, liquidity, fee accumulators) lives on the ledger object — an NFT would be an empty receipt pointing to it. Two objects for one thing, adding coupling to NFToken infrastructure for no data benefit.
Uniswap v3 used ERC-721 NFTs for positions. Uniswap v4 dropped them. The data validates this:
<1% of v3 LP position NFTs were traded on secondary markets
~90-95% of positions were minted and burned by the same address
Transfers that did occur were mostly to automated vault protocols (Arrakis, Gamma), not marketplace sales
v4 moved to internal accounting (ERC-6909 fungible tokens) citing gas overhead and no demonstrated demand for NFT tradeability
On XRPL, the same dynamics apply. CL positions are financial instruments, not collectibles. If position transfer is needed in the future, a dedicated AMMPositionTransfer transaction is simpler than inheriting NFToken transfer semantics.
Q2: Should we skip protocol-compiled curves and go straight to SmartAMM?
Decision: Two-spec phased approach — protocol-compiled curves first, then Smart AMM.
SmartAMM (CurveType 4) gives full curve freedom via WASM — any invariant function can be deployed without a protocol change. Smart AMM pools can even delegate to core curves via host functions (host_cp_*, host_cl_*, host_ss_*), so technically all curve behavior could be implemented as Smart AMM pools. This raises the question: do we need protocol-compiled curves (1-3) at all?
Why protocol-compiled curves first:
Deterministic by construction — no WASM sandbox risks
Zero runtime overhead (native C++ vs. WASM interpretation)
Uniswap v3/v4 data shows concentrated liquidity alone captures 60% of volume — protocol-compiled CL is the highest-ROI feature
SmartAMM depends on the WASM runtime from XLS-100 (Smart Escrows) which may not be ready
Why Smart AMM second:
Smart AMM is a fully programmable pool system — lifecycle hooks, dynamic fees, custom invariants, core curve composition — all in one unified model
Covers 100% of Uniswap v4's hook surface and goes beyond it with core curve composition
Requires WASM module caching infrastructure — the current WasmiEngine recompiles on every invocation, not viable for per-swap execution
Unlimited pools per pair enables permissionless innovation and competition (rate-limited by reserves + per-tx WASM budget)
Infrastructure dependency: Smart AMM requires WASM module caching infrastructure. The current WasmiEngine recompiles on every invocation — viable for Smart Escrows (one-shot) but not for per-swap execution. To be addressed in the Smart AMM specification.
Status: Deferred to a companion Smart AMM specification: https://gist.github.com/dangell7/9927b11708e05ce0bce51e5f18c1fd7c
Q3: Should Weighted pools be included?
Balancer-style weighted geometric mean pools (x^w * y^(1-w) = k) enable asymmetric pools (80/20, 90/10) that reduce impermanent loss for directional exposure.
Arguments for deferring (current decision):
Keylet architecture mismatch: The current scheme keylet::amm(Asset, Asset2, CurveType) only allows one pool per (pair, curveType). Weighted pools are only useful if multiple weight configurations (80/20 AND 90/10 for the same pair) can coexist, which requires incorporating curve params into the keylet hash — overengineered for a low-demand primitive.
Balancer weighted pools capture only ~3-5% of DeFi AMM volume vs ~60% for concentrated liquidity and ~10-15% for StableSwap.
The power() computation with fractional exponents is ~30-40x more expensive than constant product per swap.
ConstantProduct + CL + StableSwap + Binned cover the largest verified slices of DeFi demand.
Arguments for including:
Simple implementation — the curve math is well-understood and already coded
Fills the gap for directional exposure pools (LPs wanting asymmetric risk)
Liquidity bootstrapping pools for new token launches
Status: Deferred. Weighted is not assigned a CurveType ID in this spec; if a future amendment adds it, it would take the next free ID (CurveType 4+). Existing pools are unaffected.
Backwards Compatibility
No backwards incompatibilities. The amendment adds new optional fields and curve types. Existing pools and transactions are unaffected:
Pools without sfCurveType default to ConstantProduct (0) — no curve-specific fields are present or needed
All existing API responses are unchanged
No migration of existing pools required
Security Considerations
Invariant enforcement: After every swap, the curve's invariant is re-verified. If pool value decreases (adjusted for fees), the transaction fails.
Tick spam DoS: An attacker could create many small positions at different ticks, increasing SHAMap density. Mitigation: tick creation incurs the standard owner reserve, and each position incurs one owner reserve. Structured tick keys keep traversal cheap regardless of tick density.
Flash loan resistance: XRPL transactions are atomic without composable intra-transaction calls. Flash loan attacks are structurally impossible.
Beta
Was this translation helpful?
Give feedback.
4
You must be logged in to vote
❤️
5
All reactions
❤️
5
Replies:
7 comments
&middot;
9 replies
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
mvadari
May 26, 2026
Maintainer
-
From a spec perspective, I would leave out the Smart AMM content other than the abstract/FAQ. It makes it confusing to understand what is being proposed for this amendment vs what will be under the separate Smart AMM amendment, especially in the details.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
All reactions
5 replies
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
edited
Uh oh!
There was an error while loading. Please reload this page.
{{editor}}'s edit
{{actor}} deleted this content
.
{{editor}}'s edit
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
shortthefomo
May 26, 2026
-
The risk in doing that is some things could be difficult todo, eg. say the need for more than 2 assets be allowed in a pool. Would a later bolt on with Smart AMM's then still be able to cater to that down the road if this went live as is?
Im neither against or for just asking questions.
Beta
Was this translation helpful?
Give feedback.
👍
1
All reactions
👍
1
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
mvadari
May 26, 2026
Maintainer
-
It's already being proposed as a separate amendment here, not combining it into one amendment. So it should be a separate spec.
Beta
Was this translation helpful?
Give feedback.
👍
2
All reactions
👍
2
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
edited
Uh oh!
There was an error while loading. Please reload this page.
{{editor}}'s edit
{{actor}} deleted this content
.
{{editor}}'s edit
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
dangell7
May 27, 2026
Maintainer
Author
-
It's left in because an early iteration was to just skip and move to Smart AMM directly. I think its fine and it helps gauge how much interest in Smart AMM there is. Thanks for the feedback though. There are also benefits to CL directly in adding more than 2 assets in an amm or multiple amms per pair so I really think those things should be part of the whole discussion.
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
mvadari
May 27, 2026
Maintainer
-
Discussion yes, spec no - hence my suggestion of keeping it in the abstract and FAQ but leaving it out of the spec details.
Beta
Was this translation helpful?
Give feedback.
❤️
1
All reactions
❤️
1
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
dangell7
May 27, 2026
Maintainer
Author
-
Ah yes I see now, sorry, removing.
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
shortthefomo
May 26, 2026
-
Q2: Should we skip protocol-compiled curves and go straight to SmartAMM?
I think is a good question specifically around timing. Would that slow this proposal down, would the smarts be ready by the time this is? Is going to market sooner with this even a worry? There are a bunch of questions there that I think determined what the network would choose at the end of the day. Just making it smart does sound like it comes with many benefits.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
👍
1
All reactions
👍
1
2 replies
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
shortthefomo
May 26, 2026
-
The other question is then if we want the smart side of that equation, what about pools with more than just 2 assets, are they not valuable as well would we then later be looking to add those down the road, if so why not here now as well?
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
dangell7
May 27, 2026
Maintainer
Author
-
Exactly the main driver of the Smart AMM "pause" is that its not really that valuable without multiple pools or pools with more than 2 assets which became a bigger change. Also, most "SmartAMMs" on uniswap v4 are just CL with adjustment to fees or an oracle.
v4 also only accounts for 40% of the volume but I'm happy to discuss SmartAMMs more and theres a branch and spec already just not released. I'll decide to share that more after a few more discussions with Market Makers.
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
tequdev
May 26, 2026
-
Regarding bestBySpotPrice(), if PoolFee for ID=0 is 0, wouldn't the pool with ID=0 always end up being selected as the best SpotPrice? We should probably make sure it doesn't follow that kind of logic.
I don't know what the most efficient logic for selecting the appropriate pool would be, though.
Also, it would be better to add some notes about AMMBid and AMMDelete.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
👍
1
All reactions
👍
1
1 reply
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
edited
Uh oh!
There was an error while loading. Please reload this page.
{{editor}}'s edit
{{actor}} deleted this content
.
{{editor}}'s edit
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
dangell7
May 27, 2026
Maintainer
Author
-
Good points all around,. That psuedo code is just an example and isn't part of the implementation. The implementation is here: https://github.com/Transia-RnD/rippled/blob/ff3bbd7d790d12760b8d91a12f83eea9bf720315/src/libxrpl/tx/paths/BookStep.cpp
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
argus-forge
May 26, 2026
-
+1 on protocol curves first and keeping Smart AMM to the abstract/FAQ.
On @tequdev's bestBySpotPrice point, the 0-fee case is really just the obvious version of a bigger problem. Picking by spot price only looks at the marginal price, which tells you nothing about how much the pool can actually fill. And that's the whole reason you're adding curves in the first place: a CL pool can have the tightest price in the set with almost nothing behind it at the current tick (10.2 even says cross-tick offers degrade fast), while a stableswap near peg has a slightly worse marginal price but eats size all day. So bestBySpotPrice ends up rewarding the thinnest pool, and the 0-fee CP pool is just one way that bites you.
Related: 10.1 doesn't say whether spotPrice() is pre- or post-fee. If it's post-fee the 0-fee pool always wins like @tequdev said. If it's pre-fee then fee isn't in the selection at all, which is also wrong. @dangell7 which is it?
I think the selector wants to size the offer to the actual step amount and compare on what you'd really get out after slippage and fee, the same way the existing AMM already generates its offer against the book, rather than comparing marginal prices. Do that and depth and fee both just fall out, no special-case guard for the 0-fee pool needed.
And +1 on the AMMBid/AMMDelete note too. Delete's the awkward one for CL, since the pool can still have positions and ticks hanging off it that need to be unwound first.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
All reactions
1 reply
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
dangell7
May 27, 2026
Maintainer
Author
-
Great points, thank you for your comments. I will address them in an update to the spec but first I wanted to speak to some others about it. Really appreciate you taking the time to comment.
Beta
Was this translation helpful?
Give feedback.
All reactions
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
KhaledElawadi
May 27, 2026
-
Liking this new proposal as there will be a choice of tailored Smart AMM algorithms and because it creates multiple options of the same token pairings.
My first suggestion has to be to make the new Smart AMMs Permissioned Domain enabled so that Central Banks and Financial Institutions can issue and distribute CBDCs/Stablecoins within in a regulatory compliant environment.
The second suggestion is to create a Smart AMM protocol which sets the fees collected from all the transactions aside by depositing them into a separate pool (vault), so that the corresponding AMM LP tokens can be used to withdraw from the AMM pool or the fee vault/pool or both.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
All reactions
0 replies
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
Hugegreencandle
May 27, 2026
-
@argus-forge and @tequdev are raising the right concern, but for anyone following along — the rippled implementation on the dangell7/amm-curves branch already does what they're asking for. The gap
appears to be between the spec text in this discussion and the actual implementation. Worth fixing the spec to match.
Concrete references in Transia-RnD/rippled@dangell7/amm-curves (commit ff3bbd7):
src/libxrpl/tx/paths/BookStep.cpp:81-86 (candidate construction):
// AMM liquidity candidates — one per protocol curve type that has a
// live pool for this pair. At offer-generation time we ask each
// candidate for an offer (sized to the request/CLOB threshold) and
// pick the best by realized quality. Picking by marginal spot price
// at construction time is wrong: it ignores depth and bakes fee
// into the comparison metric (see amm-curves-spec.md §10.1).
src/libxrpl/tx/paths/BookStep.cpp:113-117 (pool enumeration):
// Collect every live AMM pool for this pair across protocol curve
// types. Selection between them is deferred to getAMMOffer so we
// can compare realized offer quality at the actual request size
// rather than guessing from marginal spot price.
for (auto const ct : protocolCurveTypes)
src/libxrpl/tx/paths/BookStep.cpp:937-965 (getAMMOffer):
// Pick the candidate by realized offer quality (amount.out / amount.in),
// not marginal spot quality (balances.out / balances.in). Spot
// quality ignores depth and bakes fee into the metric; realized
// quality of the actual offer amounts captures both.
// AMMOffer holds a reference to its source AMMLiquidity, so it is
// not assignable; use reset()+emplace() to swap in a better offer.
std::optional<AMMOffer<TIn, TOut>> best;
std::optional bestQ;
for (auto const& liq : ammLiquidities_)
{
auto offer = liq->getOffer(view, clobQuality);
if (!offer)
continue;
Quality const realized{offer->amount()};
if (!bestQ || realized > *bestQ)
{
best.reset();
best.emplace(std::move(*offer));
bestQ = realized;
}
}
return best;
So the implementation:
Enumerates every live pool across all protocol curve types for the pair
Asks each one for a fully-sized offer (depth-aware, fee-aware)
Picks by realized post-fee output quality, not marginal price
This also dissolves @tequdev's zero-fee-pool guard concern as a separate item: a zero-fee Curve 0 pool with low depth produces poor realized quality at the requested size and loses; a zero-fee
pool with high depth produces best realized quality and wins, exactly as it should. The simulation captures the fee/depth interaction without needing a separate guard.
Two remaining action items I'd flag:
The spec text in this discussion needs language matching the implementation. Anywhere the proposal currently reads as "select by spot price" or implies marginal-price comparison, it should
explicitly say "select by realized output quality across all eligible pools, computed by simulating the swap of the requested amount through each pool's curve math with fees applied." Otherwise
future implementers will get this wrong even though dangell7/amm-curves got it right.
amm-curves-spec.md §10.1 is referenced in code comments at BookStep.cpp:86 but doesn't exist in the repo. Either commit that doc alongside the spec, or fold its content into the XLS text and
drop the reference.
One additional implementation concern worth pinning in the spec: for concentrated-liquidity pools, the simulated swap walks ticks within the swap amount. For very large swaps across many ticks
this is consensus-time CPU. The spec should explicitly say either (a) the implementation may bound tick-walk depth and fall back to a depth-limited approximation past that bound, or (b) tick-walk
is unbounded and pools with N ticks pay O(N) per swap. Right now the implementation appears unbounded — worth either confirming the consensus-time budget can absorb it, or pinning a bound.
Strong proposal overall — the implementation got the hard part right. Just need the spec text to catch up.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
All reactions
0 replies
Comment options
Uh oh!
There was an error while loading. Please reload this page.
{{title}}
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Quote reply
edited
Uh oh!
There was an error while loading. Please reload this page.
{{editor}}'s edit
{{actor}} deleted this content
.
{{editor}}'s edit
Something went wrong.
Uh oh!
There was an error while loading. Please reload this page.
Bronek
May 28, 2026
-
For sfCurveType == 4 , hash of smart AMM computation is included in object keylet meaning there can be many different smart AMM per pair, which is nice. For sfCurveType == 0 there are no additional parameters, i.e. existing "old style" AMM, which is also good.
However for curve types 1 or 2, the parameters (either of (sfFeeTier, sfTickSpacing, sfCurrentTick, sfActiveLiquidity, sfSqrtPriceX96, sfFeeGrowthGlobal0, sfFeeGrowthGlobal1) or sfAmplification) are not included in object keylet, meaning any AMM pair can only have at most one curve of these two types. I think investors might not like this limitation. Of course they can instead create use a smart AMM instead, so this is not a huge limitation, but I think it would be better to have the option to have multiple curves of type 1 and 2 per pair.
Beta
Was this translation helpful?
Give feedback.
1
You must be logged in to vote
All reactions
0 replies
-->
Sign up for free
to join this conversation on GitHub.
Already have an account?
Sign in to comment
Category
🙌
XLS Proposals
Labels
None yet
8 participants
Heading
Bold
Italic
Quote
Code
Link
Numbered list
Unordered list
Task list
Attach files
Mention
Reference
Menu
Heading
Bold
Italic
Quote
Code
Link
Numbered list
Unordered list
Task list
Attach files
Mention
Reference
Select a reply
Loading
Uh oh!
There was an error while loading. Please reload this page.
Create a new saved reply
👍
1
reacted with thumbs up emoji
👎
1
reacted with thumbs down emoji
😄
1
reacted with laugh emoji
🎉
1
reacted with hooray emoji
😕
1
reacted with confused emoji
❤️
1
reacted with heart emoji
🚀
1
reacted with rocket emoji
👀
1
reacted with eyes emoji
You can’t perform that action at this time.
