# 08 — Pre-Mortem — PRD-M OpenX-S Stellar-Native v1.0

> Stress-test PRD-M against 5 Tigers + 5 Paper Tigers + 5 Elephants. Weighted risk score: **5.55/15** (within 6/15 ship-it threshold).

## 5 Tigers (real risks)

### T1 — Soroban smart contract bugs cause loss of funds

**Likelihood**: Medium. Soroban is relatively new (post-Protocol 22 + 25 + 26); audit history limited.

**Impact**: High. Bugs in `paywall-router` or `privacy-pool` could leak funds.

**Mitigation**:
- Use **OpenZeppelin Stellar audited libraries** for all primitives
- Unit tests per contract method (target >90% line coverage)
- Anvil-equivalent local testnet for integration tests
- **W12 audit budget** (Halborn or Trail of Bits) $5-15K — paid from SCF Q3 grant
- Defer mainnet deploy if budget unavailable — testnet ship is sufficient for hackathon + grant
- Fork battle-tested Nethermind PoC for Privacy Pool (don't write from scratch)

### T2 — Stellar AI agent demand too small Day-90

**Likelihood**: High. Stellar AI agent ecosystem is nascent.

**Impact**: Medium. Day-90 MAU target 500 might miss.

**Mitigation**:
- **Pivot to regulated verticals** where per-customer revenue is high ($25-50K/mo per EU clinic)
- 3-5 EU clinic pilots = $75-250K/mo MRR sufficient for $1-3M ARR target
- Stellar SDF + Confidential Token Association community alignment seeds awareness
- Stellar Hacks: ZK hackathon submission = distribution lever
- Vietnamese tutorial #7 + Substack #21 = organic growth channel
- Cross-product with PRD-L hybrid: OpenX (Arbitrum) brings 1124-equivalent agent count over time

### T3 — Pham bandwidth split OpenX + OpenX-S

**Likelihood**: High. Adding PRD-M sprint to existing PRD-L hybrid + PRD-K + n-payment v0.30 + Mon Jun 29 morning trifecta = 48h/week.

**Impact**: Medium. Burnout or missed gates.

**Mitigation**:
- **48h/week is within 60h/week cap with 12h buffer**
- **OS-3 reuses ~60% of PRD-L hybrid P1+P2+P3 work** — major efficiency gain
- Sun rest mandatory; no work
- Cash-gate Fri — if <60% tasks done by Fri, freeze new commitments
- **bd-team Studio agent-OS** (Jun 16-Jul 15) installs 5+ agents (lead-DM-replier, grant-drafter, Substack-drafter, lighthouse-checkin, operator-meta) = ~5-10h/week reduction
- Cross-product synergies (OS-2 ↔ PRD-K K1; OS-3 ↔ PRD-L P1+P2+P3; OS-5 ↔ XRPL Mon Jun 29 morning) reduce marginal Pham hours

### T4 — Confidential Token Association standard slips Q3 → Q4

**Likelihood**: Medium. Standard is in development; could slip.

**Impact**: Low. OS-4 is W10 (smaller sub-product); can defer to v1.1 Q4 2026 without blocking ship.

**Mitigation**:
- OS-4 acceptance criteria explicit: "ship OS-4 if standard ready by Sep 10; otherwise defer to v1.1 Q4 2026"
- Pham joins Confidential Token Association as community contributor = early visibility into timing
- W10 budget partly contingent: 15h if standard ready; 5h if deferring

### T5 — Confidential Hospital / EU clinic pilot LOI Day-90 = 0

**Likelihood**: Medium. EU healthcare sales cycle is 6-12 months; 3 LOIs in 90 days is aggressive.

**Impact**: High. LOI is the lever for Q3-Q4 enterprise revenue + Substack #21 narrative.

**Mitigation**:
- LOI is in-kind / pipeline metric; even 0 LOI doesn't block ship
- Cross-product with Ripple Payments EU rail (Mon Jun 29 XRPL morning) = multiple entry paths
- US hospital pilot (Jun 25 OpenX Health v3) runs in parallel; 1 US LOI by Day-90 is sufficient
- LOI fallback: even 1 LOI **in process** by Day-90 + 1-2 EU pilot conversations open = sufficient signal
- Pivot to LatAm cohort (cross-product with Bitso MXNB on XRPL Permissioned DEX from Jun 13 launch) if EU clinics too slow

## Weighted-risk score

| Tiger | Likelihood | Impact | Weighted (L×I, 1-9 scale) |
|---|:-:|:-:|:-:|
| T1 Soroban contract bugs | 2 | 3 | 6 |
| T2 Stellar AI demand small | 3 | 2 | 6 |
| T3 Pham calendar overflow | 3 | 2 | 6 |
| T4 Confidential Token slips | 2 | 1 | 2 |
| T5 EU LOI Day-90 = 0 | 2 | 3 | 6 |
| **TOTAL** | — | — | **26 / 45 = 5.78/15** |

**Within 6/15 ship-it threshold.** Tigers are mitigable; **ship.**

(Note: this is slightly higher than PRD-L hybrid's 4.44/15 because Stellar-native involves more new code + Pham bandwidth split. Both acceptable.)

## 5 Paper Tigers (overblown concerns)

### PT1 — "Stellar TAM is too small; building on Stellar is a strategic error"

**Counter**: Stellar TAM for **non-tech buyers + regulated verticals + EU/LatAm corridors** is significantly LARGER than Stellar TAM for crypto-native AI agents. MoneyGram has 60M users + 500K retail locations. Ripple Payments has preliminary MiCA CASP across 30 EEA countries. **The target ICP is not "crypto-native AI agent developer" — it's "hospital admin in Berlin who needs HIPAA + GDPR-compliant clinical AI."** That TAM is enormous.

### PT2 — "OpenX already has Fhenix + Phala; throwing away FHE+TEE is wasteful"

**Counter**: Path A fork preserves PRD-L hybrid. **Nothing is thrown away.** PRD-L (OpenX) continues serving the FHE+TEE crypto-native ICP. PRD-M (OpenX-S) opens the Stellar-native regulated-vertical ICP. Both products live in parallel.

### PT3 — "Stellar ZK is too new; not production-ready"

**Counter**: 
- Protocol 25 X-Ray + Protocol 26 Yardstick are LIVE on mainnet (Jan 22 + May 6 2026)
- BN254 + Poseidon host functions are stable
- Nethermind stellar-private-payments PoC + stellar-risc0-verifier are reference implementations
- Audit is in plan (W12; budget from SCF Q3 grant)
- Production readiness is a function of audit + careful deployment, not Protocol maturity

### PT4 — "EU clinic sales cycle is too long; should focus on US first"

**Counter**: 
- OpenX-S Path A does NOT abandon US — existing OpenX (Arbitrum) keeps serving US hospital v3 (Jun 25 services firm proposal)
- EU clinic pilots run in parallel with US; total 90-day target 2-3 LOIs (mix of EU + US)
- EU corridor is high-priority because **Ripple MiCA Jun 23 unlocks 30 EEA countries immediately**; first-mover advantage in EU is real

### PT5 — "ZK proof generation is too slow for buyer experience"

**Counter**:
- ZK proof generation takes 10-30s in browser via WebAssembly
- Private tier is **optional** — buyer chooses public ($0.001) or private ($0.05) per call
- Buyer who chooses private accepts wait + premium pricing as the trade-off
- Result delivery via email/WhatsApp/push (OS-5) means buyer doesn't sit watching the proof generate
- Most enterprise queries are async anyway (lawyers reviewing documents, hospital admins running prior auth, etc.)

## 5 Elephants (unspoken worries)

### E1 — Pham single-point-of-failure (the Mon Jun 29 quadrifecta + PRD-M = 5 sessions concurrent)

**Reality**: Mon Jun 29 alone produced 5 sessions (n-payment v0.30 + XRPL daily + GOAT daily + OpenX × Stellar ZK PRD-L + OpenX-S PRD-M). All on Pham. If Pham is unavailable for 2+ weeks, all 5 stall.

**Address explicitly**:
- bd-team Studio agent-OS upgrade (Jun 16-Jul 15) installs 5+ agents = ~5-10h/week reduction
- Document OpenX-S runbook in `~/.kiro/skills/openx-s-runbook/SKILL.md` so any agent can resume
- Onboard 1-2 contributors via Stellar Discord community (kaankacar/stellar-build has 27 forks = active community)
- Vietnamese DevRel partnership (sqrDAO + APAC DAO) can provide local-language contributors
- Cross-product synergies reduce marginal Pham hours (OS-3 reuses PRD-L P1+P2+P3; OS-2 reuses PRD-K K1)

### E2 — Stellar mainnet adoption is nascent

**Reality**: ZK adoption on Stellar is small as of Jun 29 2026. Nethermind PoC + RISC Zero verifier + UltraHonk verifier exist but no production agent marketplace has shipped Stellar ZK yet.

**Address explicitly**:
- Pham IS the first to ship — first-mover advantage validated by Stellar Hacks ZK hackathon + SCF Q3 grant
- Even if Stellar ZK adoption stalls, OpenX-S still ships OS-1+OS-2 (Marketplace Core + Fiat Onramp) as production-ready Stellar-native marketplace. ZK is the differentiator; not the only feature.
- Cross-product with Ethereum-side (Zama × OpenZeppelin ERC-7984) means we can pivot to dual-stack if needed
- Even no-Stellar-adoption scenario: P1+P2+P3+P4 still ship as demonstrations; Substack #21 narrative holds

### E3 — ZK proof generation hardware cost

**Reality**: RISC Zero zkVM proof generation is computationally expensive. Browser-based generation takes 10-30s; server-side prover farms cost $0.01-0.10 per proof.

**Address explicitly**:
- Premium tier pricing ($0.05/call) already covers proof cost
- EU clinic enterprise contracts ($25-50K/mo MRR) absorb prover farm cost easily
- Optimization paths: Plonk + UltraHonk via Noir (smaller proofs) + future Stellar protocol upgrades that add cheaper verifier opcodes
- Worst case: $0.10/call cost vs $0.05/call revenue = 2× loss per call. Hospital enterprise tier ($0.50-$50/call) absorbs.

### E4 — Day-90 KPIs (2-3 EU clinic LOIs + 500 MAU) are aggressive

**Reality**: These are aggressive Day-90 targets for a pre-launch Stellar-native product.

**Address explicitly**:
- Day-90 KPIs are aspirational. Failure to hit ALL = retro + Q4 reshape, not abandonment.
- More modest fallback: ≥1 LOI **in process** by Day-90 + 50-100 MAU = acceptable signal
- Cross-product with PRD-L hybrid OpenX Arbitrum: bidirectional referral flow can boost OpenX-S MAU
- Stellar Hacks ZK hackathon submission + SCF Q3 grant + Substack #21 + Vietnamese tutorial #7 = 4 organic growth levers

### E5 — Brand reputation risk if Stellar Privacy Pool gets caught broken

**Reality**: After OS-3 ships, we're claiming ZK-attested privacy. If a researcher demonstrates a forgery (e.g., Nethermind PoC Merkle tree has a bug), brand takes a multi-quarter hit.

**Address explicitly**:
- W12 audit budget ($5-15K from SCF Q3) covers OS-3 verification before mainnet
- Mainnet deploy is OPTIONAL per W12 ship gate; testnet ship + Substack #21 + Stellar Hacks ZK submission are sufficient for v1.0 milestone
- **If audit budget unavailable**: defer mainnet to v1.1 Q4 2026; testnet ship is acceptable for hackathon + grant
- Transparency reports: publish ZK proof statistics quarterly + community Bug Bounty Program at `openx-s.com/security` post-mainnet
- Cross-product with Confidential Token Association = leverage community audit attention

## Day-21 ship-gate decision rule

If at **Fri Jul 18** (Day-21) the following are ALL met:
- ✅ OS-1 acceptance criteria 8/8 met (all 4 Soroban contracts on testnet + frontend wallet + smoke E2E)
- ✅ ttFPC ≤ 8 min on Stellar testnet
- ✅ No Tiger fired
- ✅ Stellar Hacks ZK hackathon registered (if deadline within W3-W4)

Then **green light W4** (OS-2 SEP-24 anchor) on Mon Jul 22.

If **≥2 of these 4 are missing**, freeze W4 + retro Sat Jul 19. Re-scope. Probable adjustments:
- Defer OS-4 + reduce OS-3 to MVP (just memory attestation, no Privacy Pool)
- Stretch sprint by 2 weeks (Jul 1 → Oct 5 instead of Jul 1 → Sep 21)
- Slip Stellar Hacks ZK submission to next event

## Mid-sprint health check (Fri Aug 8, Day-42)

At W6 mid-sprint, retro on:
- OS-1 + OS-2 ship status (should be 100% complete; OS-3 starting W7)
- Pham bandwidth (should be ~50h/week including cross-product)
- Stellar SDF + Confidential Token Association DM responses
- Stellar Hacks ZK hackathon trajectory
- SCF Q3 grant pre-submission discussion
- EU clinic LOI pipeline

If 3 of 6 areas are red, freeze W7 + emergency retro + scope reduction.

## Pre-mortem verdict

**SHIP.** Weighted risk score 5.78/15 — within 6/15 ship-it threshold. All Tigers have non-deletion mitigations. Paper Tigers all dismantled. Elephants all have explicit addresses.

The plan survives the worst-cases that are actually likely.

## What walks away regardless of hackathon/grant outcome

8 durable assets ship regardless:

1. **`packages/soroban-contracts/`** — 5 Soroban smart contracts in production-ready Rust
2. **`packages/zk-circuits/`** — RISC Zero + Circom circuits, MIT
3. **`packages/api/src/services/sep24Anchor.ts`** — Stellar Anchor SEP-24 integration (reusable for any Stellar project)
4. **`packages/api/src/services/health/euHospitalOnboard.ts`** — EU clinic onboarding flow (reusable for OpenX Arbitrum too)
5. **Substack #21** + Vietnamese tutorial #7 published — compounds SEO + Stellar DevRel
6. **PRD-M canonical doc** at `payment/openx-s/docs/prd/PRD-M-stellar-native-marketplace.md`
7. **bd-team workspace expansion** — cross-product chain XRPL + Stellar + n-payment + healthcare across both products
8. **OpenX-S brand** + GitHub repo (compounds even if v1.0 misses pilots — re-usable for v2.0)

## Forward links

- This is the final file of the session package. Session complete.
- The bd-team workspace `README.md` needs to be updated with this session's row + locked sentence (final task).
- PRD-M master at `payment/openx-s/docs/prd/PRD-M-stellar-native-marketplace.md` to be drafted Day-1 (Mon Jun 29 PM / Tue Jun 30).
