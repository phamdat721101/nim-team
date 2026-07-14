# 05 — 30/60/90-Day Execution Plan

**Generated:** 2026-06-03
**Anchor:** §02 (current state) + §03 (frame gaps) + §04 (technical artifacts)

The plan is sequenced by **frame closure**, not feature roll-out. Each milestone closes specific Gstack frames from §03-B. Re-read §03 if you forget which gap a deliverable maps to.

---

## A. Milestone summary

| Phase | Window | Focus | Key proof artifacts |
|---|---|---|---|
| **M1 — Mainnet & Demo** | Days 1-14 | Close Frames 8, 11, 6, 10 — get on mainnet, ship the cross-chain demo | 4 contracts live on Somnia mainnet • `/somnia` page • Substack #2 • Dashboard v0 • Demo video |
| **M2 — Distribution & Buyers** | Days 15-30 | Close Frames 4, 9 (partial) — earn the leader claim, open partnership conversations | Substack reads ≥ 500 • Dreamathon application submitted • 1 active partnership convo • 3+ B2B verdicts on mainnet |
| **M3 — Network Effects** | Days 31-60 | Close Frame 10 (full forcing function), Frame 9 (full tail) | 1+ named buyer contract using `SomniaAgentMarket` • 50+ B2B verdicts • Cohort 2 admission OR Somnia Foundation feature |
| **M4 — Compounding** | Days 61-90 | Close Frame 1 (cash flow targets) | 1,000+ mainnet verdicts • 2+ named buyers • $5K+ cumulative marketplace fees • Coinbase Bazaar listing |

---

## B. Days 1-14 (M1) — daily breakdown

### Days 1-2 — Mainnet deploy

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 1 | Verify `IAgentRequester` mainnet platform address from docs.somnia.network | Pham | Address documented in `deployments/somnia-mainnet.json` |
| 1 | Update `script/05_DeploySomnia.s.sol` to mainnet (chain 5031) | Pham | Compiles + dry-run passes |
| 1 | Acquire ~$50 in SOMI for initial deposits | Pham | Wallet funded |
| 2 | `forge script ... --broadcast --verify` — deploy 4 contracts | Pham | All 4 contracts verified on Blockscout |
| 2 | Smoke test: 1 batch verdict via `cast send` | Pham | Callback lands; verdict count ≥ 1 |
| 2 | Update `somnia_payment.py` env to mainnet | Pham | x402 rail returns mainnet network |

### Days 3-5 — Frontend `/somnia` + LiFi Widget

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 3 | `pnpm add @lifi/widget @lifi/sdk` | Pham | package.json updated |
| 3 | Build hero section + reflexive-loop diagram | Pham | static page renders locally |
| 4 | Embed LiFi Widget configured for Somnia (chain 5031) | Pham | Widget loads + shows quote |
| 4 | Wire CardHand + useSwipeSession to mainnet contracts | Pham | E2E swipe → execute on mainnet works |
| 5 | Add `/somnia` to `App.tsx` + nav in `Layout.tsx` | Pham | URL routes correctly |
| 5 | Deploy frontend update; verify on `ai.overguild.com/somnia` | Pham | Live page reachable |

### Days 6-8 — `CrossChainCardExecutor` + tests

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 6 | Write `CrossChainCardExecutor.sol` per §04-B.4 spec | Pham | Compiles + manually reviewed |
| 7 | Write `CrossChainCardExecutor.t.sol` (6 tests) | Pham | All 6 tests pass |
| 7 | Deploy to mainnet + whitelist LiFi router | Pham | Contract address documented |
| 8 | E2E test: signed batchExecuteCrossChain → verdict → router.call(data) | Pham | Cross-chain receipt logged |

### Days 9-10 — Backend `/somnia-api/lifi-quote` route

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 9 | Write `somnia_lifi.py` per §04-B.5 spec | Pham | Module imports cleanly |
| 9 | Add config keys + router include in `main.py` | Pham | Route registered |
| 10 | E2E test: `curl /somnia-api/lifi-quote?...` | Pham | Returns bundled JSON in <2s |
| 10 | Deploy backend update | Pham | Live + monitored |

### Days 11-12 — Substack post #2 + demo video

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 11 | Draft Substack post #2 — *"Kinetic on Somnia × LiFi: cross-chain agentic DeFi in 1 prompt"* | Pham | Draft saved |
| 11 | Record 45-second demo video (cross-chain swipe → trade lands) | Pham | MP4 + transcript |
| 12 | Edit + publish Substack | Pham | Live on phamnim.substack.com |
| 12 | Tweet + post on Discord (Somnia + LiFi servers) | Pham | Posted with engagement metrics tracked |

### Days 13-14 — Dashboard v0 + first BD outreach

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 13 | Stand up Cloudflare Worker for `kinetic.somnia.run/dashboard` | helper | Worker deployed |
| 13 | Wire cron-update for verdict counter, accuracy ticker, LiFi volume | helper | Updates every 5 min |
| 14 | DM @SomniaEco / @SomniaDevs on X with Substack #2 + dashboard URL | Pham | Sent |
| 14 | DM @LiFiprotocol on X with the integration as proof of work | Pham | Sent |

**End of M1 acceptance:**
- `kinetic.somnia.run/dashboard` shows live mainnet verdict count + accuracy + cross-chain volume
- Substack post #2 published with ≥ 100 reads
- 4 mainnet contracts deployed + verified
- `/somnia` page live with LiFi Widget functional
- 1+ partnership DM sent to each of: Somnia, LiFi
- ~3-5 B2B verdict transactions on mainnet (smoke tests count)

---

## C. Days 15-30 (M2) — distribution and buyers

### Days 15-21 — Dreamathon application + ecosystem polish

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 15 | Draft Dreamathon Cohort 2 application using §03 frame language verbatim | Pham | Draft saved |
| 16 | Submit Cohort 2 application via dreamathon.xyz | Pham | Confirmation email |
| 17-18 | Polish `signal/README.md` per §04-B.8 (rewrite hero + multi-rail proof + reflexive loop) | Pham | Updated README live |
| 19 | Update `agentic-skill.json` per §04-B.7 | Pham | Fetched manifest is current |
| 20 | Substack post #3 — "Why we built across 5 chains" (Frame 15 contrarian) | Pham | Live |
| 21 | Reach out to Protofire (Somnia ecosystem oracle integrator) — propose Kinetic verdicts as oracle feed | Pham | Email sent |

### Days 22-30 — First named buyer + iteration

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 22-24 | Identify 3 candidate buyer contracts on Somnia: Protofire, BitGo (B2B), Privy (paid endpoints) | Pham | Shortlist + DMs sent |
| 25 | If DreamDEX is in private beta, propose Kinetic verdict integration | Pham | Conversation opened |
| 26-28 | Build a sample `IVerdictBuyer` reference contract for ecosystem-builder demo | Pham | Pushed to GitHub |
| 29 | Submit reference contract example to Somnia infra-kit / docs PR | Pham | PR opened |
| 30 | Substack post #4 — "What 30 days on Somnia mainnet looks like" with KPI screenshots | Pham | Live |

**End of M2 acceptance:**
- Dreamathon Cohort 2 application submitted
- Substack reads cumulative ≥ 1,500 (across posts #2, #3, #4)
- 3+ B2B verdict transactions through `SomniaAgentMarket` on mainnet
- 1+ active partnership conversation (Somnia ecosystem OR LiFi BD OR DreamDEX)
- `kinetic.somnia.run/dashboard` shows ≥ 50 cumulative mainnet verdicts

---

## D. Days 31-60 (M3) — network effects

### Days 31-45 — First named buyer integration

| Workstream | Task | Owner | Day target |
|---|---|---|---|
| Buyer integration | Land 1 named buyer contract (Protofire OR DreamDEX OR custom) using `SomniaAgentMarket` | Pham + buyer team | Day 45 |
| Buyer integration | Co-publish a case study with the named buyer | Pham | Day 45 |
| Tail pursuit | If Dreamathon Cohort 2 admitted: schedule Cracked Labs + Supafund onboarding calls | Pham | Day 35 |
| Tail pursuit | If Cohort 2 not admitted: pivot to direct ecosystem partnership (Somnia Foundation feature) | Pham | Day 40 |
| Iterate | Fix top 3 issues from M1+M2 user feedback | Pham | Day 50 |

### Days 46-60 — Compounding

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 46-50 | Build LiFi Composer integration (multi-step flows) — long-tail tail | Pham | Composer demo working |
| 51-55 | Apply for Coinbase Bazaar listing (Bazaar discovery extension already in somnia_payment.py) | Pham | Application submitted |
| 56-60 | Substack post #5 — case study from named buyer | Pham + buyer | Live |

**End of M3 acceptance:**
- 1+ named buyer contract live on Somnia mainnet using `SomniaAgentMarket`
- 50+ cumulative B2B verdict transactions
- Either Dreamathon admission OR a public Somnia Foundation feature
- LiFi Composer integration shipped
- Coinbase Bazaar listing application submitted

---

## E. Days 61-90 (M4) — cash-flow proof

### Days 61-75 — Volume + revenue

| Workstream | Task | Owner | Day target |
|---|---|---|---|
| Verdict volume | 1,000+ cumulative mainnet verdicts | flow | Day 90 |
| B2B fees | $5K+ cumulative marketplace fees | flow | Day 90 |
| Buyers | 2nd named buyer contract live | Pham | Day 75 |
| Distribution | Coinbase Bazaar listing approved + first 100 calls | Pham | Day 75 |

### Days 76-90 — Retro + next-quarter plan

| Day | Task | Owner | Acceptance |
|---|---|---|---|
| 76-80 | Public retro Substack post — "90 days on Somnia mainnet: what worked" with full numbers | Pham | Live |
| 81-85 | Propose Cohort 3 OR follow-on Somnia ecosystem grant if Cohort 2 went well | Pham | Application submitted |
| 86-90 | Update bd-team workspace with a 90-day retro session in `research/kinetic/2026-09-XX-...` | Pham | Session published |

**End of M4 acceptance:**
- 1,000+ cumulative mainnet verdicts on dashboard
- 2+ named buyer contracts using `SomniaAgentMarket`
- $5K+ cumulative marketplace fees (verifiable on-chain)
- 5+ Substack posts published, cumulative reads ≥ 10,000
- Bazaar listing live with first 100 paid calls
- Public retro post + next-quarter plan locked

---

## F. The "do these even if everything else slips" critical path

If only **3 things** ship in the 90 days, ship these (in order):

1. **Mainnet deploy of all 4 contracts + LiFi Widget on `/somnia`** (Days 1-5). This alone makes Frame 8 + 11 + 13 viable.
2. **Substack post #2 + demo video** (Days 11-12). This rides the May 25 LiFi news cycle.
3. **Dreamathon Cohort 2 application** (Days 15-16). This is the highest-EV tail bet (Frame 9).

Everything else is icing. These three are the cake.

---

## G. Owner allocation

This plan assumes solo founder + 1 part-time helper:

| Owner | Workstreams |
|---|---|
| **Pham (full-time)** | Contracts (deploy + CrossChainCardExecutor), backend (somnia_lifi.py), `/somnia` page, Substack posts, all BD outreach, Dreamathon application |
| **Helper (part-time, ~10h/wk)** | Cloudflare Worker dashboard, demo video editing, README polish, ecosystem PR submissions |

If no helper available: shift dashboard to Day 18-20 (still in M2), trim README polish to Day 25, push Substack post #4 to Day 35.

---

## H. The weekly cadence

**Friday afternoon, 30 min** (per the cross-product Gstack playbook discipline):
- Score the project on 15 frames
- Identify the lowest-scoring frame
- Lock 1-2 tasks for the next week to close it

**Monday morning, 15 min:**
- Review prior week's deliverables vs plan
- Adjust the current week's day-by-day tasks
- Update `kinetic.somnia.run/dashboard` if any data fields changed

**Daily, 5 min:**
- Check Somnia mainnet for any unexpected behavior
- Check Discord/X for any partnership replies
- Mark off completed tasks

---

## I. Tripwires (when to abort/pivot)

| Tripwire | Day to check | Pivot |
|---|---|---|
| Somnia mainnet platform address differs from testnet AND no docs available | 1 | Defer mainnet deploy 3 days; ask in Somnia Discord |
| LiFi router not yet deployed on Somnia mainnet | 6 | Whitelist Jumper or DreamDEX as fallback; update CrossChainCardExecutor |
| Substack #2 < 100 reads in 7 days | 19 | Re-pitch on different X profiles; consider Hyperliquid-style YouTube interview pitch |
| Zero partnership replies by Day 30 | 30 | Skip M3 ecosystem polish; double-down on Dreamathon if admitted, else pivot to direct user-acquisition via paid ads |
| Dreamathon Cohort 2 rejected | 30-45 | Pivot tail-bet to direct Somnia Foundation grant + Coinbase Bazaar listing |
| Verdict accuracy degrades below 55% on mainnet | weekly | Pause batch executions; investigate model drift in `signal_engine.py` |

If 2+ tripwires fire in M1, hold a checkpoint review and re-baseline.

---

## Cross-references

- §00 — TL;DR
- §01 — Somnia state June 2026
- §02 — Kinetic current state
- §03 — Gstack asymmetric bet
- §04 — Upgrade architecture (the artifacts referenced here)
- §06 — KPIs + pre-mortem (the monitoring layer for this plan)
