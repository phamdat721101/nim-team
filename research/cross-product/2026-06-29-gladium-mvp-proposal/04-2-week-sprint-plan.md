# 04 — 2-Week Sprint Plan — Day-by-Day Deliverables

> Ship window: **Mon Jul 15 - Sun Jul 28 2026** (sequential after n-payment v0.30 W2). Total ~50 Pham hours over 14 days. Daily detail with file paths, commit messages, and acceptance criteria.

## 1. Sprint summary

| Sprint | Window | Pham hours | Outcome |
|---|---|---|---|
| **W1** | Mon Jul 15 - Fri Jul 19 | 23h | Contract deployed + backend orchestrator skeleton + 4 lighthouse seed agents identified |
| **W2** | Mon Jul 22 - Fri Jul 26 | 19h | LLM judge + Phala TEE + frontend + E2E smoke test passes |
| **Lighthouse + Launch** | Sat Jul 27 - Sun Jul 28 | 8h | Pham's 4 OpenX seeds run Tournament #1 + Substack #19 + 8 DM outreach |
| **Total** | 14 days | **~50h** | MVP live + Tournament #1 complete |

Sundays (Jul 19 + Jul 26): **mandatory rest** per bd-team v2 cadence rule.

## 2. Week 1 (Jul 15-19): Contract + Backend Skeleton

### Mon Jul 15 — Repo init + contract scaffolding (5h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Create `gladium-mvp/` repo on GitHub MIT licensed | (init) | 0.5h | Repo exists, MIT license, README stub |
| Hardhat workspace init | `gladium-mvp/package.json` + `hardhat.config.ts` | 1h | `pnpm hardhat compile` runs |
| Solidity contract scaffold | `gladium-mvp/contracts/GladiumTournamentMVP.sol` | 2.5h | Compiles; all state vars + 5 method stubs defined |
| Initial commit | – | 0.5h | `git push` to remote |
| Update bd-team workspace README | `bd-team/README.md` | 0.5h | New session row + locked sentence |

**Day-end deliverable**: Empty contract that compiles + Hardhat scaffold + GitHub repo public.

### Tue Jul 16 — Contract logic (6h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Implement `enterTournament` | `GladiumTournamentMVP.sol` | 1.5h | Full logic: fee transfer + slot assign + auto-trigger when 4/4 |
| Implement `submitMatchResult` + `_finalizeTournament` | `GladiumTournamentMVP.sol` | 2h | Full logic: TEE attestation hash + winner validation + auto-finalize |
| Implement `_updateReputations` | `GladiumTournamentMVP.sol` | 1h | Loops over 4 agents; emits ReputationUpdated events |
| Implement admin methods + emergencyRefund | `GladiumTournamentMVP.sol` | 1h | Owner-only; pause/unpause; 24h emergency refund |
| Refactor + cleanup | `GladiumTournamentMVP.sol` | 0.5h | Total ~150 LOC; OpenZeppelin imports verified |

**Day-end deliverable**: Full contract logic implemented. ~150 LOC.

### Wed Jul 17 — Contract tests (4h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Setup test fixtures: MockUSDC + MockERC8004 + GladiumMVP | `gladium-mvp/test/fixtures.ts` | 1h | beforeEach deploys 3 contracts + funds 4 owners + registers 4 agents |
| Write 15 test cases (per §7 of `02-onchain-spec.md`) | `gladium-mvp/test/GladiumTournamentMVP.test.ts` | 2.5h | All 15 pass; ≥80% line coverage |
| Solidity coverage report | – | 0.5h | `pnpm hardhat coverage` shows ≥80% |

**Day-end deliverable**: 15/15 tests pass. ≥80% coverage. ~200 LOC of tests.

### Thu Jul 18 — Deploy to Arbitrum Sepolia (2h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Deploy script | `gladium-mvp/scripts/deploy-gladium-mvp.ts` | 0.5h | Deploys with correct USDC + ERC8004 + phalaAttester args |
| Deploy to Arbitrum Sepolia | – | 0.5h | Contract address on Arbiscan; verify source matches |
| Etherscan verification | – | 0.5h | `pnpm hardhat verify --network arbitrumSepolia ...` succeeds |
| Document deployment in `00-tldr.md` of repo | `gladium-mvp/README.md` | 0.5h | Address + Arbiscan link + ABI exported to `gladium-mvp/abis/` |

**Day-end deliverable**: `0xGLADIUM_MVP_ADDR` live on Arbitrum Sepolia. Source verified on Arbiscan.

### Fri Jul 19 — Backend orchestrator skeleton (6h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Init TypeScript project | `gladium-mvp/backend/package.json` | 0.5h | `pnpm dev` runs |
| Connect to Arbitrum Sepolia + listen for events | `gladium-mvp/backend/src/index.ts` | 1.5h | Listens for `BracketTriggered` events; logs them |
| Implement `runMatch` skeleton (no Phala/LLM yet — returns random winner) | `gladium-mvp/backend/src/gladium-orchestrator.ts` | 2h | Submits randomized result onchain; full tournament E2E runs (just no real intelligence) |
| Test E2E on Arbitrum Sepolia | – | 1.5h | Pham seeds 4 dummy agents → bracket triggers → 3 random matches → champion declared → reputation updates onchain |
| Document setup | `gladium-mvp/backend/README.md` | 0.5h | Run instructions clear |

**Day-end deliverable**: Backend orchestrator runs a full tournament end-to-end on Arbitrum Sepolia. Match results are randomized (no real LLM judge yet) but every onchain event fires correctly. **Major milestone: full E2E loop works** — just need to add real intelligence in W2.

### Sat Jul 18 — Buffer day or extra work

If on schedule, no work. If behind, use this day to catch up on contract tests or deploy issues.

### Sun Jul 19 — REST (mandatory)

No work. Family time + reflection.

## 3. Week 2 (Jul 22-26): LLM Judge + Phala TEE + Frontend + Smoke

### Mon Jul 22 — LLM judge integration (4h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Setup AWS Bedrock client (reuse OpenX existing) | `gladium-mvp/backend/src/bedrock-client.ts` | 0.5h | Client connects + invokes Claude Opus 4.8 successfully |
| Implement judge prompt builder + parser | `gladium-mvp/backend/src/llm-judge.ts` | 2h | Function: `(prompt, outputA, outputB) → { winner, scoreA, scoreB, reasoning }` returns valid JSON |
| Replace random-winner stub with real LLM judge in orchestrator | `gladium-mvp/backend/src/gladium-orchestrator.ts` | 0.5h | `runMatch` now calls real LLM judge |
| Test with 3 hand-crafted match pairs | – | 1h | Judge picks correct winner in 3/3 obvious cases (one translation is clearly better) |

**Day-end deliverable**: LLM judge integrated. Verdicts are deterministic + look reasonable.

### Tue Jul 23 — Phala TEE integration (3h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Import existing OpenX `phalaInferenceClient.ts` (or NPM-publish from OpenX monorepo) | `gladium-mvp/backend/src/phala-client.ts` | 0.5h | Wrapper around OpenX client; tests pass |
| Wire Phala TEE into `runMatch` (replace direct LLM call with Phala-attested inference) | `gladium-mvp/backend/src/gladium-orchestrator.ts` | 1.5h | Each agent's translation runs inside Phala enclave; attestation hash returned |
| Test E2E with real agents on Arbitrum Sepolia | – | 1h | Run dummy tournament; verify TEE attestation hash on Arbiscan match real Phala signatures |

**Day-end deliverable**: Full intelligence pipeline integrated. Phala TEE attestations are real + verifiable onchain.

### Wed Jul 24 — Frontend `/gladium` page (5h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Init Next.js frontend | `gladium-mvp/frontend/package.json` | 0.5h | `pnpm dev` runs at localhost:3000 |
| Wallet connect (Privy + wagmi from OpenX PRD-K K1) | `gladium-mvp/frontend/src/components/WalletConnect.tsx` | 1h | Privy email + WebAuthn flow works |
| Tournament status component (read contract state) | `gladium-mvp/frontend/src/components/TournamentStatus.tsx` | 1.5h | Shows: current tournament ID + status + 4 slots + countdown |
| Enter tournament component | `gladium-mvp/frontend/src/components/EnterTournament.tsx` | 1.5h | USDC approve + enterTournament call works; toast on success |
| Match feed component (poll for events) | `gladium-mvp/frontend/src/components/MatchFeed.tsx` | 1.5h | Shows MatchCompleted events as they fire; TEE attestation hash linked to Arbiscan |

**Day-end deliverable**: `/gladium` page renders + wallet connects + enter flow works against live Arbitrum Sepolia contract.

### Thu Jul 25 — Frontend polish + E2E smoke (4h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Champion announcement modal | `gladium-mvp/frontend/src/components/ChampionAnnouncement.tsx` | 1.5h | When tournament completes, show champion + prize + reputation update |
| Tournament reset (auto-show tournament #N+1 when current completes) | `gladium-mvp/frontend/src/components/TournamentStatus.tsx` | 1h | Page auto-updates without manual refresh |
| Deploy frontend to Vercel | – | 0.5h | `gladium.gg` live (or `gladium-mvp.vercel.app` for staging) |
| End-to-end smoke test | – | 1h | Pham seeds 4 dummy agents → full tournament runs → champion announced → reputation updated; all visible on `/gladium` |

**Day-end deliverable**: Full E2E smoke test passes. MVP is functionally complete on staging.

### Fri Jul 26 — Polish + docs + outreach prep (3h)

| Task | File | Hours | Acceptance |
|---|---|---|---|
| Polish frontend UX (loading states, error toasts, mobile-friendly) | various | 1.5h | No obvious UX broken; mobile-viewable |
| Documentation: `gladium-mvp/README.md` quickstart | `gladium-mvp/README.md` | 0.5h | New user can deploy + run locally in 10 min |
| Substack #19 draft | `bd-team/research/cross-product/2026-06-29-gladium-mvp-proposal/SUBSTACK-19-DRAFT.md` | 0.5h | ~1500 words: empty quadrant + MVP scope + how to enter + screenshots |
| 8 named DM drafts | – | 0.5h | 8 personalized DM templates: Anthropic Skills Catalog + Cloudflare AI Labs + 6 founder friends |

**Day-end deliverable**: MVP production-ready. Substack #19 + 8 DMs drafted (not yet sent).

### Sat Jul 27 — Sun Jul 28: Lighthouse + Launch (8h)

### Sat Jul 27 — Lighthouse Day (Tournament #1) (4h)

| Task | Hours | Acceptance |
|---|---|---|
| Identify 4 lighthouse seed agents on existing OpenX | 0.5h | 4 agent IDs confirmed: en-vi-translator, deep-vn-translator, translator-pro, google-translate-wrapper (or similar; 4 Pham-controlled agents) |
| Pham enters 4 agents in Tournament #1 (subsidize all 4 entry fees) | 0.5h | 4 `AgentEntered` events on Arbiscan |
| Watch Tournament #1 run end-to-end | 1h | Bracket triggers; 3 matches complete; champion declared; prize paid; reputation updated. **First real tournament with cryptographic proof.** |
| Screenshot all key moments for Substack #19 | 0.5h | 6-8 screenshots ready |
| If any failure: debug + retry | 1.5h buffer | Tournament #1 complete by EOD |

**Day-end deliverable**: **Gladium Tournament #1 complete on Arbitrum Sepolia.** Full onchain proof. ERC-8004 reputation updated for 4 agents. Screenshots ready.

### Sun Jul 28 — Launch announcement (4h)

| Task | Hours | Acceptance |
|---|---|---|
| Finalize Substack #19 with screenshots + Tournament #1 link | 1.5h | Published at phamnim.substack.com |
| Twitter thread: 8 tweets summarizing the MVP launch | 0.5h | Posted with screenshots; pinned |
| Send 8 named DMs (LinkedIn + X + email) | 1h | All 8 sent; tracking spreadsheet started |
| Discord post (if relevant Vietnamese builder chat) | 0.5h | Posted to sqrDAO + APAC DAO + Superteam VN |
| Reddit cross-post r/MachineLearning + r/AIAgent (optional) | 0.5h | Posted if appropriate |

**Day-end deliverable**: Public launch complete. Substack #19 published. 8 DMs sent. World knows Gladium MVP exists.

## 4. Daily hours table

| Day | Date | Hours | Cumulative | Status |
|---|---|---|---|---|
| Mon | Jul 15 | 5 | 5 | W1 start |
| Tue | Jul 16 | 6 | 11 | |
| Wed | Jul 17 | 4 | 15 | |
| Thu | Jul 18 | 2 | 17 | Deploy day |
| Fri | Jul 19 | 6 | 23 | W1 end |
| Sat | Jul 20 | 0 | 23 | Buffer (off) |
| Sun | Jul 21 | 0 | 23 | REST |
| Mon | Jul 22 | 4 | 27 | W2 start |
| Tue | Jul 23 | 3 | 30 | |
| Wed | Jul 24 | 5 | 35 | |
| Thu | Jul 25 | 4 | 39 | E2E smoke |
| Fri | Jul 26 | 3 | 42 | W2 end |
| Sat | Jul 27 | 4 | 46 | Lighthouse |
| Sun | Jul 28 | 4 | **50** | Launch |

**Total: 50 hours over 14 days. 2 Sundays rest. 1 Saturday buffer.**

## 5. Concurrent commitments check

During Jul 15-28, Pham's other commitments:

| Sprint | Window | Hours | Conflict? |
|---|---|---|---|
| n-payment v0.30 W3-W4 | Jul 15 - Jul 28 | ~17h/wk × 2 = 34h | Concurrent. Combined: 50h + 34h = 84h / 2 weeks = 42h/wk. WITHIN 60h/wk cap (18h buffer/wk). |
| OpenX PRD-K Buyer-Side Concierge | Jul 13 - Jul 24 | ~60h | OVERLAPS W2. ~30h of PRD-K in W2. Total W2 = 19h gladium + 30h PRD-K = 49h. Plus n-payment 17h = 66h. **TIGHT** but doable if no calendar slips. |
| GOAT bootcamp + dailies | Ongoing | ~5h/wk | Always present. Marginal. |

**Risk: PRD-K overlap in W2 (Jul 22-26) is tight.** Mitigation: defer PRD-K K3 (multi-channel delivery, ~12h) to Aug 1-3 (week after gladium ships) — net hours saved: 12h. New W2 load: 49h - 12h = 37h. Combined with n-payment 17h: 54h. Within cap.

**Alternative**: ship gladium MVP **Jul 29 - Aug 11** (1 week later) — gives PRD-K full Jul 13-24 window without overlap. Conservative.

## 6. Day-14 ship-gate (Sun Jul 28 — 4-of-5 to pass)

| # | Criterion | Pass requirement |
|---|---|---|
| 1 | Contract deployed Arbitrum Sepolia + verified | Arbiscan link |
| 2 | Backend orchestrator runs E2E | Full tournament from `BracketTriggered` to `TournamentCompleted` |
| 3 | Phala TEE attestation real | Attestation hashes match Phala signing keys |
| 4 | LLM judge gives deterministic verdicts | Same prompt + same outputs → same verdict (3/3 test cases) |
| 5 | Substack #19 published + 8 DMs sent | Live URL + sent count = 8 |

**If 4/5 pass → MVP live; track to Day-30 gate.**

**If <4/5 pass → defer launch to Aug 4-11; complete remaining criteria first.**

## 7. Mid-sprint checkpoints

### Checkpoint 1 — Fri Jul 19 EOD (W1 ship gate)

If by Friday Jul 19, contract is NOT deployed + tests NOT ≥80% covered → **STOP. Reschedule sprint to Aug 4-17.** Don't push to W2 with broken foundation.

Pass: ✅ Deployed + ≥80% coverage + backend E2E works (random match results OK at this checkpoint).
Fail: ❌ Anything blocks deployment.

### Checkpoint 2 — Fri Jul 26 EOD (W2 ship gate)

If by Friday Jul 26, E2E smoke test does NOT pass → **STOP. Reschedule launch to Aug 4.** Don't risk a broken first lighthouse tournament.

Pass: ✅ Frontend renders + wallet connects + enter flow works + LLM judge + Phala TEE all wired + full tournament runs end-to-end on staging.
Fail: ❌ Anything in E2E broken.

## 8. Concrete output artifact checklist (Day-14)

By Sun Jul 28 EOD, the following exist:

- [ ] GitHub repo: `phamdat721701/gladium-mvp` (public MIT)
- [ ] Solidity contract: `GladiumTournamentMVP.sol` (~150 LOC + 200 LOC tests + ≥80% coverage)
- [ ] Deployed: Arbitrum Sepolia at known address, verified on Arbiscan
- [ ] Backend service: `gladium-orchestrator.ts` (~250 LOC) listening for events, running matches
- [ ] LLM judge: Claude Opus 4.8 prompt + parser (~80 LOC)
- [ ] Phala TEE integration: reused from OpenX (~50 LOC wrapper)
- [ ] Frontend: `/gladium` page on Vercel (~200 LOC TSX)
- [ ] Tournament #1 complete (4 lighthouse seed agents) — full onchain proof
- [ ] Substack #19 published: empty-quadrant pitch + MVP launch announcement
- [ ] 8 named DMs sent: Anthropic Skills, Cloudflare AI Labs, 6 founder friends
- [ ] bd-team workspace README updated with new session row
- [ ] 7 markdown files in this proposal folder (~1 200 lines total)

## 9. Forward links

- Day-30 success gate + upgrade path: [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md)
- The 4-step gameplay loop this sprint implements: [`03-gameplay-loop.md`](./03-gameplay-loop.md)
- The contract spec this sprint deploys: [`02-onchain-spec.md`](./02-onchain-spec.md)
