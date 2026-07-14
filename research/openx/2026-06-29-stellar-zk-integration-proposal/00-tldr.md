# 00 — TL;DR — OpenX × Stellar ZK Integration

> One-screen executive summary. Read this first; deep dive into the numbered files only on the topics that change your decision.

## The idea, in one paragraph

Stellar shipped Protocol 25 "X-Ray" Jan 22 2026 (BN254 + Poseidon native host functions) + Protocol 26 "Yardstick" May 6 2026 (9 additional BN254 functions making NoirLang verification significantly cheaper). The cryptographic foundation for ZK applications is now mainnet-ready. Nethermind's stellar-private-payments PoC (Circom + Groth16 + Soroban; not audited) demonstrates Privacy Pools on Stellar. The Confidential Token Association (Stellar Foundation + Nethermind + OpenZeppelin + Zama) is developing an open standard mapping to ERC-7984. RISC Zero + UltraHonk verifiers are live on testnet. Stellar Hacks: ZK hackathon (DoraHacks) is open — comparable hackathons paid $25K USDC first place. **OpenX today ships Fhenix CoFHE (FHE-based privacy on Arbitrum-Sepolia) + Phala TEE (attestation) + x402 USDC (settlement) = the only agent marketplace combining FHE + TEE in production. Adding Stellar ZK as a third privacy paradigm — ZK-based, complementary to FHE which is encryption-during-compute, complementary to TEE which is hardware-enforced — gives OpenX 3-STACK PRIVACY (FHE + TEE + ZK) that no competitor can match without 12-18 months of integration work.**

## Stellar ZK state Jun 2026 — the 6 unlocks

| # | Unlock | Status | Why it matters |
|---|---|---|---|
| **1** | **Protocol 25 X-Ray mainnet** (CAP-0074 BN254 + CAP-0075 Poseidon/Poseidon2 host functions) | LIVE Jan 22 2026 | Native ZK primitives on Stellar Soroban; feature parity with Ethereum EIP-196/197 BN254 precompiles |
| **2** | **Protocol 26 Yardstick mainnet** (CAP-0080: 9 additional BN254 host functions for multi-scalar multiplication + scalar-field arithmetic + curve-membership checks) | LIVE May 6 2026 | **NoirLang verification significantly cheaper**; cleaner ZK math budget |
| **3** | **Nethermind stellar-private-payments PoC** (Privacy Pools on Stellar via Circom + Groth16) | LIVE on testnet, NOT audited | First end-to-end ZK Privacy Pool on Stellar; reference implementation for OpenX integration |
| **4** | **Confidential Token Association** (SDF + Nethermind + OpenZeppelin + Zama) | IN PROGRESS Jun 2026 | Open standard for encrypted balances + transfer amounts; maps to ERC-7984 Zama side |
| **5** | **RISC Zero Groth16 Verifier + UltraHonk (Noir) Verifier** (`NethermindEth/stellar-risc0-verifier` + `indextree/ultrahonk_soroban_contract`) | LIVE on testnet | Write ZK circuits in Rust (RISC Zero) or Noir (Aztec) → deploy verifier as Soroban contract |
| **6** | **Stellar Hacks: ZK hackathon** (DoraHacks Jun-Jul 2026) | OPEN | Likely $25K USDC first place (per Build Better Hackathon comp). 4-week sprint window. |

## OpenX state Jun 29 — perfect anchoring for ZK integration

| Existing primitive | What it does | Why Stellar ZK plugs in |
|---|---|---|
| **Fhenix CoFHE on Arbitrum-Sepolia** | FHE-encrypted knowledge bases (`BrainKeyVaultV2` + `KnowledgeBaseRegistryV2` + cofheClient) | FHE = encryption-during-compute. Stellar ZK = proof-of-correct-compute without revealing inputs. **Complementary**: FHE keeps data encrypted while computing; ZK proves computation happened correctly without revealing it. |
| **Phala TEE attestation** (default inference) | Per-query TEE attestation hash recorded on-chain | TEE = hardware-enforced confidentiality during execution. ZK = mathematical proof. **Composes**: ZK can attest that the input to TEE met some property (e.g., HIPAA-eligible) without revealing the input. |
| **x402 USDC on Base** | Per-query micropayment ($0.05-$0.50 typical) | x402 today is public-amount + public-counterparty. **Stellar ZK Privacy Pool extends x402 with hidden amounts + hidden counterparties for high-value/sensitive use cases.** |
| **Privy Email + Coinflow card-to-USDC** (PRD-K shipped today, Jun 29) | Non-tech buyer entry: $5-100 topup via Apple Pay/Google Pay/card/SEPA → USDC on Arbitrum-Sepolia in ≤15s | Stellar ZK adds: same buyer can also pay via Stellar Privacy Pool for cases where they want amount/counterparty privacy. **Multi-rail buyer-side privacy: cards (public), USDC (public), Privacy Pool (private).** |
| **ERC-8004 KYA (Know Your Agent)** | Per-agent identity registry tied to NPI/DEA/verifiable credentials | **ZK-Attested Identity**: agent proves credential (e.g., "I have HIPAA BAA + Phala TEE attestation + Stellar anchor membership") via Groth16 proof without revealing the credential itself. |

**The structural argument**: OpenX is the only agent marketplace where the buyer can hire an AI agent across **3 privacy paradigms** in a single transaction:
- **FHE side** (Fhenix CoFHE) — memory + knowledge base encrypted-while-computing
- **TEE side** (Phala) — inference attested by hardware enclave
- **ZK side** (Stellar) — payment + identity + memory commitments proven without revealing

Competitors choose 1 of 3. **OpenX × Stellar ZK = 3-of-3.**

## The locked play — PRD-L "OpenX × Stellar ZK v0.1"

Ships **4 sub-products** in 12 weeks Jul 1 → Sep 21:

### P1 — ZK-Attested Privacy Memory on Stellar (~25h, Weeks 1-3)

Port MemWal-style L1-L5 cognitive memory primitives to Stellar with ZK attestation:
- Memory chunks committed via **Poseidon-Merkle tree** (Protocol 25 host function `poseidon` / `poseidon2`)
- RISC Zero zkVM circuit (Rust) proves "agent processed memory X (committed root) and produced output Y" without revealing memory contents
- Stellar Soroban verifier contract (`NethermindEth/stellar-risc0-verifier` deploy) accepts proof + emits attestation event
- Cross-link: every paid call on OpenX (via x402) optionally emits an additional Stellar ZK attestation onto the receipt

**Code skeleton**: `packages/api/src/services/zk/stellar-memory-attestation.ts` (TS) + `packages/zk-circuits/memory-attestation/` (Rust RISC Zero)

### P2 — Private Payment Channel for x402 on Stellar (~30h, Weeks 4-6)

Extend Stellar's existing `x402-stellar` adapter (already in n-payment SDK) with Privacy Pool deposit/withdraw:
- Buyer deposits N USDC into Stellar Privacy Pool
- Buyer pays agent via Privacy Pool transfer (amount + counterparty hidden)
- Agent withdraws Y USDC from Privacy Pool to operating wallet
- x402 envelope contains Groth16 proof of "valid payment occurred" — verifier on Stellar confirms
- ASP membership ensures only registered agents + KYC'd buyers participate

**Code skeleton**: `packages/api/src/adapters/stellar-zk-x402.ts` (extends existing `stellar-x402.ts` from n-payment SDK) + reuses `NethermindEth/stellar-private-payments` Circom circuits

### P3 — ZK-Attested Agent Identity (~25h, Weeks 7-9)

Agents prove credentials via Groth16 proof without revealing them:
- Agent compiles credential bundle (HIPAA BAA hash + Phala TEE attestation hash + Stellar anchor membership hash + ERC-8004 KYA hash)
- Circom circuit takes credential as private witness + outputs "this agent has credential of type T" as public statement
- Stellar Soroban verifier contract accepts proof + publishes "agent X verified at level Y" event
- Buyer searches agents by credential level without seeing individual credentials

**Code skeleton**: `packages/api/src/services/zk/agent-identity-attestation.ts` + Circom circuit `credential-attestation.circom`

### P4 — Confidential Hospital Agent EU Edition (~30h, Weeks 10-12)

Extend Jun 25's OpenX Health v3 services firm proposal with ZK PHI compliance:
- Hospital onboarded via OpenX Health 12-week AI Makeover (per Jun 25 proposal)
- All clinical agents deployed with ZK-attestation by default: PHI never leaves hospital VPC
- ZK proof attests "agent processed patient X with credential Y and produced anonymized output Z"
- Stellar Privacy Pool handles per-query micropayments to the EU clinic
- **GDPR + HIPAA + MiCA compliant by cryptographic construction**, not policy
- Cross-link with Ripple Payments EU rail (XRPL Mon Jun 29 morning session) for fiat off-ramp

**Code skeleton**: `packages/api/src/services/health/eu-stellar-zk.ts` + EU clinic compliance pack

## 12-week sprint plan (compressed; full in §5)

| Week | Theme | Hours |
|---|---|---|
| W1 (Jul 1-7) | P1 — RISC Zero memory attestation circuit + Soroban verifier deploy | ~10h |
| W2 (Jul 8-14) | P1 — TS service integration + ZK attestation event on x402 receipt | ~10h |
| W3 (Jul 15-21) | P1 — Smoke test + Stellar testnet round-trip + **Stellar Hacks ZK hackathon submission** (if deadline within W3-W4) | ~12h |
| W4 (Jul 22-28) | P2 — Privacy Pool deposit/withdraw adapter (extends existing stellar-x402.ts in n-payment SDK) | ~14h |
| W5 (Jul 29 — Aug 4) | P2 — ASP membership contract + ZK x402 envelope format | ~14h |
| W6 (Aug 5-11) | P2 — Smoke test + Stellar mainnet round-trip + cross-product onramp-coinflow integration | ~12h |
| W7 (Aug 12-18) | P3 — Credential attestation Circom circuit | ~10h |
| W8 (Aug 19-25) | P3 — Stellar Soroban verifier contract + agent identity service | ~12h |
| W9 (Aug 26 — Sep 1) | P3 — Smoke test + buyer-side search-by-credential UI | ~10h |
| W10 (Sep 2-8) | P4 — Hospital EU edition spec + Ripple Payments EU rail integration | ~14h |
| W11 (Sep 9-15) | P4 — EU clinic pilot LOI outreach (2-3 named clinics) | ~12h |
| W12 (Sep 16-21) | P4 — Substack #21 launch post + Vietnamese tutorial #7 + Day-90 retro | ~10h |

**Total Pham hours: ~140h over 12 weeks = ~12h/week** within Pham's 60h/week budget. Cross-product with PRD-K (Jul 13-24) handled by staggered start.

## Day-30 / 60 / 90 KPIs

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 21) |
|---|---|---|---|
| Sub-products shipped | P1 only | P1 + P2 | P1 + P2 + P3 + P4 |
| Stellar testnet round-trips | 5 | 50 | 500 |
| Stellar mainnet round-trips | 0 | 1 (P2 lighthouse) | 25 |
| Stellar Hacks ZK hackathon | submission filed | (results phase) | **prize won OR runner-up** target |
| SCF Q3 grant | applied | pending review | **awarded $25-50K** target |
| EU clinic pilot LOIs | 0 | 1 | 2-3 |
| Stellar Anchor partnership conversations | 1 (open) | 3 | 5 |
| Substack #21 launch | (drafted) | (review) | **published** |
| Q3 weighted pipeline | $10K | $30K | **$45-95K** |

## Gstack 15-frame — 41/45 today, 43/45 Day-180 (workspace 2nd-tier ship-ready)

5 frames at 3/3 (F2 convergence + F5 anti-establishment + F7 burden-of-proof + F9 structural forcing + F12 contrarian-defensible).

8 frames at 3/3 strengthened (F3 only-X + F6 reflexive loop + F8 tail optionality + F11 composability + F15 OSS).

2 frames at 2/3 today (F4 leader pre-launch + F10 convenience moat needs cleaner DX) — climbs to 3/3 once P1+P2+P3+P4 all ship.

1 frame at 2/3 today (F14 rebalancing distribution — Stellar is 1 of 4 chains) — climbs to 3/3 once Stellar mainnet has 3 active rails.

F1 cash flow 2/3 (premium tier; volume capped by ZK proof cost). F13 low-float n/a.

## Pre-mortem (5 Tigers — full in §7)

| # | Failure mode | Likelihood | Impact | Mitigation |
|---|---|:-:|:-:|---|
| T1 | Stellar Hacks ZK hackathon prize <$5K or no prize | Low | Low | Hackathon is distribution play, not revenue play; submission gives Substack lead anyway |
| T2 | Nethermind stellar-private-payments PoC breaks before audit | Med | Med | Use as reference impl only; build P2 with our own audited Circom circuits |
| T3 | Pham calendar overflow across Q3 trifecta (n-payment v0.30 + XRPL daily + GOAT daily + this Stellar ZK + OpenX PRD-K + hypermove.dev Sprint 1) | High | Med | 12h/wk budget fits; staggered weekly themes; P1+P2 are independent of OpenX PRD-K (different code paths) |
| T4 | EU clinic pilot LOIs don't close by Day-90 | Med | High | LOI is in-kind / pipeline metric; even 0 LOI Day-90 is acceptable if P1+P2+P3 ship + Substack #21 publishes |
| T5 | Confidential Token Association releases standard mid-sprint and our P2 needs refactor | Med | Low | Standard is being developed openly; we follow ERC-7984 from Zama side as starting point; refactor cost low (interface change only) |

**Weighted risk: 4.0/15 — well below 6/15 ship-it threshold.**

## What walks away regardless of hackathon prize

7 durable assets ship regardless:
1. **PRD-L** doc in OpenX repo (canonical Stellar ZK integration plan)
2. **P1 RISC Zero memory attestation** — first ZK-attested cognitive memory primitive for AI agents on any chain
3. **P2 Privacy Pool x402 adapter** — first agentic-payment SDK extension that hides amounts + counterparties
4. **P3 ZK-Attested Agent Identity** — first marketplace where agent credentials are provable without revealing
5. **P4 EU Hospital pilot spec** — GDPR + HIPAA + MiCA compliant by construction
6. **Substack #21 published** — long-tail compounding SEO + Vietnamese-language XRPL/Stellar ZK pipeline asset
7. **bd-team workspace expansion** — new research/openx/ session + cross-product link to xrpl + stellar + n-payment + healthcare

## Today's action (Day-1 = Mon Jun 29 PM / Tue Jun 30 — ~3h)

If only one thing gets done today: **register for Stellar Hacks: ZK hackathon on DoraHacks**. Locks Pham's submission slot before deadline.

Full Day-1 list (~3h):
1. **Register for Stellar Hacks: ZK on DoraHacks** (30 min) — verify deadline + prize + tracks
2. **Install Stellar Dev Skill** (15 min) — `npx skills add https://github.com/stellar/stellar-dev-skill`
3. **Clone Nethermind stellar-private-payments PoC** (30 min) — review architecture + run locally + diff vs our needs
4. **Draft PRD-L scaffold** at `payment/openx/docs/prd/PRD-L-stellar-zk-integration.md` (60 min)
5. **DM @StellarOrg DevRel + @NethermindEth ZK team + Confidential Token Association** (15 min) — partnership intro
6. **Update bd-team workspace README** with this session row + locked sentence (15 min)
