# 04 — PRD outline for n-payment v0.24 (XRPL AMM v2 × XRPFi)

This file specifies the 6 engineering PRDs that ship in `n-payment@0.24`. Each PRD lands as a real document in `/Users/phamdat/payment/n-payment/docs/` on Day 1 of the sprint (Mon Jun 28). The outline below mirrors the conventions established by v0.21 (MGUSD/Stellar), v0.22 (RLUSD × Wormhole NTT), and v0.23 (iUSD × Initia × LayerZero) — see [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/), [`../2026-06-06-rlusd-wormhole-ntt-integration/`](../2026-06-06-rlusd-wormhole-ntt-integration/), and [`../2026-06-07-iusd-initia-integration/`](../2026-06-07-iusd-initia-integration/).

---

## PRD-0 — Master orchestrator (`PRD-v024-master-amm-v2-xrpfi.md`)

**Purpose.** The single document a partner / grant committee / new contributor reads first. Five sections:

1. **Problem.** XRPL AMM v1 is constant-product only; capital efficiency for stable-stable + correlated pairs is microscopic vs Uniswap v3 / Curve. AMM v2 (XLS-547) ships 4 curves, but no agentic-payment SDK speaks v2 — meaning every agent on XRPL today routes via marginal-price `ripple_path_find` and pays the spread.
2. **Objective.** Ship the only agentic-payment SDK on npm with **AMM v2 curve-aware routing + CL position primitives + self-funding agent CL-LP loop**, before mainnet activation, so that on Day 1 of `featureAMMCurves` activation the developer ecosystem already has a working SDK.
3. **Segments.** (a) **Lighthouse buyer** = bd-team operator (Pham's own BD AI). (b) **Tier 1** = existing n-payment paid users running RLUSD on XRPL via v0.22. (c) **Tier 2** = Kinetic advisory subscribers wanting execution. (d) **Tier 3** = institutional desks wanting on-chain RLUSD/USDC market-making automation.
4. **Value proposition.** "Pay in RLUSD on XRPL, swap any USDC into RLUSD via the StableSwap pool with sub-bp slippage, deploy idle treasury into a CL position with auto-rebalancing, collect AMM fees back into your wallet — in 4 lines of config."
5. **Sub-PRD index** + release plan + glossary + cross-references to v0.22 + v0.23 + v0.21 master PRDs.

**Effort:** doc only. ~2h.

---

## PRD-A — AMM v2 asset registry + type system (`PRD-amm-v2-asset-registry.md`)

**Purpose.** Establish the type system the rest of v0.24 builds on. Add `CurveType`, `FeeTier`, `BinStep` enums; add `AMMv2Pool`, `AMMv2Position`, `BinnedPool` types; add amendment-feature gates; add a curated `XRPL_AMM_V2_ASSETS` map for known stable pairs.

**Files affected:**
- New: `src/xrpl/amm-v2-types.ts` (~120 LOC) — type definitions
- Modified: `src/types.ts` (+30 LOC) — re-export AMM v2 types into top-level public API
- Modified: `src/chains.ts` (+20 LOC) — add `ammV2Enabled: boolean` to xrpl-mainnet (read at runtime via `server_info`)
- New: `src/xrpl/amm-v2-registry.ts` (~80 LOC) — curated asset map (RLUSD/USDC StableSwap candidate, RLUSD/EURC StableSwap candidate, XRP/RLUSD CL candidate)

**Key types:**

```ts
export type CurveType = 0 | 1 | 2 | 3; // 4 = Smart AMM (deferred)

export const FEE_TIERS = {
  STABLE: { id: 0, feeBps: 1, tickSpacing: 1 },
  LOW: { id: 1, feeBps: 5, tickSpacing: 10 },
  MEDIUM: { id: 2, feeBps: 30, tickSpacing: 60 },
  HIGH: { id: 3, feeBps: 100, tickSpacing: 200 },
} as const;

export const BIN_STEPS = [1, 5, 10, 25, 100] as const;

export interface AMMv2Pool {
  ammId: string;            // keylet hash
  asset: { currency: string; issuer?: string };
  asset2: { currency: string; issuer?: string };
  curveType: CurveType;
  feeTier?: keyof typeof FEE_TIERS;     // CL only
  amplification?: number;               // StableSwap only
  binStep?: number;                     // Binned only
  // ... shared
}

export interface AMMv2Position {
  positionId: string;       // NFTokenID (uint256 keylet hash, NOT XLS-20 NFT)
  ammId: string;
  tickLower: number;
  tickUpper: number;
  liquidity: bigint;
  feeGrowthInsideLast0: bigint;
  feeGrowthInsideLast1: bigint;
}
```

**Effort:** ~6h (Day 1).

---

## PRD-B — AMM v2 SwapClient with curve-aware routing (`PRD-amm-v2-swap-client.md`)

**Purpose.** Replace the existing `XrplSwapClient`'s hard-coded XRP→RLUSD path-finding with curve-aware routing. New class `XrplAmmV2SwapClient`:

- Enumerate every live pool for `(asset, asset2)` across `CurveType ∈ {0, 1, 2, 3}` (read each via `account_info` on the keylet)
- For each candidate, ask the rippled `ripple_path_find` for the best path **scoped to that curve** (use `source_currencies` + amount probing)
- Pick the offer with the highest realized post-fee output quality at the requested size
- Fall back to AMM v1 marginal-price routing when `featureAMMCurves` is not activated on the connected node

**Behavior matrix:**

| Pre-amendment (today) | Post-`featureAMMCurves` | Post-`featureAMMBinnedCurve` |
|---|---|---|
| AMM v1 path-find only (existing behavior) | Enumerate CT 0+1+2 candidates; pick best | Enumerate CT 0+1+2+3 candidates; pick best |

**Files affected:**
- New: `src/xrpl/amm-v2.ts` (~280 LOC) — `XrplAmmV2SwapClient` class + curve enumeration + realized-quality picker
- New: `src/xrpl/curves/index.ts` (~30 LOC) — curve-dispatch interface
- New: `src/xrpl/curves/{constant-product, concentrated-liquidity, stable-swap, binned}.ts` (4 × ~60 LOC) — local quote-simulation per curve (used as a tiebreaker / probe before submitting)
- Modified: `src/xrpl/swap.ts` (+40 LOC) — feature-detect at construction; delegate to `XrplAmmV2SwapClient` when amendment active
- New: `tests/xrpl-amm-v2-routing.test.ts` (~200 LOC) — curve-enumeration tests against XRPL devnet (`dangell7/amm-curves` branch)

**Effort:** ~12h (Days 2–3).

---

## PRD-C — CL position SDK (`PRD-cl-position-sdk.md`)

**Purpose.** Concentrated-liquidity is the new primitive. v0.24 ships a complete agent-friendly CL position API:

- `clPositions.deposit({ ammId, tickLower, tickUpper, amount0Max, amount1Max })` → wraps `AMMDeposit` with `tfTwoAsset` flag (or `tfSingleAsset` when `currentTick` is out of range)
- `clPositions.withdraw({ positionId, amount?: bigint })` → wraps `AMMWithdraw` with `NFTokenID` (full or partial via `PositionLiquidity`)
- `clPositions.collectFees({ positionId })` → wraps new `AMMCollectFees` tx
- `clPositions.list({ owner })` → reads `account_objects` filtered by `LedgerEntryType: 'AMMPosition'`
- `clPositions.info({ positionId })` → reads `amm_position` RPC

Tick-math helpers:

```ts
export function tickToPrice(tick: number): number;     // 1.0001^tick
export function priceToTick(price: number): number;    // log_1.0001(price)
export function sqrtPriceX96ToTick(sqrtPriceX96: bigint): number;
export function tickToSqrtPriceX96(tick: number): bigint;
export function tickRangeForPriceBand(centerPrice: number, widthBps: number, feeTier: keyof typeof FEE_TIERS): { tickLower: number; tickUpper: number };
```

**Files affected:**
- New: `src/xrpl/cl-positions.ts` (~220 LOC) — `XrplClPositionsClient` class
- New: `src/xrpl/tick-math.ts` (~140 LOC) — tick + sqrtPriceX96 helpers, BigInt fixed-point arithmetic
- New: `tests/xrpl-cl-position.test.ts` (~250 LOC) — deposit + withdraw + collectFees + tick-math test suites

**Effort:** ~14h (Days 3–4).

---

## PRD-D — CL-LP self-funding treasury (`PRD-cl-lp-self-funding-treasury.md`)

**Purpose.** The killer move. Extends `XrplTreasuryManager` (today only `mode: 'vault'` for XLS-65 auto-sweep) with a new `mode: 'cl-lp'` that:

1. **Auto-deposits idle RLUSD** into a target CL position at startup (default: RLUSD/USDC StableSwap pool with `STABLE` fee tier, peg-tight tick range `[-50, +50]` ticks ≈ ±0.5% price band)
2. **Listens for tick-exit** via DIA oracle price feed (poll every 30s; on tick-out trigger rebalance)
3. **Auto-rebalances** by withdrawing the position + redepositing in a new range centered on current price
4. **Auto-collects** `AMMCollectFees` on a debounced timer (30 minutes default; mirrors existing sweep debounce pattern)
5. **Reports** realized APR vs IL via DIA oracle prices on `treasury.getState()`

Plus a third mode `'hybrid'` that splits idle treasury between XLS-65 vault (lending-yield-style) and CL-LP (trading-fee-yield-style) per a configurable ratio (default 50/50).

**Configuration:**

```ts
xrpl: {
  treasury: {
    mode: 'cl-lp', // 'vault' | 'cl-lp' | 'hybrid'
    clLp: {
      targetPair: { asset: 'RLUSD', asset2: 'USDC' },
      curveType: 2, // StableSwap by default for stable-stable; 1 for CL on volatile pairs
      feeTier: 'STABLE',
      amplification: 200,           // StableSwap target A
      tickWidthBps: 50,             // ±0.5% — irrelevant for StableSwap, used for CL fallback
      rebalanceCooldownMs: 60_000,  // min time between rebalances
      collectFeesIntervalMs: 1_800_000, // 30 min
    },
  },
}
```

**Files affected:**
- New: `src/xrpl/cl-lp-treasury.ts` (~280 LOC) — `XrplClLpTreasuryManager` class
- Modified: `src/xrpl/treasury.ts` (+80 LOC) — `XrplTreasuryManager` accepts `mode: 'vault' | 'cl-lp' | 'hybrid'`; dispatches to subordinate manager
- New: `tests/xrpl-cl-lp-treasury.test.ts` (~300 LOC) — deposit + rebalance + collect-fees + hybrid-mode + IL-tracking tests

**Effort:** ~12h (Days 5–6).

---

## PRD-E — Demo + skills + Kinetic endpoint (`PRD-amm-v2-demo-and-kinetic-endpoint.md`)

**Purpose.** Make the value visible.

**Files affected (n-payment):**
- New: `examples/xrpfi-self-funding-agent.ts` (~150 LOC) — runs 1000 paid-MCP calls; idle treasury enters cl-lp mode; logs realized fee revenue + net cost over time
- New: `skills/pay-and-lp-xrpl-amm-v2.sh` (~80 LOC) — agent-skill invocation script following the agent-payment skill pattern
- Modified: `mcp/server.ts` (+50 LOC) — adds `xrpfi_cl_lp_status` tool returning current position + fee revenue
- New: `mcp/tools/xrpfi.ts` (~120 LOC) — MCP tools wrapping cl-lp + cl-position primitives

**Files affected (Kinetic / signal-backend):**
- New: `signal/backend/app/agent_xrpfi.py` (~250 LOC) — `/api/v2/agent/xrpfi-pools` endpoint at $0.01-0.05/call
  - Returns: best CL tick range for next 7 days (computed from on-chain volatility + DIA), StableSwap amplification recommendation, bin spacing recommendation
- Modified: `signal/backend/app/agent_main.py` (+40 LOC) — register new x402 route
- Modified: `signal/backend/app/x402_payment.py` (+30 LOC) — add new RouteConfig

**Effort:** ~10h (Day 7).

---

## PRD-F — Release + XRPL BD (`PRD-v024-release-and-xrpl-bd.md`)

**Purpose.** Ship the SDK + run the BD playbook. The full BD action list lives in [`06-30-60-90-plan-and-grants.md`](./06-30-60-90-plan-and-grants.md) — this PRD is the engineering portion.

**Deliverables:**
- `CHANGELOG.md` v0.24.0 entry — comprehensive release notes
- `README.md` rewrite — leads with AMM v2 + CL-LP claims; new "XRPFi" section
- `npm publish n-payment@0.24.0` — signed via npm 2FA
- 1-page release announcement (`RELEASE-v0.24.md`) — internal artifact for grant + partner DMs
- Public dashboard at `n-payment.app/xrpfi` showing live cl-lp position + fee revenue (Pham's own bd-team operator's position as the lighthouse demo)
- Substack post #6 (`research/cross-product/`) — *"We shipped the first AMM v2 SDK on XRPL. Here's how every paid agent now earns LP fees while it works."*
- BD outreach: XRPL Grants Wave 9 ($75K), Ripple Ventures ($150K), Flare Foundation ($50K), Doppler Finance partner DM, t54.ai partner DM (5 submissions on launch day)

**Effort:** ~9h (Days 8–9).

---

## Total v0.24 sprint accounting

| PRD | Effort | Day(s) |
|---|---|---|
| PRD-0 master | ~2h | Day 0 (today, partial) + Day 1 polish |
| PRD-A asset registry + types | ~6h | Day 1 |
| PRD-B SwapClient + curve-aware routing | ~12h | Days 2–3 |
| PRD-C CL position SDK + tick math | ~14h | Days 3–4 |
| PRD-D CL-LP self-funding treasury | ~12h | Days 5–6 |
| PRD-E demo + skills + Kinetic endpoint | ~10h | Day 7 |
| PRD-F release + BD outreach | ~9h | Days 8–9 |
| **Total engineering** | **~65h** | — |
| Docs + research + BD prep | ~12h | distributed |
| **Grand total** | **~77h over 9 days** | — |

That's **~8.5 hours / day average for 9 days**. Aligned with the v0.22 + v0.23 cadence.

---

## Sequencing dependencies

```
Day 0 (today, Sun Jun 8):       This research session ✓
                                ↓
Day 12 (Fri Jun 12):            v0.22 RLUSD-NTT ships (XRPL surface live)
                                ↓
Day 22 (Mon Jun 22):            v0.23 iUSD-Initia ships (self-funding pattern proven)
                                ↓
Day 28 (Mon Jun 28):            v0.24 sprint Day 1 — PRD-A asset registry
                                ↓
Day 36 (Tue Jul 6):             v0.24 ships → grants + partner DMs go out
                                ↓
Day 60 (Aug 5 expected):        Kinetic xrpfi-pools endpoint at scale
                                ↓
Day 90 (Sep 4 expected):        AMM v2 mainnet activation (predicted) → first wave of v2-aware agents
```

The critical-path dependency is **v0.22 RLUSD-NTT shipping June 12** (because v0.24 builds on top of that XRPL surface). v0.23 is structurally orthogonal but informs the self-funding-loop pattern. If either v0.22 or v0.23 slips, v0.24 slips one-for-one.
