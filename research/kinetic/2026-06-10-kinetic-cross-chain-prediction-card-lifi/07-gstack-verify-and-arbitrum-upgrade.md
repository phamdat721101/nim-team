# 07 — Gstack Verify-and-Update: Arbitrum Origin-Chain Upgrade

**Generated:** 2026-06-10 (post-PRD-package decision)
**Method:** Re-apply the Gstack 15-frame methodology to the v3 plan after the explicit decision to use **Arbitrum** as the demo / lighthouse origin chain instead of Base.

---

## Why Arbitrum, not Base

| Dimension | Base | Arbitrum |
|---|---|---|
| L2 TVL rank (June 2026) | #2 | **#1** |
| Native USDC | yes (`0x833589fc…`) | **yes** (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`) |
| Aave V4 deployment | yes | **yes — largest pool** (matches Frax cross-product session) |
| LiFi route depth | wide | **wider** (more solver participation) |
| Foundation grant program | Coinbase / Base, smaller pool | **Arbitrum Foundation STIP / GovHack — active rolling rounds** |
| Existing n-payment chain | `arbitrum-sepolia` only | **`arbitrum-sepolia` only** (mainnet entry will be added in v0.27) |
| Demo audience | Base ecosystem | **Arbitrum ecosystem** (larger active-trader user base for prediction-card UX) |
| Cross-product compounding | n-payment v0.25 Celo | **n-payment v0.26 Frax — frxUSD largest stablecoin in Aave V4 on Arbitrum** |

Arbitrum is the **larger TAM** + **deeper LiFi liquidity** + **better grant alignment** (Arbitrum Foundation specifically funds agentic-DeFi reference implementations) + **direct compounding with our v0.26 Frax integration** (which itself targets Aave V4 on Arbitrum).

**Verdict:** Arbitrum is the correct lighthouse origin chain. The contract is chain-agnostic (LiFi handles the route), so this is a **demo/copy/UX choice**, not a code change to the executor.

---

## Per-frame Gstack delta scorecard (Δ from prior 04 file)

Reading: `Frame — prior score → new score = delta`

### F1 — Cash flow > narrative · 3 → 3 (no change)

Per-swipe margin and B2B `/somnia-api/lifi-quote` margin are unchanged. **But** the grant pipeline changes: replace generic mention with **Arbitrum Foundation STIP** ($25-100K rolling) and **GovHack ecosystem grants** as named slots in the Day 31-90 BD plan.

### F2 — Convergence · 3 → 3 (reinforced)

Adds 2 new converging signals: (1) Arbitrum's #1-L2-TVL position; (2) Arbitrum is the chain where **our own n-payment v0.26 frxUSD + Aave V4 yield-streaming work lands** — meaning a single user holding frxUSD on Arbitrum can earn yield while their swipe stake is in flight via LiFi.

### F3 — Asymmetric "only X" · 3 → 3 (refined)

The three "first-and-only" claims hold verbatim. **Refinement:** claim 1 becomes *"the only DeFi agentic on Somnia where a user holding USDC or frxUSD on Arbitrum can swipe a prophecy card with one signature"* — Arbitrum specificity tightens the marketable claim.

### F4 — Leader-in-growing-space · 3 → 3 (TAM expanded)

Arbitrum has more active DeFi users than Base in 2026. The "leader-in-growing-space" claim now rides a larger pool of potential users. **Same score, larger surface.**

### F5 — Anti-establishment authenticity · 2 → 2 (no change)

Arbitrum is establishment-coded same as Base. Frame ceiling unchanged (capped at 2/3 by partner-driven nature; F5 reaches 3/3 only via open-source contribution + LiFi For Agents docs reference status, planned for Day 60).

### F6 — Reflexive loop · 3 → 3 (deepened)

The reflexive loop now explicitly composes with the Frax v0.26 sfrxUSD stake — **agent's stake earns Aave V4 T-bill yield while waiting for the LiFi Solver to deliver** → swipe → bet. That's an *extra* compounding step (yield-on-idle-stake) the Base version lacked.

### F7 — Burden of proof inverted · 3 → 3 (sharper)

After v3, every other agentic prediction-card product on Somnia must explain why their swipe UX is not chain-abstract on the largest L2. **Same frame, tighter critique target.**

### F8 — Tail optionality · 3 → 3 (added option)

Adds **Arbitrum Foundation STIP grant** to the tail list (medium probability $25-100K). Full tail list now: Dreamathon Cohort 2 ($20K) + Cracked Labs in-kind + LiFi Foundation ($10-50K) + Somnia DevRel co-marketing + B2B integrators + **Arbitrum Foundation STIP ($25-100K)**. Six tails (was 5).

### F9 — Structural forcing · 3 → 3 (no change)

Same forcing dates: Aug 31 Dreamathon deadline, Jul 3 v2 mainnet, Somnia × LiFi 30-day partnership window.

### F10 — Convenience moat · 3 → 3 (sharper)

Convenience pitch is now: *"npm install kinetic-ui + 5-line config = embed cross-chain prediction-card swipe on any Arbitrum dApp."* The largest L2 audience makes the pitch land harder.

### F11 — Composability · 3 → 3 (compounding)

Composes with: v2 Somnia-Native Edition, KineticProphecyBridge, **n-payment v0.25 Celo (USDC fee abstraction)**, **n-payment v0.26 Frax (frxUSD on Aave V4 Arbitrum)** — three cross-product compose-points instead of two.

### F12 — Contrarian-defensible · 3 → 3 (no change)

Same defense: LiFi alone routes funds; only the executor performs atomic 3-step composition.

### F13 — Low-float (developer attention) · 2 → 2 (no change)

Somnia ecosystem developer pool unchanged.

### F14 — Rebalancing · 3 → 3 (no change)

Same arc.

---

## Aggregate

| Metric | Prior (Base) | New (Arbitrum) |
|---|---:|---:|
| Total Gstack | **40 / 42** | **40 / 42** |
| Frames at 3/3 | 12 | 12 |
| Frames at 2/3 | 2 (F5, F13) | 2 (F5, F13) |
| Frames at 1/3 | 0 | 0 |
| Tail options | 5 | **6** (added Arbitrum Foundation STIP) |
| Cross-product compose-points | 2 | **3** (added Frax v0.26 Aave V4 on Arbitrum) |

**Score is stable at 40/42; surface area expanded** (more grants, more composability, larger TAM). The Arbitrum decision strictly improves the plan without lowering any frame.

---

## Verification of architectural soundness (Gstack pre-mortem snapshot)

### Tigers (real risks)

1. **LiFi Solver delivery latency on Somnia could exceed 90s** in early days. Mitigation: ship retry path + refund-to-origin in v3.1 patch (already planned in PRD-B).
2. **Arbitrum gas spikes during L2 congestion windows** could increase user-side cost. Mitigation: surface "fastest / cheapest / safest" preview before swipe (PRD-E) so user picks the route they want.
3. **Prophecy.social market deadlines vs. LiFi delivery time** — if a market closes during the bridge (~30-90s), the swipe is stranded. Mitigation: PRD-D adds a `min_deadline_buffer_minutes = 5` filter so we only show cards with > 5 min runway when displaying to a cross-chain user.

### Paper Tigers (overblown concerns)

1. *"What if Arbitrum loses its #1-L2 spot?"* — The contract is chain-agnostic. We can swap origin-chain demos in 1 hour.
2. *"What if Somnia mainnet has issues?"* — We're already on testnet 50312 fallback; v3 ships with both chains supported.
3. *"What if Frax's Arbitrum frxUSD adoption stalls?"* — frxUSD is optional; the executor accepts USDC + frxUSD + USDC.e identically.

### Elephants (unspoken worries)

1. **Are users actually willing to swipe a $1-5 stake from another chain?** Validation: the value-prop is "convenience, not new utility." Today's users *are* swiping; we're removing friction, not asking for new behavior. Day-30 metric (≥100 cross-chain swipes) is the falsification test.
2. **Will LiFi DevRel actually warm-respond?** Ladder is 3-rung; rung-1 acknowledgment alone is success. Rung-3 grant is bonus.
3. **Does the Dreamathon Cohort 2 panel value cross-chain over native?** Mitigation: application emphasizes *both* — native via Prophecy bridge AND cross-chain UX via LiFi. Two reasons-to-fund instead of one.

---

## What changed in the plan (concrete diffs)

| Field | Was | Now |
|---|---|---|
| Demo origin chain | Base mainnet (chainId 8453) | **Arbitrum mainnet (chainId 42161)** |
| Demo USDC source | `0x833589fcd6edb6e08f4c7c32d4f71b54bda02913` (Base) | **`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`** (Arbitrum native USDC) |
| Day-30 success criteria — origin chains | "≥10 origin chains" | "≥10 origin chains, **Arbitrum is lighthouse**, ≥50% of cross-chain volume from Arbitrum first 30 days" |
| Tail list | 5 grants | **6** grants (added Arbitrum Foundation STIP) |
| Cross-product compose | 2 plays | **3** (added Frax v0.26 Aave V4 yield on Arbitrum) |
| Substack #2 angle | "USDC on Base" | **"USDC or frxUSD on Arbitrum"** (deepens cross-product narrative) |

The contract code itself is **unchanged** — `PredictionCardLiFiExecutor.sol` is destination-side only and chain-agnostic. The diff is in:
- demo scripts
- frontend default chain
- BD pitch language
- target grant pipeline

---

## Verification verdict

> **The v3 plan, with the Base → Arbitrum upgrade, scores Gstack 40/42 (unchanged) but expands the surface area: more grants, more composability with Frax v0.26 + n-payment v0.25, larger origin-chain TAM. No frame is degraded. The architecture is sound. PRD package proceeds as planned with the Arbitrum-targeted demo and BD copy.**

Engineering PRDs (Master + A through F) live in `/Users/phamdat/initia/signal/docs/PRDs/v3-cross-chain-prediction-card/` per workspace convention (engineering specs in product repos, BD substrate in `bd-team/research/`).

Sprint window unchanged: **Jul 9 → Jul 17 2026** (8 days, ~46 hours).
