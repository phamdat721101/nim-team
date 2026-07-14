# 12 — PRD: Go-to-market — 30/60/90 plan + Sui Overflow + Tatum hackathon

> **Owner:** Pham · **Priority:** P0 (the launch) · **Build days:** 3 (overlapping with 06–11)
> **Frames driven:** 2 (convergence), 4 (leader-in-growing-space), 5 (anti-establishment), 6 (reflexive loop)
> **Locked sentence:** *"MemWal owns the rails. OpenX owns the meter."*

## 1. Problem

Eight technical PRDs (05–11) ship great code. Without a launch plan, no one notices. The convergence window (June 6 Tatum hackathon → June 21 Sui Overflow) is 18 days. Miss either deadline and OpenX loses Frame 2 (convergence) momentum and Frame 4 (leader-in-growing-space) first-mover advantage.

## 2. Goal

Three coordinated launches:
1. **Tatum × Walrus hackathon** submission by June 6 (MVP: marketplace + adapter + MCP gateway).
2. **Substack post + Twitter thread** by June 9 (positioning + 5 use cases as content marketing).
3. **Sui Overflow 2026 Walrus track** submission by June 21 (full PRD package + 3 lighthouse customers + demo).

Outputs:
- 1 Substack post (target 5K words)
- 1 Twitter thread (10 tweets, 1 per use case)
- 1 demo video (≤7 min, Sui Overflow format)
- 1 GitHub release tag `v3.1.0-memwal`
- 3 lighthouse customers onboarded as paying or zero-fee anchor sellers
- 2 hackathon submissions

## 3. What we do NOT build

- A token launch (Frame 12 deferred)
- A paid marketing campaign (organic only)
- A press release (only the Substack + Twitter + Sui Overflow demo)
- A separate brand for MemWal integration (this is OpenX, not "OpenX Memory")

## 4. The 30-day plan

### 4.1 Days 1–6 — Tatum × Walrus hackathon submission

| Day | Output | Owner |
|---|---|---|
| D1 | Adapter SDK shipped (PRD-06) | Pham |
| D2 | OpenX MCP gateway working with Cursor (PRD-09) | Pham |
| D3 | `/v3/memory/marketplace` API + 1 seeded brain (PRD-08) | Pham |
| D4 | Frontend `/marketplace?tier=memwal` renders (PRD-08) | Pham |
| D5 | First end-to-end paid query lands $0.05 USDC | Pham |
| **D6** | **Tatum × Walrus submission**: short demo video + repo URL + tweet | Pham |

Submission package (Tatum × Walrus):
- Title: "OpenX — the only commercial overlay for Walrus Memory"
- One-liner: *"MemWal owns the rails. OpenX owns the meter."*
- Repo: `https://github.com/phamdat721701/privacy-context` (public)
- Demo: 3-min Loom showing Cursor calling `openx_memwal_query_brain` → Walrus storage → revenue split
- Tatum-specific: highlight Tatum publisher/aggregator usage from `scripts/smoke-walrus.ts`

### 4.2 Days 7–9 — Substack + Twitter

#### Substack post structure (5K words)

| Section | Words | Purpose |
|---|---|---|
| Hook | 200 | "Walrus Memory launched 6 days ago. Here's the only commercial overlay you need." |
| The 4-layer mental model | 600 | Stolen from `01-memwal-deep-dive.md` §2 |
| Why MemWal needs OpenX | 800 | Frame 9 (structural forcing): MemWal limits → operator pool → OpenX |
| 10 use cases | 2,500 | One sub-section per use case from `04-innovative-use-cases.md` |
| The 21-day delivery plan | 400 | Sui Overflow timeline |
| Locked positioning | 200 | All four sentences |
| Repo + Sui Overflow CTA | 300 | Subscribe + try the marketplace |

#### Twitter thread (10 tweets)

1. *"Walrus Memory launched 6 days ago. It's the most important agent-infra ship of 2026. Here's why — and what's missing."*
2. *"MemWal stores memory on Walrus, encrypts via Seal, owns via Sui Move. End-to-end portable, end-to-end provable. But it's missing the meter."* + diagram from §2 of 01-memwal-deep-dive
3–10. One use case per tweet, ending with: *"Built today on https://13-229-63-192.sslip.io"* + repo link
- Tweet 11 (CTA): *"Sui Overflow 2026 demo: June 21. Subscribe Substack for full breakdown."*

### 4.3 Days 10–14 — lighthouse customer onboarding

Three real sellers + one "Pham brain" anchor. Targets:

| # | Seller | Brain | Cognitive level | Price | Conversion lift |
|---|---|---|---|---|---|
| 1 | **Minebean** (gamified ETH-mining on Base) | BEAN strategy MCP | L3 | $0.05/query | sourced via [`research/minebean/2026-06-03-minebean-deep-dive`](../../minebean/2026-06-03-minebean-deep-dive/) |
| 2 | **n-payment** (own product) | x402 brain (paid MCP catalog) | L2 | $0.01/query | dogfood from [`research/n-payment/2026-06-04-v021-stellar-mgusd-prds`](../../n-payment/2026-06-04-v021-stellar-mgusd-prds/) |
| 3 | **Kinetic** (own product) | Somnia agent procedural | L4 | $0.50/exec | dogfood from [`research/kinetic/2026-06-03-somnia-kinetic-lifi-upgrade`](../../kinetic/2026-06-03-somnia-kinetic-lifi-upgrade/) |
| 4 | **Pham (self)** | Marketing 7-step workflow reflective | L5 | $5.00/license | already shipped in `seed-tri-marketplace.ts` |

Approach for #1 Minebean: cold DM with the BD packet — "here's a $0.05/query revenue stream for your existing brain content, no work required, OpenX handles operator pool."

### 4.4 Days 15–21 — Sui Overflow polish

| Day | Output |
|---|---|
| D15 | E2E regression — `run-all-smokes.sh` 6/6 + 5 new MemWal smokes green |
| D16 | Lighthouse #1 onboard signed up |
| D17 | Lighthouse #2 onboard signed up |
| D18 | Substack live, Twitter thread published |
| D19 | Sui Overflow demo dress rehearsal (7 min) |
| D20 | Buffer day — fix demo bugs, re-record |
| **D21** | **Sui Overflow 2026 Walrus track submission** |

Sui Overflow submission package:
- Title: *"OpenX — the cognitive memory marketplace on Sui (skills + brains + workflows + reflective)"*
- One-liner: *"MemWal owns the rails. OpenX owns the meter."*
- Repo: same MIT repo
- Demo video: 7-min showing 5 of the 10 use cases (#1 FHE, #2 marketplace, #4 MCP, #6 team budget, #8 TEE attest)
- Tatum-track-specific: highlight Tatum publisher/aggregator usage
- Walrus-track-specific: highlight `MemWalBrain` Move objects + sovereignty proof + Phala TEE attestation
- 6-anchor pitch matrix (carry-over from `2026-06-04-cognitive-memory-marketplace-on-sui` session)
- Live API URL in submission: `https://13-229-63-192.sslip.io/v3/dashboard/stats` showing real KPIs

## 5. The 60-day plan

| Week | KPI target | Driver |
|---|---|---|
| W4 | 25 paid brains | Lighthouse customer outreach (50 cold DMs/week) |
| W5 | 100 distinct buyers | MCP gateway distributed via npm (`@openx/mcp-gateway`) |
| W6 | $1,000 cumulative MemWal-query revenue | Pham brain (L5 reflective) at $5/license × 200 sales |
| W7 | 50 connected MCP agents | Cursor + Claude Desktop + Codex landing pages with `mcp.json` snippets |
| W8 | 5 FHE × MemWal opt-ins | Quietly enable `FHE_MEMWAL_ENABLE=true` for 5 invited enterprise customers |

Substack post #2 at Day 45: *"30 days, $1K MemWal query revenue. Here's what worked."*
Twitter weekly recap at Day 30, 45, 60.

## 6. The 90-day plan

| Goal | Verifier |
|---|---|
| 100 paid brains live | `/v3/memory/marketplace` count |
| 500 distinct buyers | `memwal_paid_queries.buyer_wallet` distinct count |
| $10K cumulative revenue | `memwal_revenue_settlements.total_usdc` sum |
| 200 MCP agents | OpenX MCP gateway `usage()` aggregate |
| 25 FHE × MemWal opt-ins | `memwal_fhe_envelope_logs` count |
| Walrus Foundation grant | Application submitted by Day 80; approval target Day 90+ |
| First non-Pham contributor merged PR | GitHub PR list |

Substack post #3 at Day 90: *"3 months in, $10K revenue, 100 brains. The agent-memory marketplace works."*

## 7. Anchor messaging by audience

| Audience | One-liner | Channel |
|---|---|---|
| Walrus Foundation / Mysten Labs | *"We're building what MemWal architecturally can't ship without rewriting itself."* | Sui Overflow + Walrus grant app |
| Sui Overflow judges | *"Six anchors: tri-marketplace × cognitive L1→L5 × encryption-during-compute × multi-rail PayRouter × KYA-gated Move × sovereignty proof."* | Demo video |
| Cursor + Claude Code agent users | *"Add OpenX MCP gateway → your agent now buys curated brains on every call."* | Twitter + Substack |
| Privacy-conscious enterprise (FHE × MemWal target) | *"Memory the operator can compute over. Memory the operator can never read."* | Cold email to legal/healthcare/finance compliance officers |
| Web3 builders (sellers) | *"Your namespace is now a product. 95% revenue split. Onboard in 5 minutes."* | DM + Discord + Twitter replies |
| n-payment + Kinetic + Minebean (lighthouse) | *"Your existing brain content can earn passive USDC. We run the operator. You sign Move once."* | Direct conversation |
| VC audience (later) | *"MemWal is the SQL. OpenX is the Stripe."* | Pitch deck |

## 8. Content calendar

| Week | Mon | Wed | Fri |
|---|---|---|---|
| W1 (D1–D7) | code | code | Tatum hackathon submit |
| W2 (D8–D14) | Substack draft | Substack live | code |
| W3 (D15–D21) | code | demo dress rehearsal | **Sui Overflow submit** |
| W4 (D22–D28) | weekly recap tweet | Substack post #2 outline | first non-Pham seller signup |
| W5–W8 | weekly recap tweets | bi-weekly Substack posts | rolling lighthouse outreach |

## 9. Acceptance criteria

A.C. 1 — Tatum × Walrus hackathon submitted by June 6 with working demo.
A.C. 2 — Substack post live by June 9, ≥1K views in first 7 days.
A.C. 3 — Sui Overflow 2026 Walrus track submitted by June 21.
A.C. 4 — At least 3 lighthouse customers onboarded by Day 21.
A.C. 5 — At least one paid query from a non-Pham buyer by Day 17.
A.C. 6 — Public dashboard `/v3/dashboard/stats` shows real MemWal-query KPIs.
A.C. 7 — Twitter thread published with all 10 use cases by Day 9.
A.C. 8 — Demo video ≤7 min, ≥1 Phala TEE attestation hash visible on screen.

## 10. Risks specific to GTM

| Risk | Mitigation |
|---|---|
| Tatum hackathon misses June 6 deadline | D1–D5 deliverables = MVP; submit even if not perfect |
| Sui Overflow judges score MemWal positioning low (think it's just a wrapper) | Demo opens with Frame 9 (structural forcing): "MemWal's limits force operator. We're the operator." |
| Lighthouse customers don't sign | Pham brain at L5 still anchors marketplace; Pham eats own dogfood |
| Substack flops | Repurpose content as Twitter thread + cross-post on Mirror.xyz |
| FHE × MemWal envelope (PRD-07) not ready by D21 | Demo without it; pitch as "Phase 2"; gate behind `FHE_MEMWAL_ENABLE=false` |
| MemWal team views OpenX as competitor | Reach out before launch with co-marketing offer ("we drive sellers to your protocol") |
| Walrus Foundation says no | Sui Foundation backup; Sui Overflow grant separate from Walrus grant |
| First buyer's recall returns nothing | Pre-seed marketplace with 4 brains so search results are non-empty |

## 11. Success metrics (as written, on-chain verifiable)

- **Day 21 Sui Overflow submission**: pass/fail.
- **Day 30 KPIs**: `memwal_marketplace_brains.count` ≥ 5; `memwal_paid_queries.count` ≥ 100; `revenue_settlements.sum` ≥ $50.
- **Day 60 KPIs**: ≥ 25 brains; ≥ 1,000 queries; ≥ $1,000 revenue.
- **Day 90 KPIs**: ≥ 100 brains; ≥ 10,000 queries; ≥ $10,000 revenue.

All numbers visible at the public dashboard. No spreadsheet, no quarterly board deck — the on-chain reality is the truth.

## 12. The four lines that close every external comms

1. *"MemWal owns the rails. OpenX owns the meter."*
2. *"Walrus Memory remembers. OpenX monetizes the remembering."*
3. *"MemWal is the SQL. OpenX is the Stripe."*
4. *"Memory has an owner. Now it has a price."*

Pick one. Use it consistently. Don't dilute.

## 13. Cross-references

- 03 §3.2 (Frame 2 convergence — three deadlines)
- 04 (the 10 use cases that fuel the 10 tweets)
- 05 §6 (the 21-day delivery plan)
- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui (6-anchor pitch carries forward)
- Prior session 2026-06-02 lifi-openx-sui-integration (Sui Overflow track playbook)
- Prior session 2026-06-01 sui-overflow-2026-gap-analysis (judges' criteria)
- `docs/PROJECT_CONTEXT.md` (engineering snapshot)
- `docs/pitch/00-README.md` (existing pitch deck — refresh §3 with MemWal positioning)
