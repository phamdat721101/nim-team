# 05 — PRD-L "OpenX × Stellar ZK v0.1" + 12-Week Sprint Plan

> Locked PRD for the Jul 1 → Sep 21 sprint that ships P1+P2+P3+P4 to OpenX. Bite-sized tasks, ship gates, KPIs, cross-product synergies.

## 1. PRD-L Master Plan

### Problem statement

OpenX Jun 29 2026 ships Fhenix CoFHE (FHE-based privacy on Arbitrum-Sepolia) + Phala TEE (attestation) + x402 USDC on Base (settlement). **The marketplace lacks ZK-based privacy** — the third leg of the privacy triad. Without it:
1. **Public x402 envelopes** reveal amounts + counterparties → not suitable for hospital/legal/finance verticals
2. **No verifiable credentials** — agent claims credentials but buyer cannot cryptographically verify without seeing them
3. **No off-Arbitrum settlement** — all payments settle on EVM; no path to Stellar Anchor (MoneyGram, MoneyGram MGUSD)
4. **No EU MiCA-compliant rail** — Ripple Payments MiCA license unlocks Stellar Anchor + Privacy Pool combo
5. **Hospital EU vertical is blocked** — GDPR Article 9 + HIPAA + MiCA require ZK-based PHI compliance

### Goals (4)

- **G1 — Privacy Memory**: ship ZK-attested cognitive memory primitive on Stellar (P1). Every paid call optionally emits Stellar attestation event.
- **G2 — Private Payment Channel**: ship Privacy Pool x402 adapter (P2). Buyer can choose private tier; amounts + counterparties hidden.
- **G3 — Agent Identity**: ship ZK-attested credential system (P3). Agents prove credentials without revealing.
- **G4 — Hospital EU Edition**: ship Confidential Hospital Agent EU (P4) as enterprise vertical with 3-stack privacy + MiCA + Ripple Payments rail.

### Non-goals (5)

- NG-1 — New chain integration (we use existing Stellar adapter from n-payment SDK)
- NG-2 — Replace Fhenix CoFHE (FHE-on-Arbitrum stays; ZK-on-Stellar is complementary)
- NG-3 — Confidential Token implementation (defer to v0.2 Q4 2026)
- NG-4 — Custom Stellar Anchor (use MoneyGram + Ripple Payments existing)
- NG-5 — Token / native incentives (out of scope for ZK product)

### Users

- **U1 — Existing OpenX buyers** seeking premium privacy tier (~$0.05/call vs $0.001/call default)
- **U2 — Hospital / legal / finance enterprise procurement** (EU + US regulated industries)
- **U3 — Stellar Hacks: ZK hackathon judges** (DoraHacks)
- **U4 — SCF Q3 grant reviewers** (Stellar Community Fund)
- **U5 — Pham himself** (as developer + BD operator)

### Architecture overview

```
                    OPENX × STELLAR ZK v0.1 INTEGRATION
                                  │
   ┌──────────────────────────────┼──────────────────────────────┐
   │                              │                              │
   ▼                              ▼                              ▼
P1 (Memory)             P2 (Payment Channel)             P3 (Identity)
                                  │
                                  ▼
                            P4 (Hospital EU)
                                  │
                                  ▼
                Cross-product: Substack #21 + DM
                campaign + Stellar Hacks ZK submission
```

**Sequenced ship order**: P1 → P2 → P3 → P4. Each builds on prior.

### Success metrics

- **NS metric**: "paid-call-with-Stellar-ZK-attestation-per-week" → target 10/week Day-30, 100/week Day-60, 500/week Day-90
- **Stellar Hacks ZK hackathon**: submission + win-or-runner-up
- **SCF Q3 grant**: $25-50K awarded
- **EU clinic LOIs**: 2-3 Day-90
- **Substack #21**: published Sep 20 with 5K+ views Day-7

## 2. Sub-PRD descriptions

### PRD-L.P1 — ZK-Attested Privacy Memory (W1-W3)

**Effort**: ~25h. Pham + Claude Code + RISC Zero zkVM.

**Files**:
- `packages/zk-circuits/memory-attestation/lib.rs` — RISC Zero zkVM circuit (Rust)
- `packages/api/src/services/zk/stellar-memory-attestation.ts` — TS service
- `packages/api/src/middleware/paymentMiddleware.ts` — extended to emit Stellar attestation event
- `scripts/smoke-zk-memory-attestation.ts` — E2E test
- `docs/prd/PRD-L.P1-zk-memory-attestation.md`

**Acceptance criteria**:
- [ ] RISC Zero zkVM circuit compiles + produces valid Groth16 proof
- [ ] Stellar Soroban verifier accepts proof + emits MemoryAttestation event
- [ ] Smoke test: 1 paid call on Arbitrum-Sepolia → emit Stellar attestation → buyer can verify
- [ ] Documentation: PRD-L.P1 + integration guide

### PRD-L.P2 — Private Payment Channel (W4-W6)

**Effort**: ~30h. Pham + clone Nethermind stellar-private-payments PoC.

**Files**:
- `packages/api/src/adapters/stellar-zk-x402.ts` — extends n-payment SDK Stellar adapter
- `packages/api/src/services/zk/stellar-privacy-pool.ts` — Privacy Pool deposit/transfer/withdraw
- `packages/contracts/privacy-pool/` — fork of Nethermind PoC (our customizations only)
- `scripts/smoke-zk-privacy-pool.ts` — E2E test
- `docs/prd/PRD-L.P2-stellar-privacy-pool-x402.md`

**Acceptance criteria**:
- [ ] Deposit USDC into Stellar Privacy Pool from buyer wallet
- [ ] Transfer hidden amount to agent via Groth16 proof
- [ ] Withdraw USDC from Pool to agent operating wallet
- [ ] x402 envelope includes Stellar Privacy Pool tx hash
- [ ] OpenX matching engine routes paid calls to private tier

### PRD-L.P3 — ZK-Attested Agent Identity (W7-W9)

**Effort**: ~25h. Pham + Circom + OpenZeppelin Stellar libraries.

**Files**:
- `packages/zk-circuits/agent-identity-attestation/circuit.circom` — Credential bundle Circom circuit
- `packages/api/src/services/zk/agent-identity-attestation.ts` — TS service
- `packages/api/src/services/agentIdentityRegistry.ts` — extended (per PRD-G-FAST baseline)
- `packages/frontend/src/components/AgentCredentialBadge.tsx` — buyer-side UI showing credential level
- `scripts/smoke-zk-agent-identity.ts` — E2E test
- `docs/prd/PRD-L.P3-zk-agent-identity.md`

**Acceptance criteria**:
- [ ] Agent compiles credential bundle hash + submits Groth16 proof to Stellar
- [ ] Stellar verifier emits AgentVerified event
- [ ] OpenX UI shows "Agent X verified at level T (Stellar tx hash 0x...)" badge
- [ ] Buyer can filter agents by credential level without seeing credentials
- [ ] Smoke test: 1 agent → register credentials → publish attestation → buyer verifies

### PRD-L.P4 — Confidential Hospital Agent EU Edition (W10-W12)

**Effort**: ~30h. Pham + extend Jun 25 OpenX Health v3.

**Files**:
- `packages/api/src/services/health/eu-stellar-zk.ts` — EU-specific service
- `packages/api/src/services/health/ripplePaymentsEU.ts` — Ripple Payments adapter (cross-product with XRPL Mon Jun 29 morning)
- `packages/api/src/services/zk/phi-attestation.ts` — PHI processing ZK proof
- `docs/health/EU_DEPLOYMENT_PACK.md` — EU clinic onboarding pack
- `scripts/smoke-zk-eu-hospital.ts` — E2E test with synthetic PHI
- `docs/prd/PRD-L.P4-eu-hospital-zk.md`

**Acceptance criteria**:
- [ ] Synthetic PHI processed inside Phala TEE + Fhenix CoFHE
- [ ] Groth16 proof attests "agent processed patient X with credential Y and produced anonymized output Z"
- [ ] Stellar Privacy Pool handles per-query micropayment
- [ ] MoneyGram + Ripple Payments rail integrated for fiat off-ramp
- [ ] EU clinic LOI template + Day-1 outreach script
- [ ] Smoke test against synthetic clinic environment

## 3. 12-week sprint calendar

| Week | Dates | Theme | Hours | Files |
|---|---|---|---|---|
| **W1** | Jul 1 → Jul 7 | **P1 kickoff**: RISC Zero zkVM circuit scaffold + Stellar Soroban verifier deploy on testnet | ~10h | `packages/zk-circuits/memory-attestation/` + `packages/contracts/stellar-verifier/` |
| **W2** | Jul 8 → Jul 14 | **P1 development**: TS service integration + paymentMiddleware extension | ~10h | `packages/api/src/services/zk/stellar-memory-attestation.ts` |
| **W3** | Jul 15 → Jul 21 | **P1 smoke + hackathon**: E2E test + **Stellar Hacks ZK hackathon submission** (if deadline within W3-W4) | ~12h | `scripts/smoke-zk-memory-attestation.ts` + hackathon README |
| **W4** | Jul 22 → Jul 28 | **P2 kickoff**: clone + customize Nethermind PoC; Privacy Pool deposit/withdraw adapter | ~14h | `packages/contracts/privacy-pool/` + `packages/api/src/adapters/stellar-zk-x402.ts` |
| **W5** | Jul 29 → Aug 4 | **P2 development**: ASP membership contract + ZK x402 envelope format + integration with PRD-K Buyer-Side Concierge (cross-product) | ~14h | + `packages/api/src/services/zk/stellar-privacy-pool.ts` |
| **W6** | Aug 5 → Aug 11 | **P2 smoke**: Stellar mainnet round-trip + cross-product onramp-coinflow integration | ~12h | `scripts/smoke-zk-privacy-pool.ts` |
| **W7** | Aug 12 → Aug 18 | **P3 kickoff**: credential bundle Circom circuit + Stellar verifier deploy | ~10h | `packages/zk-circuits/agent-identity-attestation/circuit.circom` |
| **W8** | Aug 19 → Aug 25 | **P3 development**: agent identity service + frontend credential badge | ~12h | `packages/api/src/services/zk/agent-identity-attestation.ts` + `packages/frontend/src/components/AgentCredentialBadge.tsx` |
| **W9** | Aug 26 → Sep 1 | **P3 smoke**: 1 agent registers credentials + buyer-side search-by-credential | ~10h | `scripts/smoke-zk-agent-identity.ts` |
| **W10** | Sep 2 → Sep 8 | **P4 kickoff**: EU-specific service + Ripple Payments EU adapter (cross-product) | ~14h | `packages/api/src/services/health/eu-stellar-zk.ts` |
| **W11** | Sep 9 → Sep 15 | **P4 development**: EU clinic LOI template + 2-3 named clinic outreach | ~12h | `docs/health/EU_DEPLOYMENT_PACK.md` |
| **W12** | Sep 16 → Sep 21 | **P4 smoke** + **Substack #21 publish** + **Day-90 retro** + **SCF Q3 grant submission** | ~10h | `scripts/smoke-zk-eu-hospital.ts` + Substack draft + SCF application |

**Total: ~140h over 12 weeks = ~11.7h/week.** Within Pham's 60h/week budget after accounting for cross-product n-payment v0.30 sprint (~17h/week per Jun 29 morning deep-dive) + GOAT daily + XRPL daily + Substack cadence.

## 4. Cross-product synergies (the Mon Jun 29 trifecta)

| Cross-product synergy | Window | Impact |
|---|---|---|
| **P1 × OpenX paymentMiddleware** | W2 | Direct integration with existing paid-call flow; minimal change |
| **P2 × PRD-K Buyer-Side Concierge** | W5 | Extends today's K1 card-to-USDC topup with K1-private (Stellar Privacy Pool) toggle |
| **P2 × n-payment v0.30 W6 onramp-coinflow** | W6 | Single buyer flow: card → USDC → optional Stellar Privacy Pool deposit |
| **P3 × paid-mcp.phamnim.dev federator** | W9 | Federator filters by ZK-attested credential level |
| **P4 × XRPL Mon Jun 29 morning session (Ripple MiCA)** | W10-W11 | EU clinic uses Ripple Payments EU rail for fiat off-ramp |
| **P4 × OpenX Health v3 (Jun 25)** | W10-W12 | EU edition extends US-only v3 proposal |
| **Substack #21 × GOAT Wed Jul 1 QUADRUPLE-trigger** | W12 | Substack post links all 4 P-products + 3 Mon Jun 29 sister sessions |

## 5. Ship gates

| Gate | Date | Criteria | Decision rule |
|---|---|---|---|
| **G1 P1 ship gate** | Fri Jul 18 | P1 E2E smoke green + RISC Zero circuit compiles + Stellar verifier deployed on testnet | Block W4 if <80% criteria met |
| **G2 Hackathon gate** | Fri Aug 1 | Stellar Hacks ZK hackathon submission filed (assuming deadline within W3-W4) | If hackathon deadline misses, defer submission to next Stellar event |
| **G3 P2 ship gate** | Fri Aug 8 | P2 E2E smoke green + Privacy Pool round-trip on Stellar testnet | Block W7 if <80% criteria met |
| **G4 P2 mainnet** | Fri Aug 22 | Privacy Pool deployed on Stellar mainnet (post-audit if budget allows; else defer mainnet to v0.2) | Mainnet optional v0.1; deferral OK |
| **G5 P3 ship gate** | Fri Aug 29 | P3 E2E smoke green + 1 agent registered credentials on Stellar | Block W10 if <80% criteria met |
| **G6 P4 ship gate** | Fri Sep 12 | P4 E2E smoke green + EU clinic LOI template ready | Block Substack #21 publish if <80% criteria met |
| **G7 Final ship + retro** | Fri Sep 19 → Sun Sep 21 | All 4 P-products shipped + Substack #21 published + SCF Q3 grant applied | Final retro with cross-product Day-90 KPI review |

## 6. KPIs (Day-30 / 60 / 90)

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 21) |
|---|---|---|---|
| Sub-products shipped | P1 only | P1 + P2 | P1 + P2 + P3 + P4 |
| Stellar testnet round-trips | 5 | 50 | 500 |
| Stellar mainnet round-trips | 0 | 1 (P2 lighthouse) | 25 |
| Stellar Hacks ZK hackathon | Submission filed | Results phase | **Prize won OR runner-up** target |
| SCF Q3 grant | Applied | Pending | **Awarded $25-50K** target |
| Agents registered with ZK credentials | 0 | 3 | 15 |
| EU clinic pilot LOIs | 0 | 1 | 2-3 |
| Stellar Anchor partnership conversations | 1 open | 3 | 5 |
| Substack #21 | Drafted | Review | **Published** (target 5K+ views Day-7) |
| Vietnamese tutorial #7 (Stellar ZK) | – | Drafted | Published |
| Q3 weighted pipeline | $10K | $30K | **$45-95K** |

## 7. Hackathon submission strategy

**Stellar Hacks: ZK on DoraHacks** is the highest-leverage Day-1 action.

### Submission target

**P1 alone** is the natural hackathon submission target (single circuit + single verifier contract + single TS service = clean demo). Optionally bundle with P2 demo if 4-week sprint window allows.

### Submission narrative

> *"OpenX × Stellar ZK Memory Attestation — the first cognitive memory primitive for AI agents on Stellar. Powered by RISC Zero zkVM + BN254 + Poseidon (Protocol 25 X-Ray) + Soroban verifier (Protocol 26 Yardstick), every paid agent call on OpenX optionally emits a Stellar Groth16 attestation event proving the agent processed encrypted memory correctly — without revealing memory contents. Composes with OpenX's existing Fhenix CoFHE + Phala TEE stack to create the only 3-stack privacy (FHE + TEE + ZK) agent marketplace on any blockchain."*

### Submission deliverables

1. **GitHub repo**: `phamdat721701/openx-stellar-zk-v0.1` (public, MIT)
2. **Live demo**: hosted at `stellar-zk.openx.so` (TBD)
3. **3-minute video**: walk through P1 architecture + live demo
4. **Substack post**: `phamnim.substack.com/openx-stellar-zk-v01` (linked to hackathon)
5. **Cross-product reference**: link to bd-team workspace for context

### Prize tier targets

| Place | Prize estimate | What we'd do |
|---|---|---|
| 1st | $15-25K USDC | Apply to SCF Q3 grant on top of prize; Substack post becomes "Hackathon winner" angle |
| 2nd | $8-12K USDC | Substack post becomes "Runner-up" angle |
| 3rd | $4-6K USDC | Substack post becomes "Top-3 finalist" angle |
| Top-10 | Recognition | Substack post becomes "Top-10 / featured" angle |
| No place | $0 | Submission still publishes the codebase + Substack post = distribution asset regardless |

## 8. Pre-Day-1 checklist

Before W1 Mon Jul 1:

- [ ] Register for Stellar Hacks: ZK on DoraHacks (Day-1 Mon Jun 29 PM)
- [ ] Install Stellar Dev Skill (`npx skills add https://github.com/stellar/stellar-dev-skill`)
- [ ] Install kaankacar/stellar-build (one-command curl install)
- [ ] Clone NethermindEth/stellar-private-payments PoC + run locally
- [ ] Clone NethermindEth/stellar-risc0-verifier + run locally
- [ ] Read [Privacy on Stellar](https://developers.stellar.org/docs/build/apps/privacy) + [ZK Proofs on Stellar](https://developers.stellar.org/docs/build/apps/zk) (30 min)
- [ ] Join Stellar Developer Discord + post in #protocol-next (intro DM)
- [ ] Draft PRD-L scaffold at `payment/openx/docs/prd/PRD-L-stellar-zk-integration.md` (60 min)
- [ ] DM @StellarOrg DevRel + @NethermindEth ZK team + Confidential Token Association (15 min each)
- [ ] Update bd-team workspace README with session row + locked sentence
- [ ] Set 12-week calendar blocks for W1-W12

## 9. Pre-mortem on the plan (5 risks)

See [`07-pre-mortem.md`](./07-pre-mortem.md) for full 5 Tigers + 5 Paper Tigers + 5 Elephants. Quick summary:

| Risk | Likelihood | Impact | Mitigation |
|---|:-:|:-:|---|
| Stellar Hacks ZK prize <$5K | Low | Low | Submission is distribution play, not revenue |
| Nethermind PoC has bugs | Med | Med | Use as reference; build our own audited Circom |
| Pham calendar overflow Q3 | High | Med | 12h/week fits within 60h/week cap |
| EU clinic LOI Day-90 = 0 | Med | High | LOI is in-kind metric; not blocking ship |
| Confidential Token standard refactor | Med | Low | Standard developed openly; cost low |

**Aggregate risk score: 4.0/15 — well below 6/15 ship-it threshold.**

## 10. 12-mo ARR target

If all 4 sub-products ship + EU clinic pilots close + SCF grant awarded:

- **EU clinic pilots** (2-3 × $25-50K/mo) = $600K-$1.8M ARR
- **Stellar Anchor partnership** (MoneyGram MGUSD off-ramp) = potential $0-100K ARR (in-kind initially)
- **Premium tier paid calls** (50× pricing premium on private tier) = ~$10-30K MRR by Day-180 → $120-360K ARR
- **Substack + Vietnamese tutorials** = $5-10K/yr ad revenue
- **SCF Q3 grant** = $25-50K one-time

**Combined 12-mo realistic**: $750K-$2.2M ARR. **Combined Q3 2026 (Day-90) pipeline**: $45-95K cash floor.

## 11. Forward links

- The detailed Gstack 15-frame scoring: [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)
- The full pre-mortem with 5 Tigers + 5 Paper Tigers + 5 Elephants: [`07-pre-mortem.md`](./07-pre-mortem.md)
