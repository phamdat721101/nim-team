# 02 — XLS-547 AMM v2 spec digest + XRPFi stack teardown

**Goal:** turn the 8000-line XLS-547 draft + the surrounding XRPFi infrastructure into a working schematic that an SDK engineer can implement against. Every claim here is anchored to either the spec text in [`/Users/phamdat/biz-team/bd-team/_ingest/2026-06-08-amendment-xls-amm-swappable-curves-xrplf-xrpl-standards-disc/chunk-001.md`](../../../_ingest/2026-06-08-amendment-xls-amm-swappable-curves-xrplf-xrpl-standards-disc/chunk-001.md) or the AutoResearch sources in [`01-agentic-market-intelligence-2026-06-08-xrpl.md`](./01-agentic-market-intelligence-2026-06-08-xrpl.md).

---

## Section 1 — XLS-30 (today's AMM, the constraint)

XLS-30 (`Final`, 2022-06-30, by Aanchal Malhotra + David J. Schwartz) is a single-curve constant-product AMM:

- **One pool per pair**: `keylet::amm(asset, asset2)` is hashed from the two assets only — duplicate `AMMCreate` returns `tecDUPLICATE`.
- **Constant-product invariant**: `x * y = k`, identical to Uniswap v2.
- **Uniform liquidity**: every LP earns the same fee on the same volume; capital efficiency is a single-knob function of pool depth.
- **LP tokens are fungible**: `LPTokenBalance` on the pool, mintable proportional to `sqrt(amount0 * amount1)`.
- **Fees**: a single `TradingFee` (basis points) per pool, voted on via `AMMVote` weighted by LP-token share.
- **Auction slot**: `AMMBid` lets an LP buy a 24-hour discounted-fee window (still applies to all curves in v2 — see §10.3).

n-payment's existing `XrplSwapClient` (in `src/xrpl/swap.ts`) talks XLS-30 only. Its routing layer is **`ripple_path_find`** which the rippled payment engine uses to walk AMM pool offers + DEX order-book offers and pick the cheapest by marginal price. **This is the routing model that AMM v2 obsoletes** — see §3 below.

---

## Section 2 — XLS-547 ("AMM Swappable Curves") at 1000 ft

```
                          ┌──────────────────────────────────────────────────┐
                          │              XLS-547 — AMM v2                    │
                          │   Authors: Denis Angell, Roman Thpt              │
                          │   Status:  Draft (May 26 → updated May 30 2026)  │
                          │   Reqs:    XLS-30 (existing AMM)                 │
                          └──────────────────────────────────────────────────┘
                                              │
                ┌─────────────────────────────┼────────────────────────────┐
                │                             │                            │
       featureAMMCurves                featureAMMBinnedCurve         (deferred)
       activates curves 1+2            activates curve 3             curves 4 = Smart AMM (WASM)
                │                             │
   ┌────────────┴─────────────┐                │
   │                          │                │
   ▼                          ▼                ▼
CurveType 1                CurveType 2      CurveType 3
Concentrated Liquidity     StableSwap        Binned
Uniswap v3 / v4-style      Curve v1-style    Trader Joe LB / Meteora DLMM
```

**The single most important new behavior:** `keylet::amm(asset, asset2, curveType)` for `curveType > 0` produces a **distinct pool key** per curve type. This means **any pair can have up to 4 simultaneously-active pools** (CurveType 0/1/2/3). The payment engine's `BookStep` enumerates all live pools per pair and picks the one whose simulated swap delivers the best **realized post-fee output quality** at the requested size — not the marginal spot price (see §10.1 of the spec).

This is the routing-layer breakthrough. It makes the SDK's job both harder (must enumerate + simulate per curve) and **vastly more rewarding** (capital efficiency on stables is order-of-magnitude better than constant product).

---

## Section 3 — Curve catalog with implementation parameters

### CurveType 0 — Constant Product (legacy)
- Invariant: `x * y = k`
- Identical to XLS-30. Backward-compatible — existing pools default `sfCurveType = 0`.
- **Use case:** volatile or long-tail pairs.

### CurveType 1 — Concentrated Liquidity (Uniswap v3 style)
- Invariant: `x * y = k` over a tick range, with virtual reserves outside the range
- Tick math: `price(tick) = 1.0001^tick`; `sqrtPrice(tick) = 1.0001^(tick/2)` stored as `sqrtPriceX96` (uint256, 96-bit fixed-point)
- **Fee tiers (immutable post-create):**
  - `STABLE` → 1 bp, tickSpacing 1 (peg-tight pairs)
  - `LOW` → 5 bp, tickSpacing 10 (correlated assets)
  - `MEDIUM` → 30 bp, tickSpacing 60 (standard pairs)
  - `HIGH` → 100 bp, tickSpacing 200 (volatile pairs)
- **Position storage (NEW):** `ltAMM_POSITION` SLE per LP-position (non-fungible — there are NO fungible LP tokens in CL pools). Each position has `[tickLower, tickUpper, liquidity, feeGrowthInsideLast0/1, tokensOwed0/1]`.
- **Tick storage (NEW):** sparse `ltAMM_TICK` SLE per initialized tick + `ltAMM_TICK_BITMAP` SLE per 256-tick window.
- **New tx — `AMMCollectFees`**: collects accrued fees without removing liquidity. Idempotent (zero-fee-collected returns `tesSUCCESS`).
- **`AMMDeposit` extends with `TickLower`/`TickUpper`/optional `tfSingleAsset` flag.** Amounts are user-specified maxima; back-computed from liquidity.
- **`AMMWithdraw` extends with `NFTokenID` (the position keylet hash) + optional `PositionLiquidity` for partial withdraw.** Note: the field is named `NFTokenID` but is **not** an XLS-20 NFT — it's the uint256 keylet hash of the position SLE.
- **Hard cap:** `maxTickCrossings = 1000` per swap; silent partial fill on cap hit (caller infers via realized < requested).
- **Use case:** any pair where active LPs can target a price range — RLUSD/USDC, XRP/RLUSD when XRP volatility narrows, RWA-tokenized-stocks vs RLUSD.

### CurveType 2 — StableSwap (Curve v1 style)
- Invariant (2-asset): `A·n^n·sum + D = A·D·n^n + D^(n+1)/(n^n·prod)` — Newton-iterated
- **Amplification A**: 1 → degenerates to constant-product; 100 → ~100× capital efficiency near peg; 5000 → nearly flat curve, for tightly pegged FX
- LP tokens **are** fungible (different SLE field — `LPTokenBalance` set; CurveType encoded into LP token currency)
- **`AMMVote` accepts `Amplification`** — vote-weighted change limited to ±10% per vote with 24-hour cooldown (`sfAmplificationTime`).
- 256 max Newton iterations per call (failure mode: `tecAMM_FAILED`)
- **Use case:** RLUSD/USDC, RLUSD/EURC, RLUSD/JPY-stable, RLUSD/MGUSD-Stellar-bridged, tokenized-treasury vs RLUSD — anywhere two assets target the same peg.

### CurveType 3 — Binned (Trader Joe LB / Meteora DLMM)
- Each populated bin trades on `x_i + p_i · y_i = k_i` (constant-sum within the bin)
- `p_i = (1 + binStep/10000)^i` — geometric price grid
- **Curated `binStep` values: {1, 5, 10, 25, 100} bps.** Frozen at pool create.
- Bin range: `[-221818, +221818]` (fits within XRPL Number's exponent range)
- **Per-bin LP shares are MPTs** — each bin gets a paired `ltMPTokenIssuance` issued by the AMM pseudo-account. Outstanding-share count is the MPT issuance's `sfOutstandingAmount` (single source of truth — bin SLE deliberately doesn't duplicate it).
- **New txs:** `AMMBinCreate` (charges owner-reserve fee like `AMMCreate`) + `AMMBinDestroy` (`tecHAS_OBLIGATIONS` while bin reserves or shares > 0)
- **Per-bin holding SLE (`ltAMM_BIN_HOLDING`)** tracks the LP's `feeGrowthInsideLast` snapshot.
- **Zero slippage within a bin** until depletion. Cross-bin walks via `view.succ()/pred()` on bin keylets — sparse pools (e.g. one bin at 0 and one at 5000) walk past gaps in O(log n) SHAMap operations, not O(gap).
- **JIT-MEV resistant:** new LP at a bin dilutes pro-rata against existing LPs in the same bin (vs CL where a JIT bot can target a tight tick range nobody else covers).
- **`AMMVote` and `AMMBid` both return `tecAMM_FAILED` for binned pools** — vote weight + auction-slot bidding are undefined when there is no fungible LP token. Future binned-specific governance would be a new tx type.
- **Use case:** pegged-pair active market making (e.g. defending an RLUSD/USDC peg with bins at -10..+10 bp), institutional XRP/USD market makers who can quote ±50 bps with bin granularity.

### CurveType 4 — Smart AMM (deferred)
- Programmable invariant via WASM (XLS-100/101/102)
- Multiple pools per pair (curve-params hashed into keylet)
- Lifecycle hooks (Uniswap v4-style)
- **NOT shipping in XLS-547** — companion spec at `https://gist.github.com/dangell7/9927b11708e05ce0bce51e5f18c1fd7c`
- **Implication for n-payment:** v0.24 implements the 4 protocol-compiled curves (0-3) and architects the curve-dispatch layer to admit CurveType 4 cleanly when it ships.

---

## Section 4 — BookStep routing (the part the SDK must mirror)

**The single biggest change for an SDK author:** stop routing by marginal price; start routing by realized post-fee quality at the requested size.

The dangell7 reference impl (`Transia-RnD/rippled` branch `dangell7/amm-curves`, `src/libxrpl/tx/paths/BookStep.cpp`) does this:

```cpp
// At each call to getAMMOffer, ask every candidate for an offer and keep
// the one with the highest realized quality (out/in over the offer
// amounts). CL candidates additionally cap their advertised output at
// the within-current-tick-range maximum so the offer's quality reflects
// only the marginal range, not a blend across crossings.

candidates = []
for curveType in protocolCurveTypes:
    if curveType != CtConstantProduct and not rules.enabled(featureAMMCurves):
        continue
    amm = read(keylet::amm(assetIn, assetOut, curveType))
    if amm is null: continue
    empty = (curveType == CL) ? amm.sfActiveLiquidity == 0 : amm.sfLPTokenBalance == 0
    if not empty: candidates.add(amm)

bestOffer = null
for amm in candidates:
    offer = amm.generateOffer(currentBalances(amm), clobQuality)
    if offer is null: continue
    if bestOffer is null or quality(offer.amounts) > quality(bestOffer.amounts):
        bestOffer = offer
return bestOffer
```

**Key implications for the n-payment SDK (`PRD-B`):**

1. The SDK can read every candidate pool via `account_info` on `keylet::amm(...)` for each curveType ∈ {0, 1, 2, 3}. **n-payment doesn't need to re-implement BookStep** — it can let `ripple_path_find` continue to find paths, but **must surface the curve choice** to the SDK consumer (so an agent can opt-in to a specific curve, e.g. "always use StableSwap for RLUSD↔USDC").
2. For **CL position deposits** (PRD-C), the SDK must compute the pool's current tick + sqrtPriceX96 to back-compute deposit amounts. The `amm_info` RPC returns these on the pool SLE.
3. For **fee-quality probing** (when a free-tier `ripple_path_find` is unsatisfactory), the SDK can simulate the swap math locally for each curveType and surface the best curve to the LLM-driven agent. This is the **`xrpfi-pools`** Kinetic endpoint (PRD-E) — a paid advisory endpoint that returns the best curve + tick range / amplification.

---

## Section 5 — Amendment activation gating

n-payment v0.24 must run on three different network states:

| State | `featureAMMCurves` | `featureAMMBinnedCurve` | SDK behavior |
|---|---|---|---|
| Pre-v2 (today, mainnet 2026-06-08) | ❌ | ❌ | Falls through to existing AMM v1 routing (no breaking change) |
| Post-curves activation (Q3 2026 expected) | ✅ | ❌ | CL + StableSwap routing live; binned-pool calls return `temDISABLED` |
| Full v2 (Q4 2026 expected) | ✅ | ✅ | All four curves available |

The SDK reads the live `feature` set from `server_info` on the connected rippled node and gates curve-aware routing accordingly. **No hard dependency on amendment timing** — the SDK ships with the routing infrastructure ready, and lights up automatically when the network agrees.

---

## Section 6 — XRPFi stack — the layers around AMM v2

```
   ┌────────────────────────────────────────────────────────────────────────┐
   │   APPLICATION LAYER — agentic SDKs, paid MCPs, autonomous LP bots     │
   │   — n-payment v0.24 (cl-lp self-funding loop)                         │
   │   — Kinetic /api/v2/agent/xrpfi-pools (paid LP advisory)              │
   │   — OpenX XRPFi-CL-MM brain (paid LP recommendation skill)            │
   │   — Doppler Finance XRPfi vaults (auto-compounding XRP+RLUSD yield)   │
   │   — t54.ai x402 facilitator (HTTP 402 → on-chain pay in RLUSD)        │
   └────────────────────────────────────────────────────────────────────────┘
                                    │
   ┌────────────────────────────────▼────────────────────────────────────┐
   │   AGGREGATION + YIELD LAYER                                          │
   │   — Flare FXRP + lending + perps ($200M XRP TVL, $440M ecosystem)   │
   │   — Doppler "XRPfi" auto-compounding wrapper                         │
   │   — Mid-cap XRPL DEX aggregators (Sologenic, XPMarket, Bithomp)      │
   └────────────────────────────────────────────────────────────────────┘
                                    │
   ┌────────────────────────────────▼────────────────────────────────────┐
   │   PRIMITIVES LAYER (XRPL native)                                     │
   │   — XLS-30 AMM v1 (constant product, Final, since 2022)              │
   │   — XLS-547 AMM v2 (CL + StableSwap + Binned, Draft, May 2026) ←★    │
   │   — XLS-65 Single Asset Vault (Draft, mainnet vote pending)          │
   │   — XLS-66 Lending Protocol (Draft, mainnet vote pending)            │
   │   — XLS-33 Multi-Purpose Tokens MPTv1 (Final)                        │
   │   — XLS-94 Dynamic MPTs (Draft)                                      │
   │   — XLS-96 Confidential Transfer MPTs (Draft)                        │
   │   — XLS-80 Permissioned Domains (Final) — institutional KYC gating   │
   │   — XLS-81 Permissioned DEXes (Final) — gated DEX access             │
   │   — XLS-78 Subscriptions (Draft) — recurring agentic pulls           │
   │   — XLS-47 Price Oracles (Final, DIA live on mainnet)                │
   └────────────────────────────────────────────────────────────────────────┘
                                    │
   ┌────────────────────────────────▼────────────────────────────────────┐
   │   ASSET LAYER                                                        │
   │   — XRP (native)                                                     │
   │   — RLUSD (Ripple, NYDFS-regulated, $275M weekly net inflow)        │
   │   — Tokenized RWAs ($461M total, +35% MoM): Linqto private equity,   │
   │     Ondo treasuries, BlackRock-bridged tokenized stocks             │
   │   — Wrapped externals: USDC (CCTP/Wormhole), EURC, MGUSD-bridged     │
   │   — Long-tail IOUs (16,000 unique tokens)                            │
   └────────────────────────────────────────────────────────────────────────┘
                                    │
   ┌────────────────────────────────▼────────────────────────────────────┐
   │   DEMAND LAYER (the institutional capital)                          │
   │   — 3 spot XRP ETFs: $1.9B AUM in <30 days, $410M avg daily vol    │
   │   — Standard Chartered, BNY Mellon, SBI Holdings RLUSD pilots       │
   │   — RWA tokenization wave ($3-6B EOY trajectory)                    │
   │   — Cross-border remittance (MGUSD-Stellar bridged via XRPL DEX)    │
   │   — Agentic-payment volume (t54.ai, n-payment, future entrants)     │
   └────────────────────────────────────────────────────────────────────────┘
```

**The structural read:** the demand layer is already in motion. The asset layer is rich. The primitives layer is shipping the most ambitious DEX upgrade in any L1 in 2026. The aggregation layer is consolidating around Flare + Doppler. **The application layer is wide-open** — and n-payment is the only multi-protocol agentic SDK with native XRPL adapters. v0.24 is the move that converts this layer-by-layer position into a defensible "only-X" claim.

---

## Section 7 — XLS-65 + XLS-66 (the credit-market substrate)

These two amendments ship together and are critical context for v0.24's tail bet:

- **XLS-65 — Single Asset Vault (Draft)**: aggregates assets (XRP, IOU, MPT) from multiple depositors into a single on-ledger object; ownership represented by MPT shares; vault asset can be used by other on-chain protocols (notably XLS-66).
- **XLS-66 — Lending Protocol (Draft)**: on-chain, fixed-term, **uncollateralized** loans drawn from XLS-65 vault funds; off-chain underwriting + risk management.

**Implication for n-payment v0.24:** today the `XrplTreasuryManager` already deposits idle RLUSD into XLS-65 vaults (auto-sweep, debounced). Once XLS-66 ships, **the same vault MPT shares can be used as proof of LP-fee yield + loan participation simultaneously** — a structural advantage over single-protocol DeFi treasuries (Aave-only, Echelon-only, etc.). v0.24 ships against XLS-65 (already integrated) and is **architected to admit XLS-66 lending in v0.25** with no breaking changes.

**Implication for v0.24 tail bet (Play #5 in [`03`](./03-xrpfi-amm-v2-integration-thesis.md)):** when XLS-66 votes mainnet, n-payment is the only SDK with both a CL-LP primitive AND a vault-deposit primitive — meaning we can compose them into a structured product (deposit RLUSD into XLS-65 vault → vault funds split between XLS-66 lending + AMM v2 CL-LP via a treasury policy). No competitor can ship this in <60 days from XLS-66 mainnet.

---

## Section 8 — Why these specific curves and not others (Q3 reading)

The XLS-547 spec explicitly defers Weighted (Balancer-style) pools — they capture only ~3-5% of DeFi AMM volume vs ~60% for CL and ~10-15% for StableSwap. The author's argument in Q3 is also that the keylet architecture (one pool per curveType) does not naturally support multiple weight configurations on the same pair, so weighted is a poor fit for the protocol-compiled tier.

**SDK implication:** n-payment v0.24 supports curves 0-3 with a clean curve-dispatch interface; curve 4 (Smart AMM) and any future curve 5 (Weighted) would be added as new modules. **The curve-dispatch layer in `src/xrpl/curves/index.ts` is the architectural moat** — it lets us extend without breaking the public SDK surface.

---

## Section 9 — n-payment XRPL surface today (the baseline to extend)

Mapped from `/Users/phamdat/payment/n-payment/src/`:

```
src/xrpl/
├── wallet.ts              ← XRPL wallet (seed + OWS dual-mode)
├── connection.ts          ← rippled WebSocket client wrapper
├── client.ts              ← high-level XrplClient (composes everything)
├── vault.ts               ← XLS-65 VaultCreate/Deposit/Withdraw, getVaultInfo
├── oracle.ts              ← DIA oracle reads (RLUSD/XRP/BTC/ETH prices)
├── swap.ts                ← XRP↔RLUSD via ripple_path_find + AMM v1 + DEX
├── treasury.ts            ← Auto-sweep idle RLUSD into XLS-65 vault, debounced
├── payments.ts            ← ensureTrustLine + sendRLUSD + getRLUSDBalance
└── utils.ts               ← XRPL helpers (drop conversions, slippage padding)

src/adapters/
└── xrpl.ts                ← x402-XRPL adapter (RLUSD payment via base64 challenge)

src/payrouter/
└── corridor.ts            ← Step 2.5 reverse XRPFi corridor (FXRP path when buyer holds FXRP)

src/chains.ts              ← xrpl-testnet (caip2: xrpl:0) + xrpl-mainnet (caip2: xrpl:1)
```

**v0.24 extensions** (per [`04-prd-outline-v024-amm-v2-xrpfi.md`](./04-prd-outline-v024-amm-v2-xrpfi.md)):

```
src/xrpl/
├── amm-v2.ts              ← NEW — AMM v2 high-level client (curve dispatcher)
├── curves/
│   ├── constant-product.ts ← NEW — same as today's swap.ts logic, lifted
│   ├── concentrated-liquidity.ts ← NEW — CL math + position helpers
│   ├── stable-swap.ts      ← NEW — Curve v1 invariant Newton solver
│   └── binned.ts           ← NEW — bin-walk + per-bin MPT share helpers
├── cl-positions.ts        ← NEW — AMMDeposit(tickRange) + AMMWithdraw(NFTokenID) + AMMCollectFees
├── tick-math.ts           ← NEW — price↔tick, sqrtPriceX96 fixed-point helpers
├── cl-lp-treasury.ts      ← NEW — extends XrplTreasuryManager with mode='cl-lp'
├── binned-pool.ts         ← NEW — AMMBinCreate / AMMBinDestroy + bin LP-share helpers
├── swap.ts                ← MODIFIED — delegates to XrplAmmV2SwapClient when featureAMMCurves on
├── treasury.ts            ← MODIFIED — accepts mode: 'vault' | 'cl-lp' | 'hybrid'
└── client.ts              ← MODIFIED — exposes ammV2, clPositions, clLpTreasury
```

The SDK consumer's mental model stays unchanged: `npm install n-payment@0.24`, configure `xrpl: { mode: 'cl-lp', ammV2: { pair: 'RLUSD/USDC', curveType: 2 } }`, call `fetchWithPayment(url)` — payment + idle-treasury LP run concurrently in 4 lines.
