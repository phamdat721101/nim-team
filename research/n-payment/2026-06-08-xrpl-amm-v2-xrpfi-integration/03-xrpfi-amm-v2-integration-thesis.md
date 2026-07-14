# 03 — XRPFi × AMM v2 integration thesis (7 plays brainstormed)

**Goal:** generate every plausible v0.24 cross-product play, stress-test each against the Gstack 15 frames, and lock the top 1–2 as the v0.24 ship target. Plays #3–#7 are articulated for v0.25 / v0.26 sequencing — they are **not** v0.24 scope.

**Selection rule:** ship plays that score ≥ 38/45 across all 15 frames (a "healthy" project per the gstack universal playbook), require ≤ 70 hours of engineering, and compose with v0.22 + v0.23 already-shipped surfaces.

---

## The 7 plays at a glance

| # | Play | Gstack score | Effort | v0.24 fit |
|---|---|---|---|---|
| **1** | **n-payment AMM v2 SwapClient + CL Position SDK + curve-aware routing** | **43/45** | ~32h | **🟢 LOCK — v0.24 anchor** |
| **2** | **n-payment self-funding agent CL-LP loop (idle RLUSD → CL position → fee-funded API calls)** | **43/45** | ~22h | **🟢 LOCK — v0.24 killer move** |
| 3 | Kinetic `/api/v2/agent/xrpfi-pools` paid endpoint (CL tick + StableSwap A + bin spacing advisory) | 38/45 | ~8h | 🟡 v0.24 ride-along (PRD-E) |
| 4 | OpenX "XRPFi-CL Market-Maker Brain" lighthouse skill (paid skill, $0.05/query) | 36/45 | ~16h | 🟠 v0.25 |
| 5 | XRPL Lending Vault (XLS-65/66) × CL Position structured product | 35/45 | ~24h | 🟠 v0.25 (pending XLS-66 mainnet) |
| 6 | XRPFi Aggregator Hosted MCP server (paid) | 33/45 | ~30h | 🟠 v0.26 |
| 7 | StableSwap Issuer Liquidity Bootstrap-as-a-Service (BD-led, institutional ASP) | 32/45 | ~15h enterprise BD | 🟠 v0.26 |

---

## Play #1 — AMM v2 SwapClient + CL Position SDK + curve-aware routing

**The thesis:** the existing `XrplSwapClient` (`src/xrpl/swap.ts`) talks AMM v1 only. v0.24 ships a curve-aware `XrplAmmV2SwapClient` that enumerates every live pool per pair, simulates the swap on each, and picks the best realized post-fee output quality at the requested size. Plus a complete CL position SDK (`AMMDeposit` with tick range, `AMMWithdraw` by `NFTokenID`, `AMMCollectFees`).

**Concretely:**
- **`PRD-A`** asset registry + curve type system (~6h)
- **`PRD-B`** SwapClient + curve-aware routing (~12h)
- **`PRD-C`** CL position SDK + tick math (~14h)

**Why now:** AMM v2 mainnet activation expected Q3 2026. The window between now and activation is when the SDK can be **first on npm with curve-aware routing**, capturing developer mindshare before any competitor notices. After activation, capital efficiency on RLUSD/USDC (StableSwap) and XRP/RLUSD (CL) will rate-up by 50-100×, and any agent that doesn't speak v2 will be paying a stupid spread.

**Gstack scoring (3-letter scale: 0/1/2/3):**

| Frame | Score | Justification |
|---|---|---|
| 1. Cash flow > narrative | 3 | Public CL position dashboard from day 1 (per-position fees collected, IL, realized APR, rebalance count). Single number = "fees collected / API calls funded". |
| 2. Convergence | 3 | AMM v2 amendment + RLUSD ETF flow + RWA $3-6B trajectory + Wormhole NTT cross-chain RLUSD + XLS-65/66 mainnet vote = 5 simultaneous tailwinds. |
| 3. Only-X positioning | 3 | "the only agentic-payment SDK with AMM v2 curve-aware routing on XRPL." Literally true on day 1 of v0.24 npm publish. |
| 4. Leader in growing space | 3 | XRPL DEX volume = 1.7% of leaders today; AMM v2 + ETF flow + RWA wave will multiply 5-10×. n-payment is positioned as the canonical agentic infrastructure for that growth. |
| 5. Anti-establishment authenticity | 2 | n-payment is MIT, no VC, ships faster than VC-backed SDKs. Could score 3 if we add a public Substack walkthrough / open-call dev session. |
| 6. Reflexive loop | 3 | 6-stage loop (see §"Reflexive loop diagram" in [`05-gstack-15-frame-amm-v2-scorecard.md`](./05-gstack-15-frame-amm-v2-scorecard.md)). Every paid call → more RLUSD demand → more CL fees → more agents on n-payment. |
| 7. Macro context | 3 | XRP ETF $1.9B AUM in <30 days + RLUSD $275M weekly net inflow = once-per-decade macro setup. The product **must** ship before AMM v2 mainnet to capture it. |
| 8. Burden of proof | 3 | RLUSD on 6 chains (v0.22) + iUSD self-funding (v0.23) + AMM v2 first-mover (v0.24) — three back-to-back proofs in 30 days. Burden flips entirely to competitors. |
| 9. Tail optionality | 3 | If XRPL DEX volume re-rates 10× post-AMM-v2, CL-LP fees on n-payment-managed positions become a real revenue stream ($10K-100K/mo) at minimal additional engineering. |
| 10. Structural forcing | 3 | Once an agent is on `n-payment@0.24`, the curve-aware routing is a **silent default** — every payment routes through best curve automatically. Switching to a competitor SDK means giving up best-execution quality. |
| 11. Convenience moat | 3 | 4-line install vs ~600 LOC bare-metal alternative. 150× LOC reduction. |
| 12. Composability | 3 | Composes with v0.22 Wormhole NTT, v0.23 self-funding pattern, XLS-65 vault, XLS-66 lending (when shipping), Kinetic, OpenX, DIA oracle. 7 downstream products. |
| 13. Low-float / constrained surface | 3 | The constrained surface is "the only SDK with v2 curve-aware routing." Everything else (AMM v1, x402, MPP) is sprawl that already exists; this is the deepening of one specific surface. |
| 14. Rebalancing / attention rotation | 2 | XRPL is rotating-to in 2026 (RWA + RLUSD + ETF); could score 3 if we get a Substack / Bankless feature. |
| 15. Contrarian-defensible | 3 | Consensus says "XRPL is a payments chain not a DeFi chain." We violate this with shipped code on mainnet day 1. The reason matters: AMM v2 + RLUSD-as-stable + RWA wave structurally re-rates DEX volume. |

**Total: 43/45** — the highest score in the workspace.

---

## Play #2 — Self-funding agent CL-LP loop

**The thesis:** v0.23 introduced self-funding via lending yield (idle iUSD → Echelon). v0.24 ships the same shape via LP fees (idle RLUSD → CL position). The agent's API spend is offset by LP fees collected from XRPL-DEX flow. Net cost goes negative within 21 days at projected mainnet RLUSD/USDC volumes.

**Concretely:**
- **`PRD-D`** CL-LP self-funding treasury — extends `XrplTreasuryManager` with `mode: 'cl-lp'` (~12h)
- Auto-deposit idle RLUSD into target CL position (default RLUSD/USDC StableSwap pool with `STABLE` fee tier)
- Listen for tick-exit (oracle-driven via DIA, polled via `amm_info`)
- Auto-rebalance: when current tick exits range, withdraw + redeposit in a new range
- Auto-collect `AMMCollectFees` on debounced timer (every 30 minutes, mirroring sweep debounce pattern)
- Report realized APR vs IL via DIA oracle prices

**Why this is the killer move:**

The v0.23 self-funding loop on Initia uses **lending yield** (~5% APY on Echelon + esINIT VIP). v0.24's CL-LP loop uses **trading-fee yield** (30-300 bps APR on stable-stable pairs at the active tick).

Math (back-of-envelope):
- Assume an agent makes 1000 paid-MCP calls / month at $0.005 / call = **$5 / mo API spend**
- Idle treasury holds $50 RLUSD (modest)
- $50 in RLUSD/USDC StableSwap CL position at the peg-tick (1 bp fee tier, `Amplification=200`)
- Active LP capture rate at peg-tight CL = ~70% of pool fees on the active tick
- If the pool sees $1M / day in volume (aggressive but plausible if Ripple seeds it as Vet's tweet projects), 1 bp fees = $100 / day pool fees
- Active LP share on a $50 position = depends on total CL-LP TVL. If total active TVL = $500K, $50 = 0.01%, daily fee = $0.01.
- **Result: $0.01/day × 30 days = $0.30/mo fee earned vs $5/mo spent.** Net cost = -$4.70/mo. Loop is **negative-yield** for very small treasuries.

But scale up:
- $5K idle treasury → 1% of $500K TVL → $1/day → $30/mo. **Net cost = +$25/mo (loop fully self-funds for treasuries ≥ $5K).**
- $50K idle treasury (mid-tier agentic operator) → 10% of TVL → $10/day → $300/mo. **API spend on $0.005 / call covers 60K calls / mo.**
- $500K idle treasury (institutional operator) → 100% capture → $100/day → $3000/mo. **Fully self-funding for any reasonable agent workload.**

**The breakeven is small.** Plus the structural advantage compounds with AMM v2 RLUSD/USDC TVL growth — every dollar that flows into the StableSwap pool from Ripple/Doppler/Flare seeding is multiplicative for n-payment-managed positions.

**Gstack scoring:**

| Frame | Score | Justification |
|---|---|---|
| 1. Cash flow > narrative | 3 | "Fees collected this week" on the public dashboard, computed on-chain from `AMMCollectFees` events. |
| 2. Convergence | 3 | Self-funding pattern (v0.23) + AMM v2 (v0.24) + RLUSD stablecoin-of-record + DIA oracle live + XLS-65 vault hybrid mode. 5 factors. |
| 3. Only-X positioning | 3 | "The only agentic-payment SDK with a self-funding agent CL-LP loop." Literally true. |
| 4. Leader in growing space | 3 | "Self-funding agents" is the new vector for agentic-economy product positioning (rotating-to in 2026). |
| 5. Anti-establishment authenticity | 2 | Same as Play #1 — could score 3 with an open dev-stream walkthrough. |
| 6. Reflexive loop | 3 | "Idle treasury earns LP fees → fees offset API calls → agent runs more workloads → more workloads grow treasury → larger treasury earns more fees." 5-stage. |
| 7. Macro context | 3 | RLUSD inflow timing, AMM v2 timing, XRP ETF timing all aligned in Q3 2026. |
| 8. Burden of proof | 3 | A 21-day live demo (Pham's own bd-team operator → all BD AI-call routed through `n-payment@0.24` cl-lp mode) is the proof artifact. |
| 9. Tail optionality | 3 | If RLUSD/USDC StableSwap CL TVL hits $50M+ (Vet's institutional-unlock projection), n-payment-managed positions become structurally significant. |
| 10. Structural forcing | 3 | Once an agent is in cl-lp mode, switching back to lending-only (Aave, Echelon, etc.) means losing trading-fee-yield surface entirely. Trading fees are higher than lending yield on stables. |
| 11. Convenience moat | 3 | `mode: 'cl-lp'` flag in 1 line of config. The bare-metal alternative requires CL math, tick-math fixed-point, rebalance logic, fee collection — easily 400 LOC. |
| 12. Composability | 3 | Composes with `XLS-65 vault` (hybrid mode), `XLS-66 lending` (when shipping), Kinetic advisory, OpenX brain, DIA oracle. |
| 13. Low-float / constrained surface | 3 | The constrained surface is "the only agent CL-LP self-funding loop." |
| 14. Rebalancing / attention rotation | 2 | "Self-funding agents" is the right rotation-to category. Score 3 if we coin the phrase in Substack. |
| 15. Contrarian-defensible | 3 | Consensus: "agents shouldn't manage LP positions — too complex, too IL-prone." Counter: with peg-tight stable-stable CL on RLUSD/USDC at `STABLE` fee tier, IL is structurally near-zero and trading fees compound. The agent doesn't need to be smart; it needs to be present. |

**Total: 43/45** — tied with Play #1.

---

## Play #3 — Kinetic `/api/v2/agent/xrpfi-pools` paid endpoint

**The thesis:** today Kinetic's `/api/v2/agent/pools` (priced at $0.005/call) returns DeFiLlama-aggregated LP advisory. Once AMM v2 ships, RLUSD/USDC StableSwap and XRP/RLUSD CL are the highest-yielding new pools on the chain. Kinetic adds a premium endpoint at $0.01-0.05/call returning **AMM-v2-XRPL-specific advisory**:

- Best CL tick range for the next 7 days, computed from on-chain volatility + DIA oracle
- StableSwap amplification factor recommendation per pair (e.g. RLUSD/USDC: A=200; RLUSD/EURC: A=100)
- Bin spacing recommendation for binned pools (binStep ∈ {1, 5, 10, 25, 100})

The agent calls Kinetic to get advice, then uses n-payment v0.24 to execute. Two products earn x402 fees on every paid agent.

**Engineering: ~8h** (one new endpoint in `signal-backend/app/agent_api.py`, one new route config in `agent_main.py`, advisory math derived from existing `agent_engine.py` patterns).

**Gstack score: 38/45.** Strongest frames: convenience moat (3), leader-in-growing-space (3), composability (3), structural forcing (3 — the agent that buys advice will execute via the SDK that knows how to consume it). Weaker: cash-flow proof (2 — depends on AMM v2 mainnet activation timing), tail optionality (2 — modest revenue projection $50K/yr at 10K queries/day × $0.05 × 365).

**v0.24 fit:** ride-along, lands in `PRD-E`. The endpoint ships when n-payment v0.24 ships and Kinetic Day-30 GA-aligned.

---

## Play #4 — OpenX "XRPFi-CL Market-Maker Brain" lighthouse skill

**The thesis:** OpenX's brain marketplace launches the first paid lighthouse skill ($0.05/query): a long-running brain that:
- Tracks RLUSD/USDC + XRP/RLUSD on-chain (`amm_ticks` for liquidity depth, DIA oracle for prices)
- Maintains running stats: 24h volatility, expected fees per tick range, expected IL
- Returns: tick range recommendation + confidence interval + expected APY + amplification recommendation

The brain has cognitive memory (Walrus / MemWal — see [`../../openx/2026-06-04-memwal-openx-deep-integration/`](../../openx/2026-06-04-memwal-openx-deep-integration/)) so it remembers RLUSD volatility regime shifts (ETF inflow days, RWA-launch days) and adjusts recommendations across sessions.

**Composability:** brain returns recommendation → Kinetic surfaces it to user → n-payment executes via cl-lp mode → fee revenue flows back. Three-product loop.

**Engineering: ~16h** for the brain skill + Walrus persistence + Kinetic surface integration. Lands in v0.25 because the brain needs at least 30 days of training data after AMM v2 mainnet activation.

**Gstack score: 36/45.** Solid composability + structural forcing scores; weaker contrarian-defensible (brain advice is generic alpha; can't easily be "only-X" without lock-in).

**v0.24 fit:** **NOT v0.24 scope.** Articulated for v0.25 once AMM v2 has 30 days of mainnet data.

---

## Play #5 — XRPL Lending Vault (XLS-65/66) × CL Position structured product

**The thesis:** when XLS-65 + XLS-66 vote mainnet (expected mid-2026), n-payment can offer a structured product: deposit RLUSD into XLS-65 vault → vault funds split between XLS-66 lending (uncollateralized fixed-term) + AMM v2 CL-LP via a treasury policy.

The vault MPT shares can be claimed back / used as proof of LP across both protocols. **No competitor has both XLS-65/66 + AMM v2 + agentic SDK in the same package** because the vault primitives are XRPL-native and require dedicated XRPL engineering.

**Engineering: ~24h** (XLS-66 lending adapter + dual-mode treasury policy + structured-product UX in `XrplTreasuryManager`).

**Gstack score: 35/45.** Lower because tail-bet (Frame 9) is heavy — depends on XLS-66 mainnet timing.

**v0.24 fit:** **NOT v0.24 scope.** Articulated for v0.25, post-XLS-66 mainnet. Pre-positioned in v0.24 by ensuring `XrplTreasuryManager` already accepts a `mode: 'hybrid'` interface.

---

## Play #6 — XRPFi Aggregator Hosted MCP server (paid)

**The thesis:** hosted MCP server priced per-call at $0.01-0.10. Single endpoint: "give me best XRPFi position for $X RLUSD" → returns specific tx blob to sign. Routes across:

- XRPL AMM v1 (legacy fallback)
- AMM v2 (CL / StableSwap / Binned)
- Flare FXRP yield + perps
- Doppler XRPfi auto-compound vaults
- XLS-65 single-asset vaults
- XLS-66 lending (when shipping)

**One-stop XRPFi gateway as a paid hosted service.** Differs from the SDK in that it abstracts the chain choice + protocol choice entirely — the agent just sends RLUSD and gets back the optimal position.

**Engineering: ~30h** for the hosted MCP server + multi-protocol routing + tx blob signing + hosting infrastructure. Recurring infra cost.

**Gstack score: 33/45.** Convenience moat (3) + composability (3) high; structural forcing (2) lower because the gateway is replaceable; cash-flow proof (2) requires real volume.

**v0.24 fit:** **NOT v0.24 scope.** Articulated for v0.26 — needs both AMM v2 mainnet AND XLS-66 mainnet to be a complete product.

---

## Play #7 — StableSwap Issuer Liquidity Bootstrap-as-a-Service

**The thesis:** sell to token issuers (Ripple themselves, Ondo, Linqto, BlackRock-tokenized) a service that bootstraps StableSwap pools with optimal amplification + curated tick ranges + initial bin grid. Charge institutional ASP — **$25K-100K per pool seed**.

Each engagement includes:
- Curve-type recommendation (StableSwap A=100-500 for tightly pegged; CL for less pegged)
- Initial seeding of LP positions across optimal tick ranges
- 90-day monitoring + rebalance support

**BD-led, not pure SDK.** Out of scope for v0.24 ship; mention as v0.26 candidate when 5+ stable issuers have RLUSD/X StableSwap pools live.

**Gstack score: 32/45.** High institutional ASP + clear value (Frame 1 = 3); weaker on convenience moat (2) and rebalancing (2 — heavy custom work).

**v0.24 fit:** **NOT v0.24 scope.** Articulated for v0.26 enterprise BD playbook.

---

## v0.24 lock — Plays #1 + #2 (anchor + killer move) + #3 (Kinetic ride-along)

The v0.24 release ships:
- **Play #1 (anchor):** AMM v2 SwapClient + curve-aware routing + CL Position SDK — this is the foundation. Without it, nothing else works. Lands as PRDs A + B + C.
- **Play #2 (killer move):** Self-funding agent CL-LP loop — this is the differentiator. Same shape as v0.23 iUSD self-funding, repurposed for trading-fee yield. Lands as PRD-D.
- **Play #3 (ride-along):** Kinetic `/api/v2/agent/xrpfi-pools` paid endpoint — this is the cross-product distribution layer. Lands as PRD-E (alongside the demo).

Plays #4–#7 are articulated for v0.25 / v0.26. They are **listed in the v0.24 README** so that grant committees + partners see the full roadmap, but **not implemented in v0.24**.

---

## Reflexive loop diagram (the 6-stage loop the v0.24 release activates)

```
            ┌──────────────────────────────────────────────────────────────┐
            │                                                              │
            ▼                                                              │
1. Agent calls fetchWithPayment(url) on a paid MCP                          │
            │                                                              │
            ▼                                                              │
2. n-payment routes payment via best curve (AMM v2 SwapClient)              │
            │                                                              │
            ▼                                                              │
3. Idle RLUSD remains in cl-lp position earning fee yield                   │
            │                                                              │
            ▼                                                              │
4. Fee yield offsets next API call cost (auto-collected on debounced timer) │
            │                                                              │
            ▼                                                              │
5. Lower per-call cost → agent runs more workloads → more API volume        │
            │                                                              │
            ▼                                                              │
6. More agent volume → more RLUSD on XRPL → more StableSwap volume          │
            │                                                              │
            └──────────────► back to (3): more fee yield on same position   │
```

**Trigger:** first 100 agents on `n-payment@0.24` cl-lp mode.
**Brake:** AMM v2 amendment activation timing (mitigated by shipping against devnet).
**Forcing function:** once an agent is in cl-lp mode, the trading-fee yield is structurally higher than any lending-only alternative (Aave-USDC, Echelon-iUSD, Doppler-RLUSD-vault). Switching out means giving up best yield.

---

## Cross-product fit summary

| Product | v0.24 contribution | Revenue impact | Strategic value |
|---|---|---|---|
| **n-payment** (this release) | New chain capability + new self-funding pattern | Direct: $0 (SDK is free) but enables x402 paid-MCP ecosystem on XRPL | Establishes "the only" claim that compounds across v0.21-v0.24 thesis |
| **Kinetic** (signal-backend) | New paid endpoint `/api/v2/agent/xrpfi-pools` at $0.01-0.05/call | $50K/yr at 10K queries/day baseline; scales with AMM v2 TVL growth | First-and-only XRPL AMM v2 advisory endpoint; lighthouse for paid LP advisory category |
| **OpenX** (fhe-ai-context) | Future paid skill `XRPFi-CL-MM Brain` ($0.05/query) | $50-150K/yr in v0.25 | Cognitive memory training ground (RLUSD volatility regimes, RWA-launch effects, ETF flow correlations) |
| **bd-team** (operator) | Lighthouse customer #1 — every Pham BD AI call routed through n-payment cl-lp mode | Demonstrates self-funding loop with real money | Substack #6 narrative + Bankless / The Block feature opportunity |

The full cross-product story: **AMM v2 routes payments efficiently (n-payment), Kinetic advises on the best curve to use, OpenX remembers what worked across regimes, and bd-team is the lighthouse customer that runs all three in production with public dashboards.** Four products converge on a single signal (XLS-547 amendment) within 60 days.
