# 2026-06-08 — n-payment × XRPL AMM v2 × XRPFi integration thesis

**Topic:** n-payment
**Date:** 2026-06-08
**Slug:** xrpl-amm-v2-xrpfi-integration
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch (Web3 agentic 8-segment scan) + Gstack 15-frame universal playbook + n-payment source-code analysis + 4 XRPL primary sources (xls.xrpl.org, XLS-547 discussion, Vet_X0 tweet, XRPLF X)
**Trigger:** XLS-547 ("AMM Swappable Curves") was published as a Draft amendment by Denis Angell + Roman Thpt on **May 26, 2026** and immediately framed by both XRPLF and Vet_X0 as "the biggest institutional unlock the market has ever seen." It extends XLS-30 with three new pluggable curves — **Concentrated Liquidity** (Uniswap v3 style), **StableSwap** (Curve v1 style), and **Binned** (Trader Joe LB / Meteora DLMM style) — turning the XRPL native AMM from a single-curve constant-product venue into a Wall-Street-grade DEX in a single amendment cycle. The market context that makes this consequential right now: **$461M tokenized RWAs** on XRPL (35% MoM growth, $3-6B EOY forecast), **$1.9B AUM** in 3 spot XRP ETFs in under 30 days, **$275M** RLUSD net inflow last week, **27,000 AMM pools** + **2.7M daily payments** + **$1.19B 30d stablecoin volume** — all running through an AMM that is still constant-product. AMM v2 is the lever; the institutional capital is already at the door.

n-payment ships RLUSD on 6 chains (v0.22, June 12) + iUSD on Initia + Cosmos with self-funding loop (v0.23, June 22). Today's XRPL surface routes payments via AMM v1 marginal-price (`ripple_path_find`) and auto-sweeps idle RLUSD into XLS-65 vaults — but it is **completely blind** to AMM v2's curve choice, **has no concentrated-liquidity position SDK**, **has no StableSwap-aware routing**, and **has no agent-as-LP primitive**. v0.24 closes all four gaps simultaneously and turns every paid agent into a market-maker on the institutional dollar.

---

## TL;DR — the locked sentence

> **Ripple built the institutional dollar. Angell and Thpt shipped the curves. Flare anchored the yield. n-payment is the only agentic-payment SDK that lets an AI agent pay in RLUSD on XRPL, swap any USDC into RLUSD via the StableSwap pool with sub-basis-point slippage, deploy idle treasury into a concentrated-liquidity RLUSD/USDC position with auto-rebalancing, and collect AMM fees back into its own wallet — turning every API call into an LP-fee revenue stream.**

That sentence is the entire v0.24 thesis. It works because:

1. **AMM v2 is structurally different from every other AMM upgrade** — it ships **three curves at once** (CL + StableSwap + Binned), each gated behind a separate amendment, **and they coexist on the same pair via distinct keylets** (`keylet::amm(asset, asset2, curveType)`). A single pair like `RLUSD/USDC` can have a constant-product pool, a StableSwap pool with `Amplification=100`, and a CL pool with `MEDIUM` fee tier all at the same time, and the BookStep payment engine routes by **realized post-fee quality** across all of them. No other AMM upgrade in DeFi lets a chain ship multiple competing curves on the same pair from day one.
2. **n-payment is already on XRPL with a production-grade adapter.** v0.22 (RLUSD × Wormhole NTT, ships June 12) makes XRPL one of 6 RLUSD chains. The XRPL surface (`src/xrpl/{wallet, connection, client, vault, oracle, swap, treasury}.ts` + `src/adapters/xrpl.ts` + `src/payrouter/corridor.ts`) is the most-developed XRPL stack in any agentic-payment SDK on the market. v0.24 is **upgrades, not new construction**.
3. **No competitor speaks AMM v2.** Coinbase MCP doesn't speak XRPL at all. Skyfire doesn't. Halliday doesn't. MPP doesn't. Olas mech.market doesn't. Theoriq doesn't. Virtuals ACP doesn't. **Even within the XRPL ecosystem itself**, t54.ai's x402 facilitator only knows AMM v1 marginal-price routing. n-payment v0.24 becomes **the only agentic-payment SDK that speaks AMM v2 the moment featureAMMCurves activates on mainnet.**
4. **CL-LP yield is a 0-to-1 product primitive on a self-funding agent.** The v0.23 thesis on Initia introduced the concept — idle iUSD → Echelon lending (~5% APY) + esINIT VIP rewards offsets API spend over time. v0.24 ships the **same shape** for XRPL but with a structurally larger yield surface: a concentrated-liquidity RLUSD/USDC position at the active tick can earn **30-300 bps APR** on stable-stable trading volume (and the volume floor on RLUSD pairs is already $1.19B/30d before AMM v2 ships). At the institutional flow scale Vet's tweet projects, CL-LP fees on RLUSD/USDC dwarf both Aave-USDC yields and Echelon-iUSD yields.
5. **The institutional convergence is dated.** AMM v2 amendment vote → expected mainnet activation Q3 2026. RLUSD net inflow → already $275M/week. XLS-65/66 lending vote → expected mid-2026. XRP ETF AUM → already $1.9B in <30 days. RWA $3-6B EOY trajectory → underway. n-payment v0.24 must ship **before AMM v2 mainnet activation** so that on Day 1 of mainnet, the only SDK with curve-aware routing + CL-LP primitives is already on npm — capturing the entire window before competitors notice.

---

## What ships in v0.24 (the 6 PRDs)

The engineering PRDs will land in `/Users/phamdat/payment/n-payment/docs/`. Per the workspace convention (see [`../2026-06-07-iusd-initia-integration/README.md`](../2026-06-07-iusd-initia-integration/README.md) and [`../2026-06-06-rlusd-wormhole-ntt-integration/README.md`](../2026-06-06-rlusd-wormhole-ntt-integration/README.md)), this BD-team session is the **strategic substrate**; the engineering PRDs live in the n-payment repo.

| # | PRD | Purpose | Effort |
|---|---|---|---|
| 0 | `PRD-v024-master-amm-v2-xrpfi.md` | Master orchestrator. Problem, objectives, segments, value props, sub-PRD index, release plan, glossary. | Doc only |
| 1 | `PRD-amm-v2-asset-registry.md` | **PRD-A** — XRPL AMM v2 type system. New `CurveType` enum (0-3), `FeeTier` enum, `BinStep` enum, `AMMv2Pool` type, `AMMv2Position` type, amendment-feature gates (`featureAMMCurves`, `featureAMMBinnedCurve`), pool registry helper (read all curves for a pair). Adds `XRPL_AMM_V2_ASSETS` map (RLUSD/USDC StableSwap, XRP/RLUSD CL, RLUSD/EURC StableSwap candidates). | ~6h (Day 1) |
| 2 | `PRD-amm-v2-swap-client.md` | **PRD-B** — `XrplAmmV2SwapClient` extension to existing `XrplSwapClient`. Adds curve-aware routing: enumerates pools per pair, simulates swap on each curve, picks best realized quality (mirrors `dangell7/amm-curves` `BookStep.cpp` impl). Removes hard-coded XRP→RLUSD-only constraint. Supports XRP/RLUSD CL, RLUSD/USDC StableSwap, RLUSD/EURC StableSwap, arbitrary IOU-IOU pairs. | ~12h (Days 2-3) |
| 3 | `PRD-cl-position-sdk.md` | **PRD-C** — Concentrated Liquidity position SDK. `AMMDeposit` with `TickLower`/`TickUpper`/optional `tfSingleAsset`; `AMMWithdraw` with `NFTokenID` (full or partial via `PositionLiquidity`); new `AMMCollectFees` tx; `amm_position` + `amm_ticks` RPC wrappers; tick-math helpers (price↔tick, sqrtPriceX96 conversions). | ~14h (Days 3-4) |
| 4 | `PRD-cl-lp-self-funding-treasury.md` | **PRD-D** — CL-LP self-funding loop. Extends `XrplTreasuryManager` with a new `mode: 'cl-lp'` that: (a) deposits idle RLUSD into a target CL position (RLUSD/USDC StableSwap pool by default, configurable); (b) listens for tick-exit (oracle-driven or polled); (c) auto-rebalances by withdrawing + redepositing in a new range; (d) auto-collects fees on debounced timer; (e) reports realized APR vs IL via DIA oracle prices. **First agent CL-LP loop in the agentic-payment market.** | ~12h (Days 5-6) |
| 5 | `PRD-amm-v2-demo-and-kinetic-endpoint.md` | **PRD-E** — `examples/xrpfi-self-funding-agent.ts` (1000 paid-MCP calls in RLUSD; idle treasury → CL-LP; net cost negative within 21 days at projected mainnet RLUSD/USDC volumes). New Kinetic paid endpoint at `signal/backend`: `GET /api/v2/agent/xrpfi-pools` returning best CL tick range + StableSwap amplification + bin spacing recommendations. New skill: `skills/pay-and-lp-xrpl-amm-v2.sh`. Updates agent-skill MCP server route. | ~10h (Day 7) |
| 6 | `PRD-v024-release-and-xrpl-bd.md` | **PRD-F** — CHANGELOG, README rewrite, npm publish, **XRPL Grants Wave 9** application ($75K), **Ripple Ventures partner pitch** (RLUSD distribution co-marketing), **Flare partner DM** (FXRP↔CL composability), **Doppler Finance partner DM** (XRPFi yield aggregation), Substack post #6. | ~9h (Days 8-9) |

**Total engineering: ~63 hours over 9 working days.** Plus ~12 hours docs/BD. Slightly larger than v0.23 because CL position math + tick-bitmap + binned-pool primitives are **net-new system layers** — but they all compose with existing v0.22/v0.23 surfaces (RLUSD adapter, XLS-65 vault, treasury manager pattern).

---

## The 9-day sprint (June 28 → July 6)

> Sprint starts the week **after** v0.22 (June 12) and v0.23 (June 22) ship. v0.22 is the load-bearing prerequisite — RLUSD on XRPL must already be live across the 6-chain Wormhole NTT corridor before any v0.24 work; the AMM v2 SwapClient builds directly on `XrplSwapClient`. v0.23 is structurally orthogonal but informs the self-funding-loop design pattern.

| Day | Date | Deliverable |
|---|---|---|
| 0 | Sun Jun 8 | This research session. PRDs A–F drafted as outline (full PRDs land Day 1) |
| 1 | Mon Jun 28 | PRD-A asset registry + `CurveType` enum + amendment gates + tests |
| 2 | Tue Jun 29 | PRD-B `XrplAmmV2SwapClient` curve enumeration + simulated quote per curve |
| 3 | Wed Jun 30 | PRD-B realized-quality picker + integration tests against XRPL devnet (when available) |
| 4 | Thu Jul 1 | PRD-C CL position SDK — `AMMDeposit` with tick range + `AMMWithdraw` by NFTokenID + `AMMCollectFees` |
| 5 | Fri Jul 2 | PRD-C tick-math helpers + amm_position/amm_ticks RPC wrappers + tests |
| 6 | Sat Jul 3 | PRD-D CL-LP treasury — auto-deposit + tick-exit listener + rebalance |
| 7 | Sun Jul 4 | PRD-D auto-collect + APR/IL reporting + DIA oracle integration |
| 8 | Mon Jul 5 | PRD-E demo + Kinetic endpoint + skill polish + Substack #6 written |
| 9 | Tue Jul 6 | v0.24.0 npm publish + XRPL Grants Wave 9 + Ripple + Flare + Doppler partner DMs |

> Day 0 is **today** (Sun Jun 8). The 9-day sprint slot reserved for **post-v0.23 ship** (June 28 onward). If AMM v2 amendment activation slips past Q3 2026, the SDK still ships against XRPL devnet (`dangell7/amm-curves` branch is already live on Transia-RnD/rippled) so we capture the developer-mindshare window even if mainnet lags.

---

## Files in this session

```
2026-06-08-xrpl-amm-v2-xrpfi-integration/
├── README.md                                                ← you are here
├── 01-agentic-market-intelligence-2026-06-08-xrpl.md        ← AutoResearch 8-segment scan with XRPL + AMM v2 angle
├── 02-amm-v2-and-xrpfi-stack-teardown.md                    ← XLS-547 spec digest + XRPFi state-of-market (RWA, RLUSD, ETF, Flare, Doppler, XLS-65/66)
├── 03-xrpfi-amm-v2-integration-thesis.md                    ← 7 plays brainstormed; top-2 locked for v0.24; #3-#7 articulated as later-phase moves
├── 04-prd-outline-v024-amm-v2-xrpfi.md                      ← 6-PRD breakdown for v0.24 (mirrors v0.21 + v0.22 + v0.23 conventions)
├── 05-gstack-15-frame-amm-v2-scorecard.md                   ← 15-frame scoring (target ≥42/45)
└── 06-30-60-90-plan-and-grants.md                           ← BD plan + XRPL Grants Wave 9 + Ripple + Flare + Doppler partner DMs
```

The 6 engineering PRDs will land in `/Users/phamdat/payment/n-payment/docs/PRD-v024-*` and `PRD-{amm-v2,cl-position,cl-lp-treasury,...}.md` — see table above.

---

## Why this is the right move now (the 7 strongest Gstack frames)

Per the full 15-frame analysis in [`05-gstack-15-frame-amm-v2-scorecard.md`](./05-gstack-15-frame-amm-v2-scorecard.md), the 7 frames where this thesis scores **3/3** are:

1. **Asymmetric "only-X"** (Frame 3) — n-payment v0.24 becomes **the only** agentic-payment SDK with AMM v2 curve-aware routing, **the only** SDK with a CL position primitive on XRPL, **the only** SDK with a self-funding agent CL-LP loop. Three "only-X" claims in one release. No competitor can match without rebuilding their XRPL adapter from scratch (most do not even have one today).
2. **Leader-in-growing-space** (Frame 4) — XRPL is currently 1.7% of the DEX volume of L1 leaders by 7d volume but is on the curve to multiply with AMM v2 + RLUSD ETF flow + RWA $3-6B trajectory. The AMM v2 amendment is **the** exogenous shock that re-rates that growth. n-payment becomes the **canonical agentic-payment infrastructure on XRPL** before any competitor notices, capturing the consolidation premium when capital allocators discover the venue.
3. **Reflexive loop** (Frame 6) — the loop is **layered**: agent pays RLUSD → idle RLUSD enters CL-LP position → CL position earns swap-fee yield from institutional RLUSD/USDC flows → fees offset next API call → more agent activity drives more RLUSD demand on XRPL → more demand drives more institutional CL volume → more volume drives higher LP fees → more fees attract more agents. **Six-stage reflexive loop, all on-chain measurable**. XRPL's hard-burn fee model (every tx burns XRP) means the loop also reflexively reduces XRP supply, which is the strongest distribution signal Vet's institutional-unlock thesis predicts.
4. **Burden of proof inverted** (Frame 8) — RLUSD-NTT (v0.22) gives n-payment ETH + 4 L2s in production. iUSD-Initia (v0.23) gives n-payment Cosmos + first-yield-redirecting stable. AMM v2 (v0.24) gives n-payment **first AMM v2 curve-aware SDK + first agent CL-LP primitive**. Three asset-corridor releases in three weeks, each with a unique structural advantage — the burden flips entirely to competitors who must explain why they don't have any.
5. **Convenience moat** (Frame 11) — `npm install n-payment@0.24` + `xrpl: { mode: 'cl-lp', ammV2: { pair: 'RLUSD/USDC', curveType: 2 } }` + `fetchWithPayment(url)` = working agent that pays in RLUSD AND auto-LPs idle balance in 4 lines. The bare-metal alternative requires reading the 8000-line XLS-547 spec, implementing tick math + sqrtPriceX96 fixed-point, parsing `amm_ticks` paginated responses, building rebalance logic — ~600 LOC, 2-3 weeks for an experienced XRPL engineer. **150× LOC reduction.**
6. **Composability** (Frame 12) — AMM v2 SDK composes with: (a) v0.22 Wormhole NTT (USDC-from-EVM → bridge → RLUSD on XRPL → CL-LP), (b) v0.23 iUSD-self-funding loop (analogous self-funding pattern, two now share a `treasury.mode = 'self-funding-lp' | 'self-funding-lend'` interface), (c) XLS-65 single-asset vault (already integrated; CL position can be held alongside vault deposit), (d) future XLS-66 lending (CL-LP MPT shares could be collateral when XLS-66 ships), (e) Kinetic /api/v2/agent/xrpfi-pools paid endpoint (advisory + execution composability), (f) OpenX XRPFi-CL-MM brain (cognitive memory + LP recommendation), (g) DIA oracle (price feed for tick-exit detection + IL tracking). Seven downstream products amplify the integration before n-payment ships any of them itself.
7. **Contrarian-defensible** (Frame 15) — Consensus says "XRPL is a payments chain not a DeFi chain" + "XRPL DEX volume is too small to matter for agents" + "concentrated liquidity is too complex for agentic SDKs." All three are violated by structural shifts visible *today*: AMM v2 + RLUSD-as-stablecoin-of-record + RWA tokenization wave + XRP ETF flows. Recognizing this **before consensus updates** is contrarian-defensible — the moment competitors notice, they have to rebuild their adapter layer for XRPL native AMM (not EVM-style routing) which most cannot do without dedicated XRPL engineering.

The remaining 8 frames (cash flow, convergence, anti-establishment, macro context, tail optionality, structural forcing, low-float, rebalancing) score 2-3/3. Aggregate score: **43/45** — the highest cross-product score in the workspace, narrowly edging both the v0.22 RLUSD × Wormhole thesis and the v0.23 iUSD × Initia thesis at 42/45.

---

## Cross-references

### n-payment repo (the engineering)

- (writing this session) `docs/PRD-v024-master-amm-v2-xrpfi.md` — master orchestrator
- (writing this session) 5 sub-PRDs A–E + release packaging PRD-F
- Source files affected:
  - **New:** `src/xrpl/amm-v2.ts`, `src/xrpl/curves/{constant-product,concentrated-liquidity,stable-swap,binned}.ts`, `src/xrpl/cl-positions.ts`, `src/xrpl/tick-math.ts`, `src/xrpl/cl-lp-treasury.ts`, `src/xrpl/binned-pool.ts`, `examples/xrpfi-self-funding-agent.ts`, `skills/pay-and-lp-xrpl-amm-v2.sh`, `tests/xrpl-amm-v2-routing.test.ts`, `tests/xrpl-cl-position.test.ts`, `tests/xrpl-cl-lp-treasury.test.ts`
  - **Extended:** `src/xrpl/swap.ts` (delegate to `XrplAmmV2SwapClient` when `featureAMMCurves` enabled), `src/xrpl/treasury.ts` (`mode: 'cl-lp' | 'vault' | 'hybrid'`), `src/xrpl/client.ts` (expose `ammV2`, `clPositions`), `src/types.ts` (`CurveType`, `FeeTier`, `BinStep`, `AMMv2Config`, `ClLpConfig`), `src/payrouter/corridor.ts` (StableSwap-aware corridor when RLUSD↔USDC StableSwap pool exists), `package.json`, `README.md`, `CHANGELOG.md`

### bd-team workspace (the strategy)

- **v0.23 iUSD × Initia × LayerZero (the self-funding-loop pattern reused):** [`../2026-06-07-iusd-initia-integration/`](../2026-06-07-iusd-initia-integration/)
- **v0.22 RLUSD × Wormhole NTT (the XRPL adapter prerequisite):** [`../2026-06-06-rlusd-wormhole-ntt-integration/`](../2026-06-06-rlusd-wormhole-ntt-integration/)
- **v0.21 MGUSD/Stellar substrate (the multi-stable + asset-router pattern reused):** [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/)
- **MCP competitive intel (the moat context):** [`../2026-06-02-mcp-base-competitive-intelligence/`](../2026-06-02-mcp-base-competitive-intelligence/)
- **Cross-product Gstack universal playbook (the 15-frame source):** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Primary sources (this session):**
  - `https://xls.xrpl.org/` — index of 78 XRPL standards (XLS-547 not yet listed; will appear as XLS-99 or XLS-103 once category-coded)
  - `https://github.com/XRPLF/XRPL-Standards/discussions/547` — XLS-547 full spec (8000-line draft, May 26 + May 30 2026 updates)
  - `https://x.com/Vet_X0/status/2063688993116508287` — Vet's "biggest institutional unlock the market has ever seen" thesis (recovered via secondary news; coinedition.com, cryptorank.io)
  - `https://x.com/XRPLF` — XRPLF official AMM v2 announcement (May 26 2026)
- **Secondary sources for market state:** DeFiLlama (XRPL chain $47.5M TVL, DEX 7d $25.42M, 27,000 AMM pools), CoinDesk (2.7M daily payments, 16,000 unique tokens, $461M tokenized RWAs), Binance Square (RWA $3-6B EOY trajectory), AInvest ($1.9B XRP ETF AUM in <30 days), AdHoc-News ($275M RLUSD net inflow last week), Flare Network ($200M XRP TVL anchoring $440M ecosystem), Doppler Finance docs (XRPfi auto-compounding yield), Coinpedia (XLS-65/66 mainnet vote pending), Bitcoinist (Vet "biggest institutional unlock" thesis), KuCoin Flash news (Denis Angell + Roman Thpt as XLS-547 authors).
- **Skill resources used:**
  - `~/.kiro/skills/autoresearch/SKILL.md` — 8-segment market scan template
  - `~/.kiro/skills/agent-payment/SKILL.md` — n-payment skill catalog (current chains list; XRPL adapter map)
  - Cross-product gstack playbook (15 frames)

---

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Read 4 XRPL primary sources (xls.xrpl.org, XLS-547 discussion, Vet_X0 tweet, XRPLF X) | ✅ done — Vet + XRPLF X recovered via web search; spec captured in full | Pham |
| Read n-payment source code (src/xrpl/*, src/adapters/xrpl.ts, src/payrouter/corridor.ts, chains.ts) | ✅ done — full XRPL surface mapped + 6 gaps identified | Pham |
| AutoResearch agentic-market 8-segment scan with XRPL + AMM v2 angle | ✅ done — see 01 | Pham |
| AMM v2 + XRPFi stack teardown (XLS-547 + XLS-65/66 + Flare + Doppler + RLUSD + RWA + ETF) | ✅ done — see 02 | Pham |
| 7-play brainstorm; top-2 locked; rest articulated | ✅ done — see 03 | Pham |
| 6-PRD outline | ✅ done — see 04 | Pham |
| Gstack 15-frame scoring | ✅ done — see 05; aggregate 43/45 | Pham |
| 30/60/90 GTM + grants applications | ✅ done — see 06 | Pham |
| Update workspace + topic READMEs | TODO immediately | Pham |
| Begin v0.24 sprint Day 1 (PRD-A asset registry) | TODO Mon Jun 28 (post-v0.23 ship) | Pham |
| Ship v0.24.0 to npm | TODO Tue Jul 6 | Pham |
| Submit XRPL Grants Wave 9 + Ripple Ventures + Flare + Doppler partner DMs | TODO Tue Jul 6 | Pham |
