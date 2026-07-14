# 06 — Cross-product roadmap: NEAR-aligned 90-day plan + grant strategy

> **Owner:** Pham · **Priority:** P0 (the synthesis that drives the next 90 days) · **Synthesis days:** 1
> **Frames driven:** 14 (contrarian-defensible — full portfolio bet on NEAR), 15 (burden-of-undoing — co-locked builds compound)
> **Builds on:** PRDs 03 (OpenX × NEAR), 04 (n-payment × NEAR), 05 (Kinetic × NEAR)
> **Grant target:** $250K–$500K from NEAR Foundation across all three product applications

## 1. The thesis (one paragraph)

Three of our four active products (OpenX, n-payment, Kinetic) integrate NEAR in the same 90-day window. Each is independently strong; the *combination* is the moat. OpenX brings paid AI memory + brain marketplace. n-payment brings the multi-rail payment SDK. Kinetic brings consumer-facing cross-chain DeFi. **NEAR is where they converge** — Intents is the shared settlement layer, NEAR AI Cloud is the shared inference primitive, IronClaw is the shared TEE runtime. Apply for one combined NEAR Foundation grant, attend Sovereign Backer Summit with one combined pitch, ship in synchronized 7–9 day cycles.

## 2. The cross-product flywheel — visualized

```
                     ┌──────────────┐
                     │   user pays  │
                     └──────┬───────┘
                            │
                            ▼
              ┌─────────────────────────────┐
              │   n-payment SDK (rail #6)   │
              │   submits NEAR Intent       │
              └────────────┬────────────────┘
                            │
              ┌─────────────┴────────────┐
              ▼                          ▼
     ┌─────────────────┐         ┌─────────────────┐
     │   OpenX brain   │         │  Kinetic        │
     │  (NEAR-tier     │         │  strategy in    │
     │   brain         │         │  IronClaw       │
     │   recall) inside│         │  executes via   │
     │  NEAR AI Cloud  │         │  Intents        │
     └────────┬────────┘         └────────┬────────┘
              │                           │
              └────────────┬──────────────┘
                           ▼
              ┌────────────────────────────┐
              │  NEAR Intents settles      │
              │  Fee → 100% buyback        │
              │  hardcoded, on-chain       │
              └────────────┬───────────────┘
                           ▼
              ┌────────────────────────────┐
              │  Sovereign DAT + investors │
              │  see deflationary action   │
              │  → fund our products more  │
              └────────────────────────────┘
                           │
                           └─── back to top ─→
```

Six cells. Each provable on-chain. **This is the textbook reflexive loop with our portfolio at three points of feed-in.**

## 3. The 90-day combined plan (synchronized phases)

### Phase 1 — Days 1–14: Foundations
| Product | Day-by-day |
|---|---|
| **OpenX × NEAR** (PRD-03) | D1–D2 NEAR contract skeleton + testnet deploy · D3 frontend tier filter · D4 API routes |
| **n-payment × NEAR** (PRD-04) | D1 NearIntentsAdapter · D2 PayRouter integration · D3 solver polling · D4 Confidential Intents |
| **Kinetic × NEAR** (PRD-05) | D1 strategy planner · D2 Intent payload builder · D3 Intent Composer UI · D4 IronClaw deployer |

**Phase 1 delivers:** all three products talk to NEAR Intents on testnet; one end-to-end flow per product.

### Phase 2 — Days 15–30: Live integration
| Day | Cross-product deliverable |
|---|---|
| D15 | OpenX `/marketplace?tier=near` live with first brain |
| D17 | First paid recall via OpenX × NEAR (using n-payment NEAR rail) — single test transaction |
| D20 | Kinetic strategy template (yield optimizer) deployed in IronClaw; signs intent via n-payment |
| D24 | All three products' regression suites + smokes pass on staging |
| D28 | Cross-product end-to-end test: Kinetic strategy queries an OpenX brain via paid recall, settled via n-payment NEAR rail |
| D30 | **Combined NEAR Foundation grant submission** (~$250K–$500K total ask, three product threads) |

### Phase 3 — Days 31–60: Distribution
| Goal | Driver |
|---|---|
| 5 OpenX NEAR-tier brains live | Pham seeds + invites 4 lighthouse |
| $1K USDC routed via n-payment NEAR rail | n-payment rail #6 promoted in /docs |
| 25 IronClaw strategies deployed via Kinetic | 4 open-source templates released |
| First Sovereign DAT mention | Backer Summit relationship signal |
| Substack post #2 published | "30 days on NEAR — $X buyback contributed" |

### Phase 4 — Days 61–90: Scale + ecosystem
| Goal | Driver |
|---|---|
| 25+ OpenX NEAR-tier brains | Frame 6 (reflexive) compounds |
| $25K USDC routed via n-payment NEAR rail | Developer evangelism |
| 100 IronClaw strategies deployed | Kinetic mainstream signal |
| $14K total NEAR buyback attribution from our portfolio | $10K (OpenX) + $125 (n-payment) + $2.5K (Kinetic) ≈ $12.6K conservative; $14K aggressive |
| First non-Pham NEAR Foundation grant referral | Combined ecosystem signal |

## 4. The combined NEAR Foundation grant ask

### 4.1 Ask amount + breakdown

| Product | Ask | Grant tranche basis |
|---|---|---|
| OpenX × NEAR | $250K | 7-day build + 90-day adoption ($10K Intents volume target → contributes ~$50 buyback) |
| n-payment × NEAR | $150K | 6-day build + 90-day adoption ($25K USDC routed → $125 buyback) |
| Kinetic × NEAR | $100K | 7-day build + 90-day adoption ($500K USDC volume → $2.5K buyback) |
| **Combined ask** | **$500K** | with the option to fund partial (e.g. $250K for n-payment + Kinetic only) |

### 4.2 Pitch document structure (one-pager)

```
Title: "Three vertical agentic products on NEAR — the convergence playbook"

Section 1 (3 sentences): Problem
NEAR's deflationary thesis needs consumer demand. We have three products
ready to ship that demand. Combined effect: ~$30K USDC routed through 
Intents in 90 days = direct NEAR buyback contribution.

Section 2 (3 bullets): Products
- OpenX: 3rd tier (AI-attested) on NEAR AI Cloud + IronClaw + Intents settle
- n-payment: 6th rail (NEAR Intents) — only multi-rail SDK aligned with deflation
- Kinetic: cross-chain agentic DeFi via Intents + IronClaw strategy executor

Section 3 (1 paragraph): Why us
4 of 9 active research-driven products in our workspace. Documented Gstack
scores per product (44/45 OpenX, 38/45 NEAR-aligned cross-product flywheel).
Sovereign DAT-aligned: deflationary contribution measurable on-chain.

Section 4 (3 lines): Ask
$500K total · $250K OpenX + $150K n-payment + $100K Kinetic · 90-day delivery
contracts on each.

Section 5 (1 line): Verifier
Public dashboards: openx.so/v3/dashboard/stats + n-payment Dune + Kinetic 
analytics. All KPIs computable from on-chain data.
```

### 4.3 Sovereign Backer Summit pitch

Three minutes. One slide. Headline:

> *"Sovereign owns the NEAR float. We're the consumer demand. Three products, one rail, $500K cumulative buyback contribution by end of 2026."*

## 5. The locked positioning sentences (cross-product)

1. *"OpenX brains. n-payment rails. Kinetic agents. NEAR is where they converge."*
2. *"We're not betting on NEAR. We're contributing to its deflation."*
3. *"Hyperliquid taught us revenue accrues. ZCash taught us privacy compounds. NEAR ships both with AI on top — and we ship the apps that make all three real."*
4. *"Our portfolio buys NEAR back, transaction by transaction."*

Each locks one frame: 1 (cash flow), 6 (reflexive loop), 9 (structural forcing), 14 (contrarian-defensible).

## 6. Master KPI dashboard (90-day)

| KPI | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Total products live on NEAR | 3 | 3 | 3 |
| Total Intents volume routed (USDC) | $5,025 | $101K | $525K |
| Total NEAR buyback attribution from our portfolio | $25 | $505 | $2,625 |
| Total OpenX NEAR-tier brains | 1 | 5 | 25 |
| Total Kinetic strategies in IronClaw | 5 | 25 | 100 |
| Total n-payment apps using NEAR rail | 3 | 15 | 50 |
| Combined Substack posts published | 2 | 5 | 10 |
| NEAR Foundation grant status | submitted | reviewed | approved/disbursed |
| Sovereign DAT mention / signal | none | first mention | partnership announced |

All KPIs computable from on-chain data + public dashboards. **No spreadsheet. The on-chain reality is the truth.**

## 7. Pre-mortem (cross-product risks)

| Risk | Probability | Cross-product mitigation |
|---|---|---|
| One product blocks the others (e.g. n-payment NEAR rail not ready) | Medium | PRD-04 is dependency; ship n-payment NEAR rail first (rail order: D1–D6) |
| NEAR Foundation grant rejected | Low | Submit individual product apps in parallel as backup ($150K + $100K + $250K independently) |
| Sovereign Backer Summit attention dilutes | Low | We're additive (one of many NEAR-aligned products) — not a zero-sum pitch |
| NEAR Intents API has unexpected breakage mid-90-days | Low | Solver auction is decentralized; fall back to single-chain rails per product |
| IronClaw early-stage instability | Medium | Each product has gated `_USE_IRONCLAW=false` flag for first 30 days |
| Pham over-stretched (3 products in parallel) | High | Sequenced phases (Phase 1 foundations → Phase 2 integration → Phase 3 distribution → Phase 4 scale); use brain-skill ingestion to compress research time |

## 8. The single-page cross-product summary

| Product | Build days | Grant ask | Day 30 KPI | Day 90 KPI | Frame trio |
|---|---|---|---|---|---|
| **OpenX × NEAR** | 7 | $250K | 1 brain · $50 vol | 25 brains · $10K vol | 2 + 7 + 8 |
| **n-payment × NEAR** | 6 | $150K | 3 apps · $25 vol | 50 apps · $25K vol | 1 + 6 + 11 |
| **Kinetic × NEAR** | 7 | $100K | 5 strategies · $5K vol | 100 strategies · $500K vol | 4 + 9 + 10 |
| **Combined** | 20 (parallel-able to 14) | **$500K** | $5K Intents vol total | **$535K Intents vol total** | All 11 max-frame Gstack |

## 9. The killer external comms ladder

| Channel | Asset | Timing |
|---|---|---|
| Twitter | "NEAR Intents is the only L1 fee model where every TX = direct buyback" thread | Week 1 |
| Substack | "Why we're putting all three of our products on NEAR" | Day 7 |
| Twitter | One use case per tweet from PRD-03/04/05 (15 use cases total) | Weeks 2–4 |
| Substack | "30 days on NEAR — $X cumulative buyback contributed" | Day 30 |
| YouTube | Sal Telo / Sovereign-style interview with Pham (request from Sovereign comms) | Day 45 |
| Substack | "60 days — what we learned + the $25K USDC milestone" | Day 60 |
| Substack | "90 days — three products, one rail, $500K USDC routed" | Day 90 |

Every comm ends with the same close: *"Built on NEAR. Buyback verified."*

## 10. The five reasons this works (Gstack-grounded)

1. **Frame 1 (cash flow)** — Every product transaction = direct NEAR buyback. Not a narrative; an on-chain receipt.
2. **Frame 2 (convergence)** — NEAR is the only L1 in the 3-narrative venn. Building on the convergence is the asymmetric trade.
3. **Frame 6 (reflexive loop)** — Our products feed Intents volume → buybacks → Sovereign attention → grants → more product → more volume.
4. **Frame 8 (tail optionality)** — Confidential Intents premium pricing + IronClaw mainstream + Venice consumer breakout — three uncapped upsides we benefit from.
5. **Frame 14 (contrarian-defensible)** — "L1s are dead" → NEAR proves them wrong → we're the apps that justify the contrarian bet.

## 11. Cross-references

- 01 — NEAR deep dive (the data)
- 02 — Gstack scorecard (the frames)
- 03 — OpenX × NEAR (the AI-attested tier PRD)
- 04 — n-payment × NEAR (the rail #6 PRD)
- 05 — Kinetic × NEAR (the agentic-DeFi PRD)
- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui (the OpenX foundation)
- Prior session 2026-06-04 v021-stellar-mgusd-prds (the n-payment v0.21 baseline)
- Prior session 2026-06-03 capitalflows-purr-gstack-universal-playbook (the Gstack methodology)
- Repos: `/Users/phamdat/privacy/fhe-ai-context/`, `/Users/phamdat/payment/n-payment/`, `/Users/phamdat/initia/signal/`

## 12. The single sentence to remember

> *"Three vertical products. One settlement rail. Hardcoded buyback. NEAR's deflation, our distribution."*

This is the synthesis. Print it. Put it on a slide. Put it in the grant. Put it in every Substack opener.
