# 06 — 12-Week Sprint Plan + 90-Day KPIs

> Week-by-week sprint plan for PRD-M OpenX-S Jul 1 → Sep 21. Cross-product coordination with PRD-L hybrid + PRD-K + n-payment v0.30.

## 1. 12-week sprint calendar

| Week | Dates | Theme | OS Sub-product | Hours | Cross-product |
|---|---|---|---|---|---|
| **W1** | Jul 1-7 | **OS-1 kickoff** — Soroban marketplace contracts | OS-1 (Marketplace Core) | ~10h | PRD-L W1 same time |
| **W2** | Jul 8-14 | OS-1 dev — agent-registry + paywall-router | OS-1 | ~10h | PRD-L W2 |
| **W3** | Jul 15-21 | OS-1 smoke + W3 ship gate | OS-1 | ~10h | PRD-L W3 ✅ ship gate |
| **W4** | Jul 22-28 | **OS-2 kickoff** — SEP-24 anchor adapter | OS-2 (Fiat Onramp) | ~8h | PRD-L W4 |
| **W5** | Jul 29 — Aug 4 | OS-2 dev — MoneyGram + Coinflow Stellar | OS-2 | ~8h | PRD-L W5 |
| **W6** | Aug 5-11 | OS-2 smoke + ship gate; **Mid-sprint mark** | OS-2 | ~4h | PRD-L W6 |
| **W7** | Aug 12-18 | **OS-3 kickoff** — Privacy Pool + RISC Zero | OS-3 (ZK Privacy Stack) | ~10h | PRD-L W7 |
| **W8** | Aug 19-25 | OS-3 dev — Credential bundle + verifier | OS-3 | ~10h | PRD-L W8 |
| **W9** | Aug 26 — Sep 1 | OS-3 smoke + **Stellar Hacks ZK submission** ✅ | OS-3 | ~10h | PRD-L W9 |
| **W10** | Sep 2-8 | OS-4 — Confidential Listings (if standard ready) | OS-4 | ~15h | PRD-L W10 |
| **W11** | Sep 9-15 | OS-5 — EU Hospital + Ripple Payments rail | OS-5 (EU Hospital) | ~20h | PRD-L W11 |
| **W12** | Sep 16-21 | OS-6 — Coexistence + mainnet + Substack #21 + SCF Q3 | OS-6 (Coexistence) | ~15h | PRD-L W12 |

**Total: ~130h over 12 weeks.** Cross-product effort shared with PRD-L sprint (Mon Jun 29 morning session).

## 2. Week-by-week task breakdown

### W1 (Jul 1-7) — OS-1 kickoff

| Task | Hours | Deliverable |
|---|---|---|
| Set up Stellar testnet RPC + Soroban CLI | 2h | Local dev env ready |
| Install kaankacar/stellar-build (46-skill kit) | 1h | All Stellar SCF lifecycle skills available |
| Install OpenZeppelin Stellar libraries | 1h | Audited primitives available |
| Scaffold `packages/soroban-contracts/agent-registry/` (Rust + Soroban SDK) | 3h | First contract compiles |
| Draft PRD-M.OS-1 at `docs/prd/PRD-M.OS-1-stellar-marketplace-core.md` | 2h | PRD ready for review |
| **Day-1 announcement** — register Stellar Hacks ZK + DM @StellarOrg DevRel | 1h | Hackathon registered; SDF connection made |
| **Total** | **10h** | – |

### W2 (Jul 8-14) — OS-1 development

| Task | Hours | Deliverable |
|---|---|---|
| Develop `agent-registry` contract: register + update + list_credentials + search | 4h | Contract methods working on testnet |
| Develop `paywall-router` contract: hire_agent + record_call_completion + dispute_call | 3h | Contract methods working on testnet |
| Develop `paid-call-ledger` contract: agent_payout + buyer_refund | 2h | Contract methods working on testnet |
| `packages/api/src/services/stellarMarketplace.ts` (TS wrapper) | 1h | TS service callable from API | 
| **Total** | **10h** | – |

### W3 (Jul 15-21) — OS-1 smoke + ship gate

| Task | Hours | Deliverable |
|---|---|---|
| `packages/frontend/src/components/StellarWalletConnect.tsx` (Wallets Kit + Freighter) | 3h | Stellar wallet auth working |
| `packages/frontend/src/components/AgentBrowser.tsx` (port from existing OpenX) | 3h | Frontend renders agents from Soroban events |
| `scripts/smoke-os-1-stellar-marketplace.ts` (E2E test) | 2h | Smoke passes |
| **W3 ship gate**: G1 OS-1 OS-1 acceptance criteria met | 2h | All 8 acceptance criteria green |
| **Total** | **10h** | – |

### W4 (Jul 22-28) — OS-2 kickoff

| Task | Hours | Deliverable |
|---|---|---|
| Set up Stellar Anchor Platform locally | 1h | Anchor Platform running |
| `packages/api/src/services/sep24Anchor.ts` (SEP-24 deposit + withdraw flow) | 3h | Service callable |
| `packages/api/src/services/coinflow-stellar.adapter.ts` (Coinflow Stellar) | 2h | Adapter callable |
| Draft PRD-M.OS-2 | 2h | PRD ready for review |
| **Total** | **8h** | – |

### W5 (Jul 29 — Aug 4) — OS-2 development

| Task | Hours | Deliverable |
|---|---|---|
| `packages/api/src/services/moneygram-mgusd.adapter.ts` (MoneyGram MGUSD) | 4h | Adapter callable |
| `packages/api/src/services/fiatBridgeRouter.ts` (multi-provider routing) | 2h | Routing logic working |
| `packages/frontend/src/components/FiatTopupModal.tsx` (UI flow) | 2h | UI working |
| **Total** | **8h** | – |

### W6 (Aug 5-11) — OS-2 smoke + ship gate

| Task | Hours | Deliverable |
|---|---|---|
| End-to-end smoke test: buyer in Berlin → SEPA → 50 USDC on Stellar testnet → hire agent | 3h | E2E green |
| **W6 ship gate**: G2 OS-2 acceptance criteria met | 1h | All 7 acceptance criteria green |
| **Total** | **4h** | – |

### W7 (Aug 12-18) — OS-3 kickoff (Privacy Pool + RISC Zero)

| Task | Hours | Deliverable |
|---|---|---|
| Fork Nethermind stellar-private-payments PoC + customize for OpenX-S | 3h | Privacy Pool deployable on Stellar testnet |
| Deploy NethermindEth/stellar-risc0-verifier contract | 1h | Groth16 verifier deployed |
| Scaffold `packages/zk-circuits/memory-attestation/` (Rust RISC Zero) | 2h | Rust circuit compiles |
| Draft PRD-M.OS-3 | 2h | PRD ready for review |
| **Cross-product reuse**: lift 60% of code from PRD-L hybrid sprint (W1-W3) | 2h | Code reused; sprint accelerated |
| **Total** | **10h** | – |

### W8 (Aug 19-25) — OS-3 development

| Task | Hours | Deliverable |
|---|---|---|
| Implement memory-attestation circuit (Rust RISC Zero zkVM) | 4h | Circuit produces valid Groth16 proof |
| Scaffold `packages/zk-circuits/credential-attestation/circuit.circom` (Circom) | 3h | Circuit produces valid Groth16 proof |
| `packages/api/src/services/zk/*.ts` (TS services) | 2h | TS services callable |
| `packages/frontend/src/components/PrivacyModeToggle.tsx` (UI) | 1h | UI working |
| **Total** | **10h** | – |

### W9 (Aug 26 — Sep 1) — OS-3 smoke + Stellar Hacks ZK submission

| Task | Hours | Deliverable |
|---|---|---|
| E2E smoke: 1 agent registers credentials → buyer hires via Privacy Pool → memory attestation emitted | 4h | E2E green |
| **Stellar Hacks ZK hackathon submission** ✅ | 4h | Submission filed (GitHub + live demo + 3-min video + Substack post) |
| **W9 ship gate**: G3 OS-3 acceptance criteria met | 2h | All 10 acceptance criteria green |
| **Total** | **10h** | – |

### W10 (Sep 2-8) — OS-4 Confidential Listings

| Task | Hours | Deliverable |
|---|---|---|
| Verify Confidential Token Association standard status | 1h | Decision: ship or defer |
| If standard ready: scaffold confidential-listing contract | 5h | Contract on testnet |
| If standard ready: TS services + frontend | 5h | UI + service working |
| If standard NOT ready: **DEFER to v1.1 Q4 2026**; reduce OS-4 to 5h documentation | – | OS-4 deferred |
| Draft PRD-M.OS-4 | 4h | PRD complete |
| **Total** | **15h** (10h if standard not ready) | – |

### W11 (Sep 9-15) — OS-5 EU Hospital Vertical

| Task | Hours | Deliverable |
|---|---|---|
| `packages/api/src/services/health/euHospitalOnboard.ts` (clinic onboarding) | 4h | Service working |
| `packages/api/src/services/health/ripplePaymentsEU.ts` (cross-product XRPL Jun 29 morning) | 4h | Adapter callable |
| `packages/api/src/services/health/phiAttestation.ts` + `gdprAuditExport.ts` | 4h | Services working |
| `packages/frontend/src/components/EUClinicDashboard.tsx` (UI) | 2h | UI working |
| EU clinic LOI template + 2-3 named clinic outreach | 4h | LOIs in discovery |
| Draft PRD-M.OS-5 | 2h | PRD complete |
| **Total** | **20h** | – |

### W12 (Sep 16-21) — OS-6 Coexistence + Mainnet + Substack #21 + SCF Q3

| Task | Hours | Deliverable |
|---|---|---|
| `docs/migration/openx-to-openx-s.md` migration guide | 2h | Guide complete |
| `packages/api/src/services/crossProductBridge.ts` (optional) | 2h | Bridge service tested |
| Stellar mainnet deployment of OS-1, OS-2, OS-3, OS-5 contracts | 4h | Mainnet contracts live |
| **Substack #21 publish** "OpenX-S launches on Stellar" | 3h | Published |
| Vietnamese tutorial #7 publish | 2h | Published |
| **SCF Q3 grant submission** with OpenX-S as project | 1h | Submitted |
| Day-90 retro at `docs/retros/2026-09-21-os-1-os-6-retro.md` | 1h | Retro documented |
| **Total** | **15h** | – |

## 3. Ship gates (G1-G6)

| Gate | Date | Criteria | Decision rule |
|---|---|---|---|
| **G1** | Fri Jul 18 (Day-21) | OS-1 acceptance: all 4 Soroban contracts deployed on testnet + smoke E2E green + Stellar Wallets Kit auth working | Block W4 if <80% met |
| **G2** | Fri Aug 8 (Day-42) | OS-2 acceptance: SEP-24 deposit ≤15s + MoneyGram + Coinflow + multi-provider routing + UI working | Block W7 if <80% met |
| **G3** | Mon Sep 1 (Day-63) | OS-3 acceptance: Privacy Pool live + RISC Zero proof generation + Credential proof + Stellar Hacks ZK submitted | Block W10 if <80% met |
| **G4** | Mon Sep 8 (Day-70) | OS-4 acceptance OR Confidential Token deferred to v1.1 | Decide and document |
| **G5** | Mon Sep 15 (Day-77) | OS-5 acceptance: EU Hospital LOI template + 1-3 LOIs in discovery + GDPR audit export | Block W12 if <80% met |
| **G6** | Sun Sep 21 (Day-90) | OS-6 acceptance: mainnet deployed + Substack #21 published + SCF Q3 grant submitted | Final ship gate |

## 4. Day-30 / 60 / 90 KPIs

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 21) |
|---|---|---|---|
| Sub-products shipped | OS-1 | OS-1 + OS-2 + OS-3 | OS-1 + OS-2 + OS-3 + (OS-4) + OS-5 + OS-6 |
| Stellar testnet round-trips | 10 | 100 | 1 000 |
| Stellar mainnet round-trips | 0 | 5 | 50 |
| Stellar Hacks: ZK hackathon | Registered | Submitted (W9) | **Prize won OR runner-up** target |
| SCF Q3 grant | Pre-submission DM | Applied | **Awarded $25-50K** target |
| EU clinic LOIs | 0 | 1 | **2-3** target |
| Stellar Anchor partnerships | 1 open | 3 | 5 |
| OpenX-S MAU | – | 50 | 500 |
| Substack #21 launch | Drafted | Review | **Published** (5K+ views Day-7 target) |
| Vietnamese tutorial #7 launch | – | Drafted | **Published** |
| Q3 weighted pipeline | $15K | $40K | **$60-120K** cash floor |

## 5. Cross-product coordination calendar

The 12-week sprint runs in parallel with:

| Cross-product activity | Window | Coordination |
|---|---|---|
| PRD-L hybrid sprint (Mon Jun 29 morning session) | Jul 1 → Sep 21 (12 weeks) | OS-3 reuses 60% of PRD-L P1+P2+P3 work; shared verifier registry |
| n-payment v0.30 sprint (Mon Jun 29 morning deep-dive) | Jul 1 → Sep 21 (12 weeks) | OS-2 (Anchor onramp) cross-product with `@n-payment/onramp-coinflow` (n-payment v0.30 W6) |
| PRD-K Buyer-Side Concierge (Mon Jun 29 morning) | Jul 13 → Jul 24 (10 days) | OS-2 (Anchor onramp) is the Stellar equivalent of PRD-K K1 (Privy+Coinflow on Arbitrum) |
| XRPL daily briefings | Continuous Mon-Wed-Fri + Sun | OS-5 (EU Hospital) cross-product with Ripple MiCA EU rail (Jun 23 unlock) |
| GOAT daily briefings | Continuous Mon-Wed-Fri + Sun | OS-1 + OS-3 reference GOAT BitVM2 + Sub-cohort C (NEW Bitcoin-secured AI agent payment class) |
| hypermove.dev Sprint 1 launch | Wed Jul 1 | OpenX-S launches alongside; Substack #17 + Substack #21 cross-link |
| Stellar Hacks ZK hackathon submission | W9 (Aug 26 - Sep 1) | Single shared submission filed under OpenX-S brand |
| Confidential Token Association involvement | Continuous | Pham joins as community contributor; visibility into standard timing |
| Substack #21 launch | Sep 20 | Cross-references all Mon Jun 29 sessions + Wed Jul 1 launch + Wed Sep 17 ship |
| Vietnamese tutorial #7 launch | W12 | Stellar-focused; complements existing Vietnamese DevRel pipeline |

## 6. Risk mitigation per week

- **W1 risk**: Stellar SDK breaking change. Mitigation: pin Soroban SDK v25 specific version.
- **W2 risk**: Soroban contract bug. Mitigation: use OpenZeppelin Stellar audited libraries; unit tests per method.
- **W3 risk**: W3 ship gate misses. Mitigation: if <80% criteria, freeze W4 + retro Sat Jul 19; re-scope.
- **W4 risk**: Stellar Anchor partnership too slow. Mitigation: Coinflow Stellar adapter is fallback; works without MoneyGram.
- **W5 risk**: Coinflow Stellar API incomplete. Mitigation: SDF Bridge (Stripe rails) is 3rd alternative.
- **W6 risk**: mid-sprint pause. Mitigation: review gate at Fri Aug 8; if behind, defer OS-4 to v1.1.
- **W7-W9 risk**: ZK proof generation cost. Mitigation: optimize circuits; UltraHonk via Noir as alternative.
- **W9 risk**: Stellar Hacks ZK hackathon deadline missed. Mitigation: submit to next Stellar event (Build Better Hackathon Q4 2026).
- **W10 risk**: Confidential Token standard not ready. Mitigation: defer OS-4 to v1.1; ship without.
- **W11 risk**: EU clinic LOI Day-90 = 0. Mitigation: LOI is in-kind metric; not ship-blocking.
- **W12 risk**: mainnet audit budget unavailable. Mitigation: defer mainnet to v1.1; testnet ship is sufficient for hackathon + SCF.

## 7. Cross-product 12-mo ARR projection (Path A: ship BOTH)

| Source | Stellar-side ARR | Arbitrum-side ARR | Total |
|---|---|---|---|
| EU clinic pilots (2-3 × $25-50K/mo) | $600K-$1.5M | – | $600K-$1.5M |
| US hospital pilots (PRD-L hybrid extension) | – | $300K-$500K | $300K-$500K |
| Premium tier paid calls (private mode) | $200-400K | $50-100K | $250-500K |
| Federator (paid-mcp.phamnim.dev rake on routed volume) | $50-100K (via OpenX-S agents) | $100-300K (via OpenX agents) | $150-400K |
| SCF Q3 grant + Stellar Hacks ZK prize | $50-100K one-time | – | $50-100K one-time |
| Confidential Token premium tier (OS-4 v1.1) | $20-50K | – | $20-50K |
| Substack ad revenue + Vietnamese tutorial sponsor | $5-15K | $5-15K | $10-30K |
| **Combined 12-mo realistic ARR** | **$1M-$2.5M** | **$500K-$900K** | **$1.5M-$3.4M** |

**Combined 12-mo ARR estimate: $1.5M-$3.4M across both products.**

## 8. Forward links

- Gstack 43/45 scoring detail: [`07-gstack-15-frame-scoring.md`](./07-gstack-15-frame-scoring.md)
- Pre-mortem 5 Tigers: [`08-pre-mortem.md`](./08-pre-mortem.md)
