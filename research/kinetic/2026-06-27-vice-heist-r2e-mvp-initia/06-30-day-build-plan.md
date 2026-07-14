# 06 — 30-day build plan (Jun 30 – Jul 27, 2026)

> The brief asks for "Week 2 playable target." We hit it on **Sat Jul 11, Day 14**. Full MVP ships **Sun Jul 27, Day 30**.

## Sprint envelope

| Anchor | Value |
|---|---|
| **Sprint window** | Tue Jun 30 — Sun Jul 27, 2026 (28 days) |
| **Calendar buffer** | +2 days Day 29-30 for Initia review back-and-forth |
| **Total Pham hours** | ~118h (~4.2h/day avg, capped at 6h/day, mandatory Sundays = 0h rest) |
| **Mandatory rest** | Sun Jul 5 · Sun Jul 12 · Sun Jul 19 · Sun Jul 26 (4 full rest days) |
| **Contract pixel artist** | ~50h paid contract ($1500-$2500 budget) |
| **Total LOC delta** | ~3,400 new (1,180 Solidity + 2,100 Python + 1,800 TSX + 240 TS + 80 SQL — wait, 1180+2100+1800+240+80 = 5,400; consolidate target ~3,400 by leaning hard on existing primitives) |
| **Feature flag** | `FEATURE_HEIST_V1=false` → flip Day-29 after staging soak |
| **Rollback contract** | Master flag + 4 sub-flags for per-tier rollback; existing Kinetic modes byte-identical |

## Week-by-week breakdown

### Week 1: Contracts + Architecture (Days 1-7, Tue Jun 30 — Mon Jul 6)

**Deliverable:** 3 new contracts deployed on Initia EVM testnet `evm-1` with passing Foundry tests.

| Day | Date | Tasks |
|---|---|---|
| 1 | Tue Jun 30 | Project init: new branch `vice-heist`, Foundry scaffold, copy `SignalCardNFT.sol` as base. Decide commit-reveal VRF strategy (Slinky vs server-signed). |
| 2 | Wed Jul 1 | `ViceKey721.sol` — ERC-721 with tier enum + price ladder + 92/5/3 splitter. Foundry tests for mint flow + iUSD approve. |
| 3 | Thu Jul 2 | `ViceRewardPool.sol` — pool custody + `settleWeek(weekIndex, merkleRoot)` + EIP-712 signed by backend operator. Reentrancy guards. Foundry tests. |
| 4 | Fri Jul 3 | `ViceHeistRun.sol` — run lifecycle: `startRun(keyId, vrfCommit)` → `chooseRoom(runId, choiceIdx, signedVrf)` → `bankRun(runId)` / `failRun(runId)`. Integration tests. |
| 5 | Sat Jul 4 | Wire 3 contracts together + integration test (full Pier-tier run from mint → choose × 5 → bank → claim). 30+ tests passing. |
| 6 | **Sun Jul 5** | **REST** |
| 7 | Mon Jul 6 | Deploy contracts to `evm-1` testnet via Foundry script. Update `deployments/2124225178762456-vice-heist.json`. Smoke test: mint Pier key + start run + complete 5 rooms + bank. Hardcoded 24-hour grant for `serverOperator` role. |

**Day 7 ship gate:** All 3 contracts live on `evm-1`. Foundry tests passing (~40 total). Smoke test green via `cast send`.

### Week 2: Backend + Frontend Skeleton + Week-2 Playable (Days 8-14, Tue Jul 7 — Sat Jul 11)

**Deliverable:** Full Pier-tier playable end-to-end. Free demo + onchain mode. The Week-2 brief milestone.

| Day | Date | Tasks |
|---|---|---|
| 8 | Tue Jul 7 | Backend: `migrations/030_vice_heist.sql` with 5 new tables. New module `backend/app/heist_engine.py` skeleton. DB schema deployed via Supabase. |
| 9 | Wed Jul 8 | Backend: `heist_engine.py` — procedural room generator (60 base templates × 4 tiers = MVP set), VRF seeder, run state machine, idempotency keys reusing `chain_ops.py`. |
| 10 | Thu Jul 9 | Backend: 8 new REST endpoints — `POST /heist/runs/start`, `POST /heist/runs/{id}/choose`, `POST /heist/runs/{id}/bank`, `GET /heist/leaderboard`, `GET /heist/replay/{id}`, `GET /heist/admin`, `GET /heist/demo/run`, `POST /heist/items/use`. Pydantic models. |
| 11 | Fri Jul 10 | Frontend: `pages/Heist.tsx` — Pier landing → free demo flow (3 rooms, deterministic seed). `components/RoomChoice.tsx` — 3-button risk picker with visible probabilities. Pixel-art Tailwind v4 styling. |
| 12 | Sat Jul 11 | **★ Week-2 Playable Target ★** — Frontend: Vice Key purchase modal + onchain Pier run flow + bank-or-push prompt + post-run summary. Smoke test full end-to-end manually. Deploy to staging at `vice-heist-staging.kinetic.dev`. |
| 13 | **Sun Jul 12** | **REST** |
| 14 | Mon Jul 13 | Send private demo URL to Nim/Initia + 5 friends. Collect feedback. Fix immediate issues. |

**Day 14 ship gate:** Pier tier playable end-to-end. Demo + onchain mode both work. Backend tracking visible at `/heist/admin`. Demo URL delivered to Nim.

### Week 3: AI Crew Helper + Mansion/Vault Tiers (Days 15-21, Tue Jul 14 — Mon Jul 20)

**Deliverable:** AI Crew Helper live + 3 additional tiers ready.

| Day | Date | Tasks |
|---|---|---|
| 15 | Tue Jul 14 | Agent-provider sidecar: 3 new x402 paid tools — `reveal-room`, `hint-current`, `save-run`. Stiletto system prompt + Anthropic API integration. Manual test via curl. |
| 16 | Wed Jul 15 | Frontend: AI Crew Helper modal — Stiletto portrait + 3-button picker + payment confirmation flow via n-payment client. Streaming UI for hint/reveal responses. |
| 17 | Thu Jul 16 | Backend: `heist_engine.py` — Mansion tier 6-room procedural generation. 15 new Mansion room templates. Frontend: Mansion district pixel-art splash + Vice Key Mansion design. |
| 18 | Fri Jul 17 | Backend: Vault tier 7-room generation. 15 new Vault templates with laser/guard tile pieces. Frontend: Vault splash + Vice Key Vault design. |
| 19 | Sat Jul 18 | Backend: weekly pool settle cron job — `scheduler.py` heist_settle_weekly Sun 00:00 UTC. Merkle root construction + EIP-712 sign. Frontend: claim flow on `/heist/claim`. |
| 20 | **Sun Jul 19** | **REST** |
| 21 | Mon Jul 20 | Casino tier 8-room generation. 15 Casino templates. Casino district splash + Vice Key Casino design + Jackpot animation. Frontend: rare-event UI (Diamond Drop + Jackpot + Hot Pursuit). |

**Day 21 ship gate:** All 4 tiers playable. AI Crew Helper live. Weekly pool settler running on test schedule. 30+ Vice Keys minted on testnet from internal QA + 5 friends.

### Week 4: Polish + Distribution + Launch (Days 22-28, Tue Jul 21 — Sun Jul 27)

**Deliverable:** Public launch ready. Farcaster Mini App + Base App support. Day-1 metrics dashboard live.

| Day | Date | Tasks |
|---|---|---|
| 22 | Tue Jul 21 | Frontend polish: 4 hero shots into landing page, animated GIFs, mobile responsive QA on iPhone/Android. Sound effects integration (24 .wav files). |
| 23 | Wed Jul 22 | Frontend: chiptune music integration. 4 tracks loop per tier. Mute toggle persisted to localStorage. Audio context unlock on first user gesture (mobile). |
| 24 | Thu Jul 23 | Farcaster Mini App: `farcaster.json` manifest + quick-auth via Privy-Farcaster bridge + cast-share button on run results. Test in Warpcast. |
| 25 | Fri Jul 24 | Base App wrapper: QA full flow on Coinbase Wallet on iOS + Android. Submit to Coinbase Wallet Mini App directory. |
| 26 | Sat Jul 25 | End-to-end QA: 10 full Casino-tier runs by Pham + 3 testers. Fix any P0 bugs. Final pixel-art touch-ups. |
| 27 | **Sun Jul 26** | **REST** |
| 28 | Mon Jul 27 | **Launch day.** Flip `FEATURE_HEIST_V1=true` at 12:00 UTC. Send launch announcement on X + Farcaster + Initia Discord. First 100 users get free Vice Key. Submit Initia VIP whitelist application with Day-28 metrics attached. |

### Days 29-30 — Hardening + Initia review (Tue Jul 28 — Wed Jul 29)

| Day | Date | Tasks |
|---|---|---|
| 29 | Tue Jul 28 | Day-1 retro. Backend tracking metrics review. Bug fixes from launch traffic. Submit signed report to Nim with metrics. |
| 30 | Wed Jul 29 | Day-30 milestone close. Apply for Initia ecosystem grant ($25K-$100K target). Substack #19 retro post. |

## 5 sub-PRDs

For implementation rigor, the work decomposes into 5 sub-PRDs:

### PRD-A — Smart contracts (Days 1-7)

- `ViceKey721.sol` + `ViceRewardPool.sol` + `ViceHeistRun.sol`
- Reuses `iUSD`, `ConvictionEngine`, `ProofOfAlpha`, `RewardEngine`, `SessionVault`
- 1,180 LOC new Solidity
- ~40 Foundry tests
- Deploy script `script/08_DeployViceHeist.s.sol`

### PRD-B — Backend (Days 8-14, with overlap)

- 5 new tables (single migration `030_vice_heist.sql`)
- `heist_engine.py` (~600 LOC) — procedural room gen + run state machine
- 8 new endpoints in `agent_api.py` / `main.py`
- Scheduler cron `heist_settle_weekly` (~200 LOC)
- ~2,100 LOC new Python

### PRD-C — Frontend (Days 11-22)

- `pages/Heist.tsx` (~600 LOC)
- `hooks/useHeistRun.ts` (~250 LOC)
- 8 components (RoomChoice, BankPushPrompt, AICrewHelperModal, VicePurchase, ItemBar, ReplayViewer, Leaderboard, TierPicker)
- Pixel-art asset integration
- ~1,800 LOC new TSX

### PRD-D — AI Crew Helper (Days 15-17)

- 3 new tools in `agent-provider/src/tools.ts`
- Stiletto personality + Anthropic API client
- x402 paywall integration (reuse existing)
- ~240 LOC new TypeScript on sidecar

### PRD-E — Distribution wrappers (Days 24-26)

- Farcaster Mini App manifest + cast-share
- Base App QA + submission
- Landing page hero copy + 4 hero shots
- Launch communications kit

## 78 bite-sized tasks (writing-plans style)

Tasks are 1-3h each, ordered chronologically. Pham's daily checklist runs through these.

```
Day 1   T-01  Create branch vice-heist, init Foundry structure
Day 1   T-02  Decide VRF strategy: Slinky vs server-signed; write ADR
Day 1   T-03  Define iUSD interface ABI (already exists, verify)
Day 2   T-04  Write ViceKey721.sol skeleton + price ladder enum
Day 2   T-05  Implement mint() with 92/5/3 split
Day 2   T-06  Foundry test: mint reverts on insufficient iUSD
Day 2   T-07  Foundry test: mint emits KeyPurchased
Day 2   T-08  Foundry test: 92/5/3 distribution math correct
Day 3   T-09  Write ViceRewardPool.sol with settleWeek + claim
Day 3   T-10  EIP-712 typed-data for Merkle root signing
Day 3   T-11  Foundry test: settleWeek with mock merkle proof
Day 3   T-12  Foundry test: claim with valid proof succeeds
Day 4   T-13  Write ViceHeistRun.sol with state machine
Day 4   T-14  startRun(keyId) consumes Vice Key + commits vrf
Day 4   T-15  chooseRoom() with signed VRF reveal verification
Day 4   T-16  bankRun() emits BankSettled
Day 4   T-17  failRun() emits RunFailed
Day 5   T-18  Integration test: full Pier-tier run end-to-end
Day 5   T-19  Integration test: AI Crew Helper-equivalent (server-signed save-roll)
Day 5   T-20  Reentrancy + ownership audit pass
Day 7   T-21  Write deploy script script/08_DeployViceHeist.s.sol
Day 7   T-22  Deploy to evm-1 testnet, verify on scan.testnet.initia.xyz
Day 7   T-23  Smoke test from cast send (mint → run → bank → claim)
Day 7   T-24  Update deployments/2124225178762456-vice-heist.json
Day 8   T-25  Write migrations/030_vice_heist.sql with 5 tables + indexes
Day 8   T-26  Apply migration to Supabase staging + production
Day 8   T-27  Generate Pydantic models from schema in heist_models.py
Day 9   T-28  Implement heist_engine.py room generator (60 templates JSON)
Day 9   T-29  VRF seeder with commit-reveal flow
Day 9   T-30  Run state machine in heist_engine.RunState
Day 10  T-31  Endpoint POST /heist/runs/start (auth + start run)
Day 10  T-32  Endpoint POST /heist/runs/{id}/choose (commit choice)
Day 10  T-33  Endpoint POST /heist/runs/{id}/bank (bank treasure)
Day 10  T-34  Endpoint GET /heist/leaderboard?week=N
Day 10  T-35  Endpoint GET /heist/replay/{id}
Day 10  T-36  Endpoint GET /heist/admin (dashboard)
Day 10  T-37  Endpoint POST /heist/demo/run (free demo, no auth)
Day 10  T-38  Endpoint POST /heist/items/use (consume item)
Day 11  T-39  Frontend: pages/Heist.tsx skeleton
Day 11  T-40  Frontend: hooks/useHeistRun.ts (calls backend)
Day 11  T-41  Frontend: components/RoomChoice.tsx (3-button picker)
Day 11  T-42  Frontend: components/BankPushPrompt.tsx
Day 11  T-43  Frontend: Tailwind v4 pixel-art styling rules
Day 12  T-44  Frontend: components/VicePurchaseModal.tsx (InterwovenKit sign)
Day 12  T-45  Frontend: post-run summary screen
Day 12  T-46  Frontend: integrate first 8 Aseprite sprites from artist
Day 12  T-47  Deploy frontend to vice-heist-staging.kinetic.dev
Day 12  T-48  ★ Manual smoke test: full Pier run end-to-end ★
Day 14  T-49  Send demo URL to Nim/Initia team
Day 15  T-50  Agent-provider: src/tools.ts add 3 paid Stiletto tools
Day 15  T-51  Anthropic API client wrapper for Stiletto persona
Day 15  T-52  Manual test x402 paid call flow (curl + n-payment)
Day 16  T-53  Frontend: AICrewHelperModal with Stiletto portrait
Day 16  T-54  Streaming UI for hint/reveal responses
Day 16  T-55  Wallet integration: trigger x402 sign + settle via n-payment
Day 17  T-56  Backend: Mansion tier 15 room templates
Day 17  T-57  Frontend: Mansion district pixel-art splash integration
Day 17  T-58  Frontend: Vice Key Mansion NFT art display in modal
Day 18  T-59  Backend: Vault tier 15 room templates with laser tiles
Day 18  T-60  Frontend: Vault district splash + Vice Key art
Day 19  T-61  Scheduler: heist_settle_weekly cron Sun 00:00 UTC
Day 19  T-62  Merkle root construction + signed payload + on-chain submit
Day 19  T-63  Frontend: /heist/claim page with Merkle proof generation
Day 21  T-64  Backend: Casino tier 15 templates with jackpot logic
Day 21  T-65  Frontend: Casino splash + Vice Key Casino + jackpot animation
Day 22  T-66  Pixel-art assets: integrate all 60 room template tiles
Day 22  T-67  Mobile responsive QA (iPhone Safari + Android Chrome)
Day 23  T-68  Sound effects integration (24 .wav files)
Day 23  T-69  Chiptune music tracks per tier
Day 24  T-70  Farcaster Mini App manifest /.well-known/farcaster.json
Day 24  T-71  Quick-auth Farcaster → Initia wallet bridge
Day 24  T-72  Cast-share button on run results page
Day 25  T-73  Base App QA on Coinbase Wallet (iOS + Android)
Day 25  T-74  Submit Vice Heist to Coinbase Wallet Mini App directory
Day 26  T-75  Final QA: 10 full Casino runs by Pham + 3 testers
Day 26  T-76  P0 bug fixes
Day 28  T-77  ★ Launch ★ — flip FEATURE_HEIST_V1=true, send announcements
Day 28  T-78  Submit Initia VIP whitelist application with Day-28 metrics
```

## Pham daily cadence

| Time | Block | Activity |
|---|---|---|
| 06:00-07:00 | Morning brew | Review yesterday's metrics, brief check on agent-provider sidecar health |
| 07:00-12:00 | Deep work block | Solidity / Python / TSX core implementation (5h) |
| 12:00-13:00 | Lunch + family | Off |
| 13:00-15:00 | Comms + BD | Initia DMs, Substack, Substack drafts (2h) |
| 15:00-17:00 | Testing block | QA, debugging, smoke tests (2h) |
| 17:00-19:00 | Family | Off |
| 19:00-20:00 | Optional 4th hour | Reserved for crunch days only |

Total: **~6h/day** of focused work, with mandatory Sunday rest = ~36h/week × 4 weeks = ~144h ceiling. Budget is 118h (~82% utilization), leaving 26h buffer.

## Ship gates

### Day-7 gate (Mon Jul 6)
- 3 contracts deployed on `evm-1`
- Foundry tests green (≥35 passing)
- Smoke test via cast send works
- **Decision rule:** if 2+ Foundry tests are intermittently failing → halt + audit. If <3 contracts deployed → halt + reassess.

### Day-14 gate (Sat Jul 11) — THE WEEK-2 PLAYABLE
- Pier tier playable end-to-end
- Free demo works (no wallet) + onchain mode works (with wallet)
- Backend tracking visible at `/heist/admin`
- 5 manual full runs successful
- Demo URL delivered to Nim
- **Decision rule:** if ANY of the above is red → halt sprint, retro, choose between extending sprint by 1 week OR cutting scope (drop Casino tier, ship 3 tiers + AI Crew). Halting is acceptable; demo-broken is not.

### Day-21 gate (Mon Jul 20)
- All 4 tiers playable
- AI Crew Helper live with 3 tools
- Weekly pool settler tested in dry-run mode
- 30+ keys minted on testnet
- **Decision rule:** if AI Crew adoption < 5% in QA → consider hiding behind feature flag for soft launch.

### Day-28 gate (Mon Jul 27) — LAUNCH
- 4 tiers polished
- Farcaster Mini App submitted
- Base App QA complete
- Sound + music integrated
- 10 testers cleared QA
- **Decision rule:** ≥3 of 5 ship criteria → flip flag at 12:00 UTC. <3 → delay 24-48h.

## What we explicitly defer (Day-30+)

| Feature | Why deferred | When |
|---|---|---|
| Cross-chain Vice Key bridge to Somnia / Base | IBC complexity | Day-60 |
| PvP heist (2-4 player crew formation) | Adds matchmaking + sync exploit surface | Day-90 |
| Heist Crew NFTs (tradeable agent personas) | Brief explicit: no marketplace MVP | Day-90+ |
| ZK-proven runs | Cost / complexity | Day-180 |
| Initia L1 mainnet deploy | iUSD mainnet pending | Day-60 (post-VIP whitelist) |
| Vice Heist Season 2 (new tier, new district) | Content scale | Day-120 |
| Multi-language support (Vietnamese, Korean) | Pham's APAC audience | Day-60 |

## Support asks to Initia / Nim (recap)

From [`00-tldr.md`](./00-tldr.md):

1. **Sub-domain on initia.xyz** (or `vice-heist.initia.xyz`)
2. **VIP whitelist fast-track** — 7-day review after Day-30 submission
3. **iUSD on mainnet** when Vice Heist graduates Day-60
4. **Co-marketing post** from `@Initia_Official` launch day
5. **Vice Key NFT mirror** on Initia L1 NFT module (optional)

No grant ask in Week-1. We ship the MVP, prove the metrics, apply for ecosystem grant on Day-30 with verified data.

---

**Bottom line for the plan:** 28-day sprint, 78 bite-sized tasks, 4 mandatory rest Sundays, Week-2 playable Sat Jul 11 hits Nim's brief verbatim, public launch Sun Jul 27. The plan is tight but **feasible** because ~85% of the substrate (contracts, backend, frontend, agent-provider) is already in production. The only new content is: 3 contracts + 5 tables + 1 frontend page + 3 agent-tools + asset pipeline. Net engineering shadow ROI: assuming $50/hr opportunity cost, ~$5,900 in Pham-time produces ~$50K-$150K in 90-day pipeline value via Initia ecosystem traction.
