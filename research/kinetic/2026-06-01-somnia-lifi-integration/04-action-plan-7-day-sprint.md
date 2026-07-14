# 04 — 9-Day Sprint Plan: Kinetic + LiFi for Dreamathon Cohort 2

**Generated:** 2026-06-01
**Frame:** Replaces the May 30 7-day sprint with the LiFi-extended 9-day version. Day-by-day, hour-banded, with explicit artifact + acceptance criteria.
**Methodology:** Gstack `/sprint-plan` discipline + carryover from May 30 §7. Owner-aware (you / collaborator / async).

---

## TL;DR

9 calendar days. ~5-7 person-days of effort with one builder + Claude Code parallelism. The May 30 sprint added 2 days for LiFi (Days 4-5) and 1 partnership-outreach day (Day 8). The other 7 days are inherited from the May 30 plan — same artifacts, sequenced cleanly with the new contract.

The plan submits to Dreamathon Cohort 2 on Day 9. If life happens and the schedule slips, **Days 1, 4-5 are non-negotiable**; everything else is sequenced after.

---

## A. Prerequisites (do this BEFORE Day 0)

| Item | How long | Status |
|---|---:|---|
| LiFi Partner Portal account (`portal.li.fi/signup`) | 5 min | TODO |
| LiFi API key + integrator name `kinetic` | 15 min | TODO |
| Somnia mainnet SOMI for deploy gas | wait for faucet | TODO |
| LiFi BD email contact (via `li.fi/contact-sales`) | 10 min | TODO |
| Verify Foundry version + OpenZeppelin v5 in `contracts/lib/` | 5 min | TODO |

---

## B. Day 0 — Saturday June 1 (TODAY) — Gating discovery + setup

The most important task is confirming chain coverage.

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 30 min | You | **Run `curl 'https://li.quest/v1/chains' \| jq '.chains[] \| select(.id == 5031 or .id == 50312)'`** | Either output OR an empty result. Document it. |
| 30 min | You | If chain found → note LiFi router address for Somnia. If not → set partnership pivot in Day 8 plan. | Decision logged in this file's §G |
| 30 min | You | LiFi Partner Portal signup; get API key | Key in `backend/.env.example` as `LIFI_API_KEY` |
| 30 min | You | LiFi BD outreach prep — draft email (see §F.2) | Drafted, NOT sent yet |
| 1 hr | You/Async | Confirm Somnia Agents Platform addr `0x037Bb9...6776` is current | `forge test --match-contract SomniaTest --via-ir` passes |
| 1 hr | You/Async | Read `01-lifi-mastery.md` + `02-somnia-lifi-fit-and-gaps.md` end-to-end | Mental model locked |

**Acceptance:** chain-coverage decision recorded in §G. Partner Portal active. Foundry tests green.

---

## C. Day 1 — Sun June 2 — Mainnet deploy + README front door

(Inherited from May 30 plan, unchanged.)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-3 hrs | You | `forge script script/05_DeploySomnia.s.sol --rpc-url somnia_mainnet --broadcast --via-ir` | Deployed; `deployments/5031.json` updated; verified on `explorer.somnia.network` |
| 1-4 hrs | You | Rewrite `README.md` top section: lead with **"Kinetic — cross-chain agentic DeFi on Somnia, powered by LiFi."** Move Uniswap v4 / Morph / Base content to "Multi-rail" section. | Top section reflects June 1 positioning from `02 §5` |
| 1 hr | You | Deploy 3 ERC-8004 registries (Identity, Reputation, Validation) to Somnia mainnet | Registries live; Kinetic registered as agent #1 |
| 30 min | You | Build-in-public post #1 with explorer link | Posted on X, tagging `@SomniaDevs`, `@SomniaEco`, `@CrackedLabsXYZ` |

**Acceptance:** mainnet contracts live. README leads with new positioning. ERC-8004 first-mover claim valid.

---

## D. Day 2 — Mon June 3 — `/somnia` page baseline + skill manifest

(Inherited from May 30 plan, with one addition: scaffold for Day 4 Widget.)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-4 hrs | You | Build `frontend/src/pages/Somnia.tsx` baseline (without Widget yet — Day 4 adds it) | Page renders persona section + 4-rail diagram + live `/api/v2/agent/stats` panel |
| 1-2 hrs | You | Rename `/.well-known/morph-skill.json` → `/.well-known/agentic-skill.json`. Expand `chains: [base, morph-hoodi, x-layer, somnia-mainnet, somnia-testnet]`. **Add `tools: [cross-chain-trade-via-lifi]`** (NEW). 301 redirect from old URL. | Manifest validates JSON; redirect works |
| 1 hr | You | Add `/somnia-api/*` to routes-listed array in OpenAPI metadata | OpenAPI passes spec validation |
| 30 min | You | Build-in-public post #2 with `/somnia` page screenshot + manifest snippet | Posted |

**Acceptance:** `/somnia` page renders baseline. Manifest shipped with `cross-chain-trade-via-lifi` tool listed.

---

## E. Day 3 — Tue June 4 — Reference buyer + first demo video

(Inherited from May 30 plan, unchanged.)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-2 hrs | You | Write `contracts/src/SomniaBuyerExample.sol` — minimal Solidity contract that calls `SomniaAgentMarket.requestVerdict()` and logs the verdict. ~30 LOC. | Foundry test passes |
| 1-2 hrs | You | Deploy `SomniaBuyerExample` to mainnet; trigger one paid call from a Foundry script | 4 explorer tabs ready (request, consensus, callback, treasury) |
| 1-4 hrs | You | Record 90s demo video v1: open `/somnia`, click "Try contract pay" CTA, show 4 explorer tabs. Voice-over: "30 lines of Solidity, one paid verdict, atomic." | Video uploaded to YouTube unlisted |

**Acceptance:** B2B demo video v1 recorded, demonstrates the May-30 anchor pitch (Gap 3).

---

## F. Day 4 — Wed June 5 — **NEW** — `CrossChainCardExecutor` + LiFi Widget

This is the **highest-leverage day in the new sprint.** Two independent tracks, both ~half a day each.

### F.1 Track A — Contract layer (~4 hrs)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1 hr | You | Create `contracts/src/CrossChainCardExecutor.sol` per spec in `03 §2` | Compiles |
| 1.5 hrs | You | Write `contracts/test/CrossChainCardExecutor.t.sol` — 10 tests per spec | All tests pass |
| 30 min | You | Create `contracts/script/06_DeployCrossChainCardExecutor.s.sol` | Constructs against staged env vars |
| 1 hr | You | Deploy to Somnia mainnet | Verified on explorer; address recorded |

### F.2 Track B — Frontend Widget integration (~3 hrs)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 30 min | You | `npm install @lifi/widget @lifi/sdk` in `frontend/` | Lockfile updated |
| 1 hr | You | Create `frontend/src/hooks/useLiFi.ts` per spec in `03 §3.3` | Type-checks; hook callable |
| 1 hr | You | Inject `<LiFiWidget />` + `useLiFi()` into `Somnia.tsx` | Widget renders; styling matches Kinetic palette |
| 30 min | You | Create `frontend/src/abi/CrossChainCardExecutor.ts` (export ABI from Foundry artifact) | ABI exported, hook can `writeContract` |

### F.3 Day 4 wrap-up (~30 min)

| Time | Owner | Task |
|---|---|---|
| 30 min | You | Build-in-public post #3: "CrossChainCardExecutor live on Somnia mainnet — verdict-bound, LiFi-routed." Post with deploy tx hash. |

**Acceptance:** Cross-chain executor live on Somnia mainnet. `/somnia` page has the LiFi Widget rendering. `useLiFi()` hook can call `executeWithVerdict`.

---

## G. Day 5 — Thu June 6 — **NEW** — Backend `/lifi-quote` + cross-chain demo video

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 2 hrs | You | Create `backend/app/lifi_proxy.py` with `/somnia-api/lifi-quote` and `/somnia-api/lifi-status` endpoints per `03 §4` | Endpoints respond locally + on staging |
| 1 hr | You | Tests in `backend/tests/test_lifi_proxy.py` covering happy path + LiFi 4xx/5xx + verdict-skip | Tests pass |
| 30 min | You | Update `backend/app/main.py` to register the new router | Spec validation passes |
| 1 hr | You | Wire `/somnia` page's swipe handler → `useLiFi.quoteAndExecute()` → see executor execute on chain | End-to-end test: swipe a card, observe successful cross-chain trade in explorer |
| 1.5 hrs | You | Re-record demo video v2: this time show the FULL FLOW. User on Base, swipes a card, watches the toast progress through "verdict → quote → bridge → swap → done", final balance lands on Somnia. 2 minutes total. | Video uploaded; embedded on `/somnia` page |
| 30 min | You | Build-in-public post #4: the cross-chain video. Tag `@lifiprotocol`, `@SomniaDevs`. | Posted |

**Acceptance:** Full cross-chain swipe demo working end-to-end on mainnet. Video shows Base → Somnia in 2 minutes (or testnet if mainnet flow gated by liquidity).

---

## H. Day 6 — Fri June 7 — Pitch document + persona

(Inherited from May 30 plan; refresh paragraph for LiFi.)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-2 hrs | You | Draft Dreamathon Cohort 2 application paragraph (~250 words). Use template below. | Drafted; reviewed |
| 1-2 hrs | You | Write `docs/SOMNIA-PERSONA-Builder.md` ICP-1 doc | Persona doc shipped |
| 30 min | You | Build-in-public post #5: the persona doc + application sneak peek | Posted |

**Application paragraph (draft):**

> Kinetic is the first agentic DeFi product native to Somnia, and the first using LiFi for cross-chain agentic execution. End users swipe cards to receive AI-verified trading verdicts (5,816+ on-chain resolved predictions on Initia EVM @ 60.8% accuracy, ported to Somnia via JSON API agent). Builders pay STT to consume those verdicts inside their own Somnia contracts via `SomniaAgentMarket` — the first contract-pays-contract verdict marketplace on the chain. The verdicts are produced by a tool-calling LLM running through Somnia Agents (Technical + Sentiment + Fundamentals reconciled via consensus). Cross-chain execution is routed through `CrossChainCardExecutor` + LiFi — a user with USDC on Base can swipe a card on Manila Wi-Fi and have the trade land atomically on Somnia. Three-anchor moat: (1) 12-month verifiable accuracy track record, (2) first contract-pays-contract verdict primitive, (3) first sanctioned cross-chain agentic execution pattern on Somnia. Live: `ai.overguild.com/somnia`. Repo: `github.com/phamdat721101/signal`. Mainnet tx + Base→Somnia cross-chain demo: `[link]`.

---

## I. Day 7 — Sat June 8 — Tutorial + integration example

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-3 hrs | You | Write `docs/SOMNIA-LIFI-INTEGRATION.md` — step-by-step "how to consume Kinetic verdicts cross-chain via LiFi" with copy-pasteable Solidity + TS | Tutorial published |
| 1-2 hrs | You | Cross-post tutorial to dev.to + Hashnode + Mirror | Cross-posts live with canonical URL |
| 30 min | You | Build-in-public post #6: the tutorial + 1-screenshot Solidity example | Posted |

**Acceptance:** Tutorial published. Other Somnia builders can fork the `CrossChainCardExecutor` pattern.

---

## J. Day 8 — Sun June 9 — **NEW** — LiFi BD outreach + ecosystem signaling

This day exists because the LiFi integration is also a partnership lever, not just a product feature.

### J.1 LiFi BD outreach

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1 hr | You | Send the LiFi BD email drafted on Day 0. Updated with: deploy tx hashes, demo video link, tutorial link. | Sent via `li.fi/contact-sales` |
| 30 min | You | Send a parallel cold message via X DM to `@lifiprotocol` with the demo video | Sent |

**LiFi BD email template:**

> **Subject:** Cross-chain agentic-DeFi reference integration on Somnia — LiFi-powered
>
> Hi LiFi BD team,
>
> We're Kinetic — `ai.overguild.com` — a multi-rail agentic-DeFi product (Base + Morph + X Layer + Somnia, 5,816 on-chain resolved AI predictions @ 60.8%). Last week we deployed a Somnia mainnet integration that uses LiFi for cross-chain execution (`CrossChainCardExecutor.sol`, verdict-bound, slippage-guarded, MIT-licensed at [github link]).
>
> The integration treats LiFi's `/v1/quote` response as the canonical execution shape for AI verdicts: verdict produces tool-call → tool-call goes to LiFi router → bridge + swap atomically. We're applying to Somnia Dreamathon Cohort 2 with this as one of three anchor pitches.
>
> Two asks:
> 1. **Confirm Somnia chain support status.** [Note coverage findings from Day 0 here.] If Somnia isn't yet supported, we'd love to be the integration partner advocating for it — we have volume + a Cohort 2 timeline.
> 2. **Reference integration interest.** Would you be open to listing Kinetic as a "For Agents" reference customer once we hit measurable volume? Demo video here: [link]
>
> Happy to do a 30-min call any time. Thanks for the great infra.
>
> [Pham]
> [Email]

### J.2 Somnia DevRel outreach (parallel)

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 30 min | You | Email `@emreyeth` (or whoever the current Somnia DevRel is) with the LiFi-Kinetic integration | Sent |
| 30 min | You | Drop into Somnia Discord: announce the LiFi pattern + offer to help other builders fork it | Posted |

### J.3 Ecosystem amplification

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1 hr | You | Build-in-public post #7: "We just deployed the first LiFi-powered cross-chain agentic execution on Somnia. Forkable pattern. Tutorial + repo." | Posted, tagged `@lifiprotocol` `@SomniaEco` `@SomniaDevs` `@CrackedLabsXYZ` `@supafund_xyz` |

**Acceptance:** LiFi BD email sent. Somnia DevRel notified. Ecosystem-amplification post live.

---

## K. Day 9 — Mon June 10 — Submit + closing

| Time | Owner | Task | Acceptance |
|---|---|---|---|
| 1-2 hrs | You | Submit Dreamathon application via `dreamathon.supafund.xyz` with: 250-word paragraph, demo video, repo, live URL, all tx hashes | Submission confirmed; reference number recorded |
| 30 min | You | Email `[email protected]` with the application reference + a polite ping to DevRel | Sent |
| 1 hr | You | Build-in-public post #8 (the closing): "Submitted. Six anchors live on Somnia mainnet. Three of them LiFi-powered." | Posted |
| 30 min | You | Internal retro: what shipped, what slipped, what's next | Notes captured |

**Acceptance:** application submitted on time. Retro complete.

---

## L. Metrics dashboard (track daily during sprint)

| Metric | Day 1 target | Day 5 target | Day 9 target |
|---|---:|---:|---:|
| Somnia mainnet deploys | 4 contracts | 5 contracts | 5 contracts (+ ERC-8004) |
| LiFi quotes successfully executed | 0 | 5 (testnet) | 25 (testnet + mainnet if available) |
| Build-in-public posts | 1 | 4 | 8 |
| Twitter impressions on `@SomniaDevs`-tagged posts | — | 1K | 5K |
| Foundry tests passing | 8 | 18 | 18 |
| Demo video views | 0 | 100 | 500 |

---

## M. Risk-management checklist (run daily)

- [ ] Foundry tests green
- [ ] Mainnet contracts not paused
- [ ] LiFi API key not rate-limited
- [ ] LiFi `/v1/chains` still includes Somnia (or pivot active)
- [ ] No security disclosures from LiFi or OpenZeppelin
- [ ] Backend health endpoint returning 200 on `/somnia-api/*`
- [ ] Build-in-public cadence holding

---

## N. Decision points (where to pause + reassess)

### End of Day 0
- **Did `/v1/chains` return Somnia?** If yes, proceed with consume strategy. If no, switch Day 8 plan to partnership-first instead of consumption-first.

### End of Day 4
- **Is `CrossChainCardExecutor` deployed and the Widget rendering?** If yes, proceed to Day 5. If no, defer Day 5 by 1 day; submit on Day 10 instead of Day 9.

### End of Day 7
- **Are the 3 anchors (B2B marketplace + cross-chain executor + ERC-8004) all demonstrably live on mainnet with explorer links?** If yes, application paragraph writes itself. If no, re-prioritize Day 8 to fix the gap before Day 9 submission.

---

## O. What this plan deliberately does NOT do

- **Does not ship `LiFi Composer` integration.** That's Phase 2 (multi-step intent flows). Hold for Q3.
- **Does not ship `LiFi Earn` integration.** Treasury yield is interesting but orthogonal to Cohort 2.
- **Does not ship Tagalog/Bahasa GTM mode.** Defer until post-Cohort.
- **Does not chase agentic.market listing.** Coinbase doesn't index Somnia chain 5031 yet; wait for them.
- **Does not enable LiFi partner fees.** 0 bps for Cohort 2 demo. Flip to 5-10 bps post-cohort.
- **Does not deploy on more than one chain in sprint.** Somnia mainnet is the deployment target. Other chains only at quote-source level via LiFi.

---

## P. After Day 9 — what comes next

If Cohort 2 admits Kinetic, the 12-week incubator runs alongside continued product. Roadmap highlights:

| Week | Deliverable |
|---|---|
| Cohort wk 1-2 | Onboarding + first benchmark snapshot |
| Cohort wk 3-4 | LiFi Composer integration (multi-step flow) |
| Cohort wk 5-6 | x402 facilitator on Somnia (Gap 1, score 11) |
| Cohort wk 7-8 | Multi-agent debate on Somnia LLM Inference (Gap 5; pending Phase 2 of Somnia Agents) |
| Cohort wk 9-10 | Tagalog/Bahasa GTM (Gap 6) |
| Cohort wk 11-12 | $20K cohort award presentation + post-cohort GTM rollout |

If Cohort 2 doesn't admit, the same artifacts shipped during this sprint still constitute the strongest agentic-DeFi presence on Somnia. The product is real either way.

---

## Q. Cross-references

- LiFi mastery: [`01-lifi-mastery.md`](./01-lifi-mastery.md)
- Updated gap analysis: [`02-somnia-lifi-fit-and-gaps.md`](./02-somnia-lifi-fit-and-gaps.md)
- Integration architecture: [`03-kinetic-lifi-integration-architecture.md`](./03-kinetic-lifi-integration-architecture.md)
- May 30 build plan (the 7-day sprint we extended): [`../2026-05-30-somnia-gap-and-build-plan/05-kinetic-build-plan.md`](../2026-05-30-somnia-gap-and-build-plan/05-kinetic-build-plan.md)
- May 30 Dreamathon GTM checklist: [`../2026-05-30-somnia-gap-and-build-plan/06-gtm-and-action-list.md`](../2026-05-30-somnia-gap-and-build-plan/06-gtm-and-action-list.md)

---

**Action this afternoon (Day 0):** run the `/v1/chains` curl, claim a LiFi Partner Portal account, and read 01 + 02 + 03 end-to-end. Tomorrow (Day 1) is Somnia mainnet deploy + README rewrite. Two days of focused work compounds into 6 anchor pitches by submission day.
