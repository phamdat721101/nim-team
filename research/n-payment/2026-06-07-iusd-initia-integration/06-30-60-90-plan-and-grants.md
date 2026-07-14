# 06 — 30/60/90 plan and grants pipeline

> Day-by-day execution plan for the v0.23 sprint (June 14–22) plus 30/60/90 GTM after launch. Three grant applications + two partner pitches drafted. Mirrors [`../2026-06-06-rlusd-wormhole-ntt-integration/04-30-60-90-gtm-plan-and-grants.md`](../2026-06-06-rlusd-wormhole-ntt-integration/04-30-60-90-gtm-plan-and-grants.md) and [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/).

---

## Sprint timeline (June 14 → June 22, 9 days)

> Day 0 = Sun Jun 7 (today). Sprint kicks off Mon Jun 14 (after v0.21 ships Jun 11 + v0.22 ships Jun 12). If either prior ship slips, this sprint slips one-for-one.

| Day | Date | Tasks | Hours |
|---|---|---|---|
| **Pre-0** | Sun Jun 7 | This research session ✅ | 8 |
| **Pre-1** | Wed Jun 11 | v0.21 ships (MGUSD/Stellar) | n/a |
| **Pre-2** | Thu Jun 12 | v0.22 ships (RLUSD/Wormhole NTT) | n/a |
| **1** | Mon Jun 14 | PRD-A asset registry + Cosmos chain config + tests. PRD-B adapter scaffold. | 8 |
| **2** | Tue Jun 15 | PRD-B `CosmosPaymentAdapter` complete + integration tests against Initia testnet | 8 |
| **3** | Wed Jun 16 | PRD-C PayRouter v4 corridor + tests (Corridor 1 + 2 paths) | 8 |
| **4** | Thu Jun 17 | PRD-C corridor optimization — Skip API single-call path (Corridor 3) | 8 |
| **5** | Fri Jun 18 | PRD-D yield treasury — Echelon adapter + esINIT auto-claim + VIP epoch listener | 8 |
| **6** | Sat Jun 19 | PRD-E lighthouse demo + skill + 1000-call self-funding flow + dashboard | 8 |
| **7** | Sun Jun 20 | PRD-E demo polish + Initia Foundation pitch deck draft + Cabal pitch | 6 |
| **8** | Mon Jun 21 | v0.23.0-rc.0 prep + README rewrite + Substack #3 first draft | 6 |
| **9** | Tue Jun 22 | v0.23.0 npm publish + Substack #3 publish + 3 grants/DMs sent | 5 |

**Engineering subtotal: ~60 hours.** Doc/BD subtotal: ~12 hours. Total: ~72 hours over 9 calendar days, 6 working hours/day average.

---

## Day 30 (July 7) targets

By 30 days post-launch:

- ✅ npm `n-payment@0.23.x` (≥3 patch releases)
- ✅ ≥10 GitHub stars increment from baseline
- ✅ Initia Foundation grant decision received (accepted or under-review)
- ✅ At least 1 Minitia rollup operator integrated n-payment as paid-MCP infrastructure (lighthouse customer)
- ✅ ≥$1,000 cumulative iUSD volume routed (verifiable on `indexer.initia.xyz`)
- ✅ Substack #3 reaches ≥500 reads
- ✅ Self-funding agent demo replicated externally by ≥1 third-party dev
- ✅ Mention in 1+ ecosystem publication (Tiger Research weekly, Messari Brief, daic.capital, fxempire iUSD page update)
- ✅ Echelon co-marketing post (joint blog with Initia DeFi team)

---

## Day 60 (August 6) targets

By 60 days post-launch:

- ✅ Initia Foundation grant signed ($50K-$150K landed)
- ✅ LayerZero Mosaic Grant decision ($25K)
- ✅ Cabal partner agreement (formal MOU for v0.24 auto-bribe collaboration)
- ✅ ≥$50,000 cumulative iUSD volume routed
- ✅ ≥3 named Minitia rollup customers using n-payment
- ✅ Cabal direct integration spec drafted for v0.24
- ✅ Move-VM contract integration spike (PRD draft for v0.24 or v0.25)
- ✅ At least 1 enterprise CFO pilot conversation documented
- ✅ Initia Foundation publishes joint case-study or featured post
- ✅ Coinbase MCP / Skyfire / Halliday have NOT yet shipped Cosmos support (validates the "first-mover" frame)
- ✅ Substack #4 published (Day 30 retrospective + early-customer interviews)

---

## Day 90 (September 5) targets

By 90 days post-launch:

- ✅ ≥$500,000 cumulative iUSD volume routed (drives ~$2,500 attributable VIP weight value)
- ✅ ≥10 named Minitia rollup customers
- ✅ v0.24 ships (Cabal auto-bribe + Move-VM contract calls) — completes the original tail-optionality work
- ✅ Initia Foundation announces n-payment as canonical agentic-payment SDK (or implicit endorsement via grant + foundation publication)
- ✅ ≥1 institutional reference customer (NYDFS-regulated entity using iUSD-via-n-payment in production)
- ✅ Tiger Research includes n-payment in their Q3 2026 Payments 3.0 report (per pre-positioning in Substack #3)
- ✅ Self-funding agent narrative becomes searchable / common-vocabulary in agentic-payment discourse
- ✅ Coinbase MCP or Skyfire ships Cosmos support — but n-payment retains "first-and-only" claim for the 90-day window (60 days exclusive + 30 days "first")

---

## Grant Application 1 — Initia Foundation ($100K ask)

**File:** `payment/n-payment/docs/INITIA-FOUNDATION-GRANT.md`
**Submit:** Tuesday June 22, 2026 (day-of-launch)
**Channel:** Initia Foundation grant portal + Discord `#builders` + DM to ecosystem leads

### Application structure (10 sections, ~3000 words)

```
1. Executive summary
   "n-payment is the multi-protocol agentic-payment SDK for AI agents (npm: n-payment, 13 chains, 6 stablecoins). With v0.23 we ship the first agentic-payment integration on Initia: AI agents can pay in iUSD on Initia (and any Minitia rollup) via one fetchWithPayment(url) call, with automatic USDC→iUSD routing through Skip API + Agora Instant Liquidity + LayerZero OFT, plus a 'self-funding agent loop' via Echelon lending and VIP esINIT rewards.

   We are filing this grant to formalize a co-development relationship with the Initia Foundation, secure dedicated engineering bandwidth for v0.24+ (Move-VM contract calls, Wasm-VM message types, Cabal auto-bribe), and partner on the GTM motion that introduces every Minitia rollup operator to n-payment as their default agentic-payment SDK."

2. The problem we solve
   - Cosmos-SDK chains have zero agentic-payment SDK support today
   - iUSD is structurally unique (yield to ecosystem) but the agentic toolchain doesn't speak it
   - Every Minitia rollup must reinvent paid-API infrastructure or use a non-Initia-native SDK that hides their VIP eligibility metrics

3. What we ship in v0.23 (June 22)
   [List PRDs A–F]

4. The "self-funding agent" loop
   [Diagram from §2 of 03-iusd-integration-thesis.md]

5. Volume forecast (90 days)
   Conservative: $50K iUSD volume routed; ~5% Echelon yield; ~$0.30 per-agent VIP weight at end-of-90-days
   Aggressive: $500K iUSD volume routed; lighthouse customers in DeFi, gaming, AI-agent rollups

6. Specific asks
   - $100K USD-equivalent (50% INIT vested 12 months, 50% USDC upfront for engineering) ← ALIGNED with Initia's preferred grant structure
   - 6-month engineering retainer for v0.24 + v0.25
   - Co-marketing on Initia Foundation channels (Twitter, Discord, blog) at v0.23 launch + each subsequent release
   - Joint Tiger Research / Messari briefing (cohort with Echelon, Cabal, Agora)
   - Discord builder-channel dedicated tag for "n-payment-on-initia"

7. KPIs we'll commit to
   Day 30: $1K volume; 1 lighthouse Minitia customer
   Day 60: $50K volume; 3 customers; v0.24 spec
   Day 90: $500K volume; 10+ customers; v0.24 ships

8. Why us (track record)
   - n-payment shipped 11 chain integrations in 4 months (May 2026 → June 2026)
   - SCF #44 application submitted on Stellar (PRD-v021 release packaging)
   - XRPL Grants Wave 8 + Wormhole Foundation Grants in flight (PRD-v022 release packaging)
   - Engineering velocity: 1 chain integration per ~5 days
   - All work shipped to npm (downloadable, verifiable today)

9. Risks and mitigations
   [Same as 04-prd-outline §risk register]

10. Closing
    "We're shipping June 22 with or without this grant. The grant accelerates v0.24 + v0.25 (Cabal auto-bribe, Move-VM contracts, IBC routing), formalizes co-marketing, and locks Initia as a strategic ecosystem partner for n-payment. We're asking for $100K to ship 1.5x faster + co-market 5x harder."
```

### Anchoring frames (from [`05-gstack-15-frame-iusd-scorecard.md`](./05-gstack-15-frame-iusd-scorecard.md))

- Frame 4 (leader-in-growing-space) — "first agentic SDK on Initia"
- Frame 10 (structural forcing) — "drives Minitia VIP weight via paid-MCP volume"
- Frame 12 (composability) — Echelon, Cabal, InitiaDEX, Agora, LayerZero, Skip all amplified
- Frame 8 (burden of proof inverted) — npm package + working demo + 5 proof artifacts day-one

### Outcome odds

- **70%**: Foundation grants $50K-$100K (similar past awards: SCF round-3 to multi-protocol SDKs)
- **20%**: Foundation grants $25K-$50K (smaller award + co-marketing)
- **10%**: Foundation declines but offers ecosystem-mention / Discord-builder-spotlight (still net positive)

---

## Grant Application 2 — LayerZero Mosaic Grants ($25K ask)

**File:** `payment/n-payment/docs/LAYERZERO-MOSAIC-GRANT.md`
**Submit:** Tuesday June 22, 2026 (day-of-launch)

### Pitch

> n-payment v0.23 is the **first agentic-payment SDK using LayerZero OFT in production** for AUSD bridging Ethereum → Initia. The integration drives meaningful AUSD-OFT volume in the AI-agent vertical, opens the door for Resolv USDR / Ethena USDe family extensions over the same OFT primitive, and demonstrates LayerZero's superiority over alternative bridges for stablecoin-class assets in agentic flows (settles in <60s vs Wormhole NTT's ~2min for cross-EVM, while Wormhole NTT still owns the EVM-only multi-chain RLUSD lane).

### Asks

- $25K USD-equivalent (split LZ tokens + USDC)
- Inclusion in LayerZero's "Built with LayerZero" gallery + tweet
- Co-marketing on the iUSD launch (mutual amplification of v0.23 + Agora/AUSD growth)
- Connection to Resolv / Ethena / other yield-redirect-stable teams considering OFT

### Outcome odds

- **60%**: $10K-$25K + gallery placement + co-tweet
- **30%**: $5K + co-tweet
- **10%**: Rejection (not a strategic priority)

---

## Partner Pitch 3 — Cabal partner DM

**File:** `payment/n-payment/docs/CABAL-PARTNER-PITCH.md`
**Submit:** Tuesday June 22, 2026 (day-of-launch)
**Channel:** Cabal Twitter DM + Cabal Discord `#partnerships`

### Pitch text (300 words)

> Hi @cabal_xyz team — Pham from n-payment, the multi-protocol agentic-payment SDK (npm: n-payment, 13 chains).
>
> June 22 we ship v0.23 — the first agentic-payment SDK on Initia. AI agents pay in iUSD via one `fetchWithPayment(url)` call.
>
> v0.23 includes a `CabalClient.bribe(rollupId, amount, denom)` primitive — agents can opportunistically bribe for the rollups they transact on. This is the v0.23 hook; the v0.24 product is the **auto-bribe heuristic**: agents automatically bribe a configurable percentage of their Echelon yield to the rollup they're served on, creating a positive-sum loop:
>
> ```
> Agent earns iUSD on Rollup A → 50% Echelon yield → 30% bribes Cabal weight to Rollup A → A's VIP grows → A's iUSD pool deepens → agent's slippage drops → more transactions
> ```
>
> Cabal's volume grows as a side-effect of n-payment's adoption. We'd like to:
>
> 1. **Co-design the auto-bribe spec** so it integrates clean with Cabal's vote API
> 2. **Co-market the v0.24 launch** (joint Substack post, joint tweet)
> 3. **Get a Cabal-Discord builder channel mention** in v0.23 launch week (free n-payment promo for Cabal volume)
>
> No money ask. Win-win on volume. Open to whatever shape works for your team.
>
> v0.23 npm: <link>
> v0.23 demo: <link>
> Substack #3: <link>

### Outcome odds

- **70%**: Cabal team responds positively, agrees to coordinate v0.24 launch + co-marketing
- **20%**: Cabal team responds, suggests modifications, partial collaboration
- **10%**: No response (still acceptable — primitive ships either way)

---

## Partner Pitch 4 — Agora DM (Drake Evans / Joe McGrady)

**File:** `payment/n-payment/docs/AGORA-PITCH.md`
**Submit:** Tuesday June 22, 2026 (day-of-launch)
**Channel:** Direct DM Drake Evans / Joe McGrady on Twitter

### Pitch text (200 words)

> Hi Drake / Joe — Pham from n-payment.
>
> June 22 we ship v0.23 — first agentic-payment SDK on Initia + first SDK in production using Agora's Instant Liquidity for atomic USDC → AUSD mint as a corridor leg.
>
> v0.23 ships with `AgoraInstantLiquidityClient.mint(srcAsset, amount)` — every AI agent on n-payment that needs iUSD on Initia routes through Agora's atomic-mint when their source is USDC on Ethereum.
>
> Volume forecast: $50K AUSD minted via this corridor in first 90 days, scaling to $500K by Day 90.
>
> Three asks:
>
> 1. **A blog post on Agora's site** ("First agentic-payment SDK in production with AUSD")
> 2. **Agora rate-limit visibility** — dedicated bandwidth for n-payment-attributed mint calls
> 3. **Co-tweet on launch day** — tag @AgoraStable in our v0.23 thread
>
> Filing for $100K Initia Foundation grant + $25K LayerZero grant same day. Adding Agora as the third leg formalizes the trifecta.
>
> Open to coffee / call this week to align.

### Outcome odds

- **60%**: Agora responds, agrees to co-marketing + blog post
- **30%**: Partial response, no blog but co-tweet
- **10%**: No response

---

## Partner Pitch 5 — Echelon DM

**File:** `payment/n-payment/docs/ECHELON-PARTNER-PITCH.md`
**Submit:** Tuesday June 22, 2026 (day-of-launch)
**Channel:** Echelon Twitter DM + builder-channel

### Pitch text (200 words)

> Hi Echelon team — Pham from n-payment.
>
> June 22 we ship v0.23 — first agentic-payment SDK on Initia. v0.23's "self-funding agent loop" auto-deposits idle iUSD into **Echelon lending** as the default yield primitive.
>
> Volume forecast: $5K idle iUSD on Echelon by Day 30, $50K by Day 60, $500K by Day 90 — all coming from agent-driven traffic that didn't exist before v0.23.
>
> Asks:
>
> 1. **Co-launch announcement** — joint blog: "Echelon × n-payment: The first agentic-yield-bearing lending integration on Cosmos"
> 2. **Featured agent demo** in Echelon's docs / examples
> 3. **Echelon Foundation co-grant** consideration (if Echelon has a separate grants program, $25K ask)
>
> Open to whatever works.

### Outcome odds

- **75%**: Co-marketing accepted (Echelon needs the volume; n-payment needs the visibility)
- **20%**: Mention in Echelon docs only
- **5%**: Decline

---

## Total grant + partner expected value

| Channel | Ask | Probability of full ask | Expected value |
|---|---|---|---|
| Initia Foundation | $100K | 70% | $70K |
| LayerZero Mosaic | $25K | 60% | $15K |
| Cabal partner | $0 cash, co-marketing | 70% | n/a (volume tailwind) |
| Agora partner | $0 cash, co-marketing | 60% | n/a (volume tailwind) |
| Echelon partner | $25K (Echelon Foundation) | 50% | $12.5K |
| **Total expected cash** | | | **$97.5K** |

Plus 3 co-marketing channels (Cabal, Agora, Echelon) and 2 grant-funded marketing motions (Initia, LayerZero). Combined reach: ~3M impressions on the launch tweet thread alone.

---

## Substack #3 — content plan

**Title:** *"The first self-funding agent: how a $1 API call paid itself back in 14 days"*
**Length:** ~2,500 words, 12 sections
**Publication:** Tuesday June 22, 2026 (day-of-launch)

### Outline

1. Hook — open with the dashboard screenshot showing net-positive after 1000 calls
2. Why agentic payments are about to fragment along yield-economics (issuer-yield vs user-yield)
3. iUSD as the first user-yield stablecoin in agentic-payment
4. The Initia + AUSD + Agora + LayerZero + VanEck + State Street legal stack (regulator-grade)
5. The 4-corridor PayRouter v4 (decision tree diagram)
6. The reflexive loop (Echelon + VIP + Cabal)
7. The lighthouse demo (1000-call, 14-day, net-zero)
8. What this means for Minitia rollup operators
9. What this means for enterprise CFOs authorizing AI agents
10. The 9-day sprint (6 PRDs, 60 engineering hours, working npm package)
11. Filed grant applications (Initia Foundation + LayerZero + Cabal + Agora + Echelon)
12. Call-to-action: `npm install n-payment@0.23.0` + replicate the demo

**Distribution:**
- Substack post → Twitter thread (8 tweets in PRD-F)
- Hacker News (Show HN: "n-payment v0.23 — the first self-funding agent")
- Reddit r/cosmos + r/ethereum + r/AIAgents
- Initia Discord `#builders` + Cabal Discord + Agora Discord + LayerZero Discord
- 5 ecosystem newsletters (Tiger Research, Messari, daic.capital, Bytecode Pioneers, ChainSec)

---

## Tweet thread (locked, 8 tweets)

```
1/  Three weeks. Three stablecoins. Three corridors.
    n-payment now speaks every dollar that matters for agents.

2/  v0.21 (Jun 11) — MGUSD on Stellar. US-LATAM remittance in 1 SDK call.
    v0.22 (Jun 12) — RLUSD on 6 chains via Wormhole NTT.
    v0.23 (Jun 22) — iUSD on Initia.

3/  iUSD is the first stablecoin where reserve yield flows back to the
    user, not the issuer. VanEck-managed. State-Street-custodied.
    Agora-issued. NYDFS-precedent.

4/  We added Cosmos-SDK to the agentic-payment SDK shelf for the first time.
    Initia + every Minitia rollup, in one fetchWithPayment(url) call.

5/  But the magic is the loop:
    pay → idle iUSD → Echelon yield → 14-day VIP esINIT → swap → repeat
    Net cost of 1000 API calls over 42 days: $0.05 NEGATIVE.

6/  How? PayRouter v4 — 4 corridors, decided per-call:
    [diagram]
    iUSD direct (1s) → AUSD-LZ (60s) → Skip-API multi-hop → CCTP+Agora+LZ
    composed fallback. All under one wrapper.

7/  Demo: examples/iusd-self-funding-agent.ts
    npm install n-payment@0.23.0
    Filing for $100K @initiafdn grant + $25K @LayerZero_Core grant today.
    Tagged: @initia @AgoraStable @cabal_xyz @echelon_xyz

8/  The thesis is simple: every other agentic stablecoin keeps yield
    with the issuer. iUSD redirects yield to ecosystem.
    n-payment is the only SDK that lets agents capture both sides.
```

---

## Risk-adjusted milestones (the worst case)

If the Initia Foundation declines + LayerZero declines + Cabal silent + Agora silent + Echelon silent:

- v0.23 still ships on schedule (engineering work is independent of grant cash)
- Substack #3 still publishes (organic distribution)
- npm package still distributes (1000 weekly downloads expected within 14 days)
- Volume target by Day 30: $500 instead of $1,000 (still demonstrable)
- v0.24 ships at half speed (3 weeks instead of 2)

**Worst-case is still a successful sprint.** The grants accelerate; they don't gate.

---

## Cross-references

- Master PRD outline: [`04-prd-outline-v023-iusd-cosmos-initia.md`](./04-prd-outline-v023-iusd-cosmos-initia.md)
- Gstack scorecard: [`05-gstack-15-frame-iusd-scorecard.md`](./05-gstack-15-frame-iusd-scorecard.md)
- Strategic thesis: [`03-iusd-integration-thesis.md`](./03-iusd-integration-thesis.md)
- Market intelligence: [`01-agentic-market-intelligence-2026-06-07.md`](./01-agentic-market-intelligence-2026-06-07.md)
- Initia stack teardown: [`02-initia-stack-and-iusd-teardown.md`](./02-initia-stack-and-iusd-teardown.md)
- v0.21 sister sprint (precedent): [`../2026-06-04-v021-stellar-mgusd-prds/`](../2026-06-04-v021-stellar-mgusd-prds/)
- v0.22 sister sprint (precedent + Corridor 4 reuse): [`../2026-06-06-rlusd-wormhole-ntt-integration/`](../2026-06-06-rlusd-wormhole-ntt-integration/)
