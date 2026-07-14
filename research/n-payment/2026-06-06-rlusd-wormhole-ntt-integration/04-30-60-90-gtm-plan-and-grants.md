# 04 — 30/60/90 GTM Plan + Grant Applications

**Target:** make n-payment **the canonical agentic-payment SDK for RLUSD** within 90 days, riding the Ripple × Wormhole convergence wave that started June 4, 2026.
**Owner:** Pham (BD/builder, solo)
**Capital efficiency target:** $0 spent ad/marketing; all distribution via owned channels (Substack, X, GitHub, npm) + co-marketing leverage from Ripple/Wormhole/Stellar tags.

---

## North-star metric

**RLUSD-volume routed through n-payment** — measured by indexer reading `XrplAdapter` + `WormholeNttAdapter` + `MorphX402Adapter` + `Stellar*Adapter` event logs, filtered to `asset === 'RLUSD'`.

| Day | Volume target | Rationale |
|---|---|---|
| 30 | $5,000 (RLUSD) | 1-2 lighthouse devs piloting; majority XRPL-native |
| 60 | $50,000 | 5-10 paid-MCP servers using v0.22; Substack drives 200+ npm installs/mo |
| 90 | $250,000 | First "RLUSD-only paid-MCP" lighthouse customer; XRPL Grants Wave 8 funded |

Secondary metric: **% of all "RLUSD agent payments" globally that flow through n-payment.** Today: 0%. Day 30: ~80% (since we're the only SDK speaking RLUSD agentic). Day 90: ~50% (Coinbase responds with AgentKit v4 multi-asset). **Defending 50% by day 90 IS the win.**

---

## Days 1–30 (Jun 6 → Jul 6)

### Build (engineering)

| Day | Deliverable |
|---|---|
| Sat 6 (today) | This research package + 6 PRDs in `payment/n-payment/docs/` |
| Sun 7 | PRD-A multichain registry + RLUSD_NTT_DEPLOYMENTS + tests |
| Mon 8 | PRD-B WormholeNttClient + adapter (Day 1) |
| Tue 9 | PRD-B WormholeNttClient + adapter (Day 2) — testnet integration test green |
| Wed 10 | PRD-C PayRouter v3 corridor + tests |
| Thu 11 | **v0.21.0 ships** (Stellar/MGUSD per existing PRDs) → SCF #44 application updated |
| Fri 12 | PRD-D RLUSD-as-x402-asset + PRD-E example/skill + **v0.22.0 ships** + Substack #2 |
| Sat 13 | XRPL Grants + Wormhole Grants + RippleX BD DM. **v0.22 hot-window peak** |
| Sun 14 | Day-of-recovery |
| Week 3 (Mon 15 → Sun 21) | Bug-fix sprint based on v0.22 telemetry. Co-marketing follow-up DMs |
| Week 4 (Mon 22 → Sun 28) | Substack #3 (engineering deep-dive) + Loom video demo |
| Days 29–30 (Mon 29 → Tue 30 Jun → Sat Jul 6) | Lighthouse customer onboarding (target: 1 paid-MCP shipping with RLUSD) |

### Distribute (BD + content)

**Channel 1 — X (Twitter) co-marketing:**
- Day 12 (launch): tweet with Loom 90-second demo, tag `@RippleXDev @wormhole @CoinbaseDev @stellarorg`
- Day 13: reply-quote with the contract addresses screenshot from `RLUSD.json` proving "first to ship"
- Day 14: tweet-thread with 6-chain matrix infographic
- Days 15–30: 1 tweet/day with new agent-pattern (RLUSD micropayments, RLUSD batch settlement, RLUSD + ERC-8004, etc.)

**Channel 2 — Substack:**
- #2 (Jun 12): "Six chains, one fetch — building agentic RLUSD with n-payment + Wormhole NTT" (~1,500 words, code snippets)
- #3 (Jun 26): "Why we picked Wormhole NTT over LiFi for RLUSD" (~1,200 words, decision matrix)

**Channel 3 — GitHub README + npm:**
- README rewrite (Jun 12) with 6-chain RLUSD section as 2nd headline (after Stellar)
- npm description includes "RLUSD on 6 chains"

**Channel 4 — Direct BD DMs (sent Jun 13, follow-up Jun 20):**
1. **RippleXDev / Ripple's developer relations** (`@RippleXDev`, `@JoelKatz`, `@nikbhatia7` SVP Product) — 200-word DM with v0.22 release link, demo video, ask: co-tweet + intro to RLUSD ecosystem partners
2. **Wormhole BD** (`@wormhole`, `@robinsmaria` head of BD) — same message tailored: "first agent SDK to ship NTT-RLUSD adapter"
3. **MoneyGram / M0** — "we shipped MGUSD on agents in same week as RLUSD; lighthouse for B2B agents"
4. **Coinbase Developer Platform / x402** (`@coinbasedev`, `@eshandhawan51`) — "first multi-asset x402 SDK; please add RLUSD to CDP facilitator" (cooperative, not adversarial)
5. **a16z crypto** (`@cdixon`, `@cathie_woods`) — "n-payment shipped the multi-stablecoin agentic SDK Tiger Research predicted for Q4. Want a 15-min walkthrough?"
6. **Halliday** (`@haliday_xyz`, Sean Neville at `@catenalabs`) — partnership: AWP runtime + n-payment payment layer

### Measure (week-by-week)

| Metric | Day 7 | Day 14 | Day 21 | Day 30 |
|---|---|---|---|---|
| Released versions on npm | v0.21 | v0.22 | v0.22.x patches | v0.23-rc.0 |
| GitHub stars | +0 baseline | +20 | +50 | +100 |
| npm weekly downloads | 30 | 45 | 65 | 90 |
| RLUSD volume routed | $0 | $500 | $2,500 | $5,000 |
| Substack subscribers | baseline | +30 | +60 | +100 |
| BD replies received | 0 | 1-2 | 3-5 | 6+ |
| Grants submitted | 0 | 2 | 3 | 3 (responses pending) |

---

## Days 31–60 (Jul 7 → Aug 5)

### Build

- **v0.23** (target ship Jul 22):
  - Add **Stellar RLUSD** (once Ripple publishes Stellar issuer; placeholder gracefully ready in `assets.ts`)
  - Add **XRPL EVM sidechain** as a chain (chainId 1440000 mainnet) — unlocks XRPL → EVM RLUSD via XRPL bridge (no Wormhole hop)
  - Add **LiFi cross-bridge fallback** for non-NTT routes
  - Add **Aave RLUSD vault** auto-yield (pending Aave RLUSD market launch)

### Distribute

- **First paid-MCP customer** running v0.22 in production by July 31 (lighthouse case study published as Substack #4)
- **First non-Pham contributor** PR merged
- Talk submission to **Hack Seasons** / **EthCC Brussels** / **Ripple Swell** on "agentic RLUSD"

### Measure

- Day 60 RLUSD volume routed: $50,000 cumulative
- npm weekly downloads: 200+
- GitHub stars: 300+
- 3 paid-MCP servers using n-payment + RLUSD in production
- Grant funded: at least 1 of 3 (XRPL Grants Wave 8 likeliest)

---

## Days 61–90 (Aug 6 → Sep 4)

### Build

- **v0.24** (target ship Aug 26):
  - **Solana RLUSD via Wormhole NTT** (when Wormhole adds Solana to RLUSD.json)
  - **CoW Protocol** intent-routing for RLUSD-EVM swaps
  - **Mastercard webhook** for RLUSD continuous-settlement integration (early POC)
  - Treasury rebalancing across all 6 chains via NTT

### Distribute

- **Stripe / Bridge partnership ask** — "agentic-stablecoin layer atop Stripe's stablecoin infra"
- **NYDFS / OCC compliance white paper** co-published with one of: Ripple, Catena Labs, Skyfire — positions n-payment as the regulator-friendly agent-payment SDK

### Measure

- Day 90 RLUSD volume: $250,000 cumulative
- 10+ paid-MCP servers in production
- npm weekly downloads: 500+
- GitHub stars: 700+
- 2 of 3 grants funded ($50K–$200K total)
- 1 paid pilot with a fintech ($5K-$25K MRR commitment)

---

## Grant applications (3 in flight)

### Grant 1 — XRPL Grants Wave 8 (close June 30, 2026)

**Ask:** $50,000–$150,000 USD-equivalent (XRP) over 6 months
**URL:** <https://xrplgrants.org/>
**Pitch one-liner:** *"n-payment is the only agent-payment SDK that natively speaks RLUSD on XRPL AND on the 5 EVM L2s where RLUSD just went multichain — we route every RLUSD agent payment back to the XRPL ecosystem via Wormhole NTT or by reverse-bridging."*

**Application copy (Section: Why XRPL?):**
> RLUSD is XRPL's native stablecoin. The June 4 Wormhole NTT expansion makes RLUSD multichain — but every RLUSD payment that lands on Base, Optimism, Ink, or Unichain SHOULD eventually settle back into XRPL where Mastercard, EDX, and the BiLira/Bitexen/Bitlo Türkiye corridor operate. n-payment is building the **only SDK that closes that loop** for AI agents — automatic, policy-gated, sub-90-second cross-chain settlement. Every $1 of RLUSD we route is $1 of XRPL ecosystem stickiness.

**Deliverables to commit:**
- v0.22 with full RLUSD multichain (already shipped by application date)
- v0.23 adding XRPL EVM sidechain native chain key
- 5 paid-MCP customers running RLUSD-on-XRPL by Day 90
- $250K cumulative RLUSD routed by Day 90
- Open-source SDK + developer documentation

### Grant 2 — Wormhole Foundation Grants (rolling)

**Ask:** $25,000–$75,000 in WORM or USDC
**URL:** <https://wormhole.com/grants/> (verify exact URL)
**Pitch one-liner:** *"n-payment is the first AI-agent-facing SDK that wraps Wormhole NTT in a `fetchWithPayment(url)` API — turning a 200-LOC bridging integration into a 3-LOC call for any RLUSD-using agent dev."*

**Why Wormhole (Section copy):**
> Your Native Token Transfers framework is the most elegant cross-chain primitive in production. We are the first SDK to integrate it specifically for AI agents — and we deliberately chose NTT over LiFi/CCTP/Across for RLUSD because of the issuer-control + burn-and-mint properties that NYDFS-regulated stables require. Our adapter is open source, MIT-licensed, and explicitly references Wormhole's `connect-w` deployment registry as the source of truth for chain configurations.

**Deliverables:**
- WormholeNTT-RLUSD adapter shipped (v0.22, by application date)
- Wormhole NTT-USDC0 adapter for non-RLUSD use cases (v0.23)
- Solana NTT support (v0.24)
- Co-marketing: feature in Wormhole's `dev-arena` interactive course
- 1 case study + 1 video demo

### Grant 3 — Stellar Community Fund (SCF #44, close June 14)

**Ask:** $25,000 (Activation Award) — already in flight from v0.21 work
**Status:** v0.21 + v0.22 give us a one-two punch — submission Jun 13 includes RLUSD + Wormhole NTT roadmap as Phase 2
**Differentiator vs. v0.21-only:** the SCF #44 application now positions n-payment as **the agentic interoperability layer** (Stellar ↔ XRPL ↔ EVM L2s) rather than just a Stellar agentic SDK

**Bonus copy (added to existing v0.21 application):**
> Beyond the Stellar/MGUSD work shipped in v0.21, we are launching v0.22 the same week — a Wormhole NTT bridge for RLUSD across 5 EVM L2s. This makes Stellar **the only chain where an agent can hold MGUSD, USDC, and EURC AND seamlessly route to RLUSD on 5 EVM chains via Wormhole NTT**, all through one SDK. We are the agentic interoperability layer the Stellar Foundation roadmap calls for.

---

## Key risks & mitigations

| Risk | Probability | Mitigation |
|---|---|---|
| Wormhole TS SDK breaking change in 30 days | Medium | Pin version. Adapter is small enough to refactor in 1 day. Maintain a passing E2E test against testnet on every commit. |
| Coinbase ships AgentKit v4 multi-asset before our v0.22 | Low | They won't speak RLUSD voluntarily. Even if they do, our 6-chain lead is structural. |
| Outbound limit stays at 0 long-term, blocking real flows | Medium | Most agent flows are inbound-buy-then-spend on the same L2; outbound limits matter mostly for treasury-rebalancing (v0.24). Document this clearly so users don't try unsupported flows. |
| RippleX / Wormhole BD ignores our outreach | Medium | We ship anyway. Reflexive loop kicks in via X / community / grants regardless. |
| Solo-dev velocity collapse from running 2 simultaneous releases (v0.21 + v0.22) | Medium | v0.21 is **already 90% built** — the BD-team v0.21 PRD package is shipping per its own timeline. v0.22 is **600 LOC of new code**. Gap manageable. |
| Audit gap on Wormhole NTT integration | Medium-Low | Wormhole NTT 1.1.0 has 4 audits. Our adapter is non-custodial (signers are caller-supplied OWS) — limits audit surface to ~600 LOC. Schedule v0.22.1 audit by Trail of Bits or Spearbit by Day 60 (~$15K from grant funds). |

---

## What success looks like at Day 90

A new dev googling "agent payment RLUSD SDK" lands on:
1. **n-payment GitHub** (top result; 700+ stars, MIT-licensed)
2. **A Substack post** quoting Ripple's Jack McDonald and Wormhole's BD lead saying "n-payment is the canonical agentic SDK for RLUSD"
3. **A Loom demo** of an agent paying RLUSD across XRPL + Base + Optimism in 90 seconds
4. **3 funded grant pages** ($XRPL + Wormhole + Stellar SCF) listing n-payment as a recipient
5. **A Coinbase AgentKit v4 release note** explicitly listing "n-payment compatibility" or "RLUSD support" — i.e., we forced the issue

That's a complete win. The reflexive loop closes. v1.0 ships in October on the back of this.
