# 05 — 15-hour weekend sprint plan + DoraHacks submission checklist

## Sprint window

**Start**: Fri Jul 10 evening (~18:00 ICT)
**End**: Sun Jul 12 late-night (~23:00 ICT)
**Total Pham time**: ~15h (spread across 3 days at 4-6h/day; fits within 60h/wk cap alongside Substack #14 publish + n-payment v0.21.1 delegate-bundle hotfix + K2 Stellar Raven PR + 4 approved DMs)

## Day-by-day breakdown

### Day 1 — Fri Jul 10 evening (~5h)

**Prerequisite**: Substack #14 (Flare) publishes at 05:00 UTC (~12:00 ICT) — done before sprint starts.

| Time | Task | LOC | Deliverable |
|---|---|---|---|
| 18:00-18:30 | Repo scaffold: `github.com/phamdat721701/agentic-fassets` + package.json + tsconfig + vitest + CI stub | 0 (config) | Public repo initialized MIT |
| 18:30-19:30 | `src/types.ts` (TreasuryPolicy + AgentState + events) + `treasury-policy.json` example config | 40 + 20 | Type contract locked |
| 19:30-20:30 | `src/treasuryPoller.ts` (XRPL balance poll via FDC) — wraps `n-payment/src/xrpl/client.ts` + FDC attestation | 80 | Poll working locally against XRPL testnet |
| 20:30-22:00 | `src/mintExecutor.ts` — wraps `n-payment/src/flare/direct-minting.ts` — memo-encoded FSA mint | 100 | Smoke test: 500 XRP testnet → 500 FXRP on Coston2 |
| 22:00-23:00 | `src/vaultDepositor.ts` — Firelight adapter (Sceptre/Doppler fallbacks stubbed) | 60 | 500 FXRP visible in Firelight testnet vault |

**Fri Jul 10 end state**: XRPL → Flare → Firelight leg working end-to-end on Coston2 testnet with real testnet XRP.

### Day 2 — Sat Jul 11 (~6h)

| Time | Task | LOC | Deliverable |
|---|---|---|---|
| 09:00-10:00 | `src/redeemTrigger.ts` — Path B FSA-based redemption (Path A PMW stubbed with clear TODO for Sep 1) | 120 | Redeem trigger works: 500 FXRP → 500 XRP back to XRPL testnet |
| 10:00-11:00 | `src/observability.ts` — structured JSON event emitter + HyperMove telemetry stub | 60 | Events emitting to console + optional HTTP POST |
| 11:00-12:00 | `src/agent.ts` — orchestrator wiring Steps 1-7 into single loop | 500 | Full cycle running locally in loop mode |
| 12:00-13:00 | Lunch + rest |
| 13:00-14:30 | `src/crossChainSettler.ts` — XRPL AMM v2 → Wormhole NTT → Stellar Session (all reusing n-payment production code) | 80 | Full cross-chain settlement leg working; XRP → RLUSD on Stellar testnet |
| 14:30-16:00 | `test/smoke/end-to-end.test.ts` — full cycle vitest against Coston2 + XRPL testnet + Stellar testnet | 120 | Green smoke test |
| 16:00-17:00 | `README.md` — repo README with architecture diagram + quickstart + policy config reference | 0 (docs) | Public-facing README polished |
| 17:00-18:00 | Buffer / breakage fixes |

**Sat Jul 11 end state**: Complete 7-step cycle working end-to-end on 3 testnets. Smoke test green. README publish-ready.

### Day 3 — Sun Jul 12 (~4h)

| Time | Task | Deliverable |
|---|---|---|
| 09:00-10:00 | 60-second demo video recording (real testnet transactions) via Loom + screen-record | Two versions: 60s (submission) + 15min (full evidence) |
| 10:00-11:00 | Video editing: title cards + narration + transaction-hash overlays + closing frame | Final MP4 + Loom link |
| 11:00-12:00 | 3-page DoraHacks BUIDL write-up: (1) Problem + solution + IAP-track fit; (2) Architecture + 7-step loop; (3) Demo transaction hashes + repo link + license | Markdown + PDF versions |
| 12:00-13:00 | Lunch + rest |
| 13:00-13:30 | DoraHacks submission: create BUIDL page + attach video + link repo + tag "AgenticFAssets" + IAP track | Submission ID acquired |
| 13:30-14:30 | Cross-reference in Substack #14 comments + tweet-thread about submission tagging @FlareNetworks + @HugoPhilion + @FlareDevHub (approval-required per `communications.md`) | Draft tweet + DM ready |
| 14:30-15:30 | Optional: FAssets Incentive Program grant application draft (T-22 to Jul 31 deadline; separate application) | Grant draft |
| 15:30-16:00 | Buffer / final polish |

**Sun Jul 12 end state**: BUIDL submitted to DoraHacks. Demo video published. Substack #14 cross-referenced. FAssets Incentive Program application drafted.

## DoraHacks submission checklist

**Public submission name**: **"HyperMove: Cross-Chain Agent Treasury"** (positions the reference demo as a HyperMove + OpenX capability, not a new standalone product).

**Repo**: `github.com/phamdat721721/hypermove-fassets-demo` (repo name reflects reference-demo positioning; internal codename `agentic-fassets` retained only in this workspace folder).

**Required for BUIDL submission**:
- [ ] Repo URL: `github.com/phamdat721721/hypermove-fassets-demo`
- [ ] License: MIT (visible in repo root)
- [ ] README leads with 3 product links: **hypermove.dev** + **openx.so** + **npmjs.com/@n-payment** (positioning: this is a reference demo for those existing products, not a new standalone thing)
- [ ] README with: problem statement + solution + architecture diagram + quickstart
- [ ] Demo video: 60s minimum (Loom + YouTube unlisted)
- [ ] Testnet transaction hashes cited in BUIDL: XRPL Payment + Coston2 mint + Coston2 vault deposit + Coston2 redeem + Stellar settlement
- [ ] Track tag: "Interoperable Asset Products" (or closest match per DoraHacks tracks list)
- [ ] Team info: **"HyperMove + OpenX (Pham Nim)"** with prior work links to hypermove.dev + openx.so + n-payment SDK npm
- [ ] Slide deck (optional): 5-slide deck showing HyperMove + OpenX products + how they compose + 4-layer IAP stack + agent cycle + composability

**BUIDL write-up opening paragraph template**:

> "HyperMove is the iOS-for-AI-agents platform (agent-callable dApp registry + WebMCP + observability). OpenX is the App Store for AI agents (marketplace + hire flow + certification). n-payment SDK is the payment rail across 27 chains, 14 protocols, and 5 stablecoin standards. Together they enable a killer capability: autonomous cross-chain FAssets treasury. This submission is the reference implementation demonstrating that capability using all 4 layers of Flare's Interoperable Asset Products stack — an agent registered on HyperMove `/registry/acp`, listed on OpenX-S marketplace, powered by n-payment production Flare + XRPL + Stellar rails, running a 7-step autonomous cycle across 3 chains in ~15 minutes with zero human intervention."

**Bonus signals**:
- [ ] Vietnamese-language mirror of README (bd-team Vietnamese DevRel channels signal — sqrDAO + APAC DAO + Superteam VN + Risein)
- [ ] Substack #14 cross-reference URL in BUIDL description
- [ ] FAssets Incentive Program application submitted separately

## Fallback plan (T4 mitigation)

If Sat Jul 11 falls behind schedule (e.g., cross-chain settlement leg breaks), **cut the Stellar settlement leg**:

- Remove `src/crossChainSettler.ts` from critical path
- Demo just Steps 1-7 within XRPL + Flare + Firelight (still hits 4-layer IAP requirement)
- Substack #14 cross-reference frames Stellar leg as "post-submission composability extension"
- Save ~1.5h of Day 2 sprint budget

**Verdict**: submission still ships 4-layer IAP hackathon-scope even under fallback.

## Substack #14 cross-reference

Substack #14 (Flare) publishes Fri Jul 10 ~05:00 UTC with 5-pillar hero:
1. Flare-Google-DigiCert 3-way trust
2. XRPL AI Hub 1M agentic-payment named cohort
3. Governance-cadence-comparison 3-chain day
4. XRPL infrastructure-momentum credibility
5. Flare vs Chainlink CC differentiation

**Add mid-post inline mention**: *"The HyperMove + OpenX product family ships a reference implementation for the 4-layer IAP stack described above — a HyperMove-registered, OpenX-S-listed agent running an autonomous cross-chain FAssets treasury across XRPL + Flare + Stellar in ~15 minutes. Submission live Sun Jul 12 at github.com/phamdat721721/hypermove-fassets-demo. 60-second Loom demo at [Loom URL]."*

Substack drives hackathon submission visibility as a capability of existing products; hackathon submission drives Substack #14 credibility. Mutual reinforcement. **No new product launch narrative** — this is a HyperMove + OpenX capability demonstration.

## FAssets Incentive Program grant candidacy

**Separate application** (not hackathon-dependent):

- **Deadline**: Jul 31 2026 (T-22 days)
- **Pool**: 2.2B FLR (~$14M USD at current $0.006 FLR)
- **Application**: describe AgenticFAssets as production-ready reference implementation of agent-native FAssets minting; cite 155M+ FXRP baseline + $200M XRP TVL context; commit to open-sourcing all code MIT
- **Weighted EV**: $25-100K weighted × 35% probability = **~$9-35K weighted** contribution to Q3 pipeline

## Q3-Q4 pipeline impact (final)

| Source | Cash | Prob | Weighted |
|---|---|---|---|
| Hackathon prize (IAP track, if similar to prior DeFAI $21K IRL / $10K virtual) | $5-25K | 40% | $2-10K |
| FAssets Incentive Program grant | $25-100K | 35% | $9-35K |
| Flare Foundation warm-relationship uplift → Q4 partnership | in-kind | 60% | in-kind |
| Substack #14 conversion multiplier | +$3-5K | 100% | +$3-5K |
| Combined | | | **+$14-50K weighted Q3-Q4 EV** |

**Combined workspace unified pipeline**: ~$1.30M floor / ~$2.82M with-pilots + **$14-50K net-new AgenticFAssets-specific uplift**.

## Post-submission next steps (Days 4-14)

- **Mon Jul 13** — Substack #14 amplifies AgenticFAssets submission; retweet from @FlareNetworks if possible (approval-required for DM ask)
- **Tue Jul 14** — Songbird canary Jul 13-14 activation (if approved) → potentially update AgenticFAssets to use real PMW Path A during hackathon judging window
- **Fri Jul 25** — FAssets Incentive Program application submitted (T-6 to Jul 31 deadline)
- **Sun Jul 20** — Substack #17 (XRPL Sun Jul 20 publish window) cross-references AgenticFAssets as reference for XRPL x Flare interop
- **Mon Sep 1** — PMW mainnet activation (if Songbird canary success) → AgenticFAssets v0.2.0 ships PMW Path A production
- **Wed Oct 21** — DoraHacks judging + winner announcement (approximate; based on prior hackathon Mar 2025 timeline showing ~14-day submission → announce delta)

## Final ship-gate criteria (Sun Jul 12 21:00 ICT)

Master ship-gate = **5-of-7 criteria pass**:
1. Repo public on GitHub with MIT license visible
2. 7-step cycle smoke test passing on Coston2 + XRPL testnet + Stellar testnet
3. 60-second demo video published (Loom + YouTube)
4. 3-page BUIDL write-up submitted to DoraHacks
5. Testnet transaction hashes documented + verifiable
6. README architecture diagram + quickstart complete
7. Substack #14 cross-reference published (or DM sent asking for retroactive addition)

## Cross-references

- Architecture design in [`./02-agent-architecture.md`](./02-agent-architecture.md)
- Code stubs + demo storyboard in [`./03-code-stub-and-demo-script.md`](./03-code-stub-and-demo-script.md)
- Gstack + pre-mortem in [`./04-gstack-15-frame.md`](./04-gstack-15-frame.md)
- Today's Flare daily briefing + build-with-products (Substack #14 cross-reference): [`../daily/2026-07-09-flare-briefing.md`](../daily/2026-07-09-flare-briefing.md)

## Locked sentence

*AgenticFAssets ships in a 15-hour weekend sprint Fri Jul 10 - Sun Jul 12 using n-payment SDK's 84K LOC production Flare code head-start + ~500 LOC net-new orchestration code. The submission composes ALL 4 IAP layers (FAssets 155M+ minted + FSA D'CENT 720K users + PMW Sep 1 mainnet dual-path + XRPFi dApp ecosystem) into a single autonomous agent loop that touches 3 chains (XRPL + Flare + Stellar) in ~15 minutes with zero human intervention. Gstack 43/45 workspace 2nd-tier ship-ready. Pre-mortem 3.10/15 well below ship-it threshold. Q3-Q4 pipeline delta +$14-50K weighted EV via hackathon prize + FAssets Incentive Program grant candidacy + Substack #14 conversion multiplier + Flare Foundation warm-relationship uplift. Sister to Substack #14 publishing Fri Jul 10 mid-hackathon-window. MIT open-source at github.com/phamdat721701/agentic-fassets.*
