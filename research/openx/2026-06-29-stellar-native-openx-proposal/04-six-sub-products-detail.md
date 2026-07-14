# 04 — Six Sub-Products Detailed (OS-1 through OS-6)

> Detailed spec for each of the 6 OpenX-S sub-products. Each section includes: scope + components + dependencies + acceptance criteria + cross-product synergies.

## OS-1 — Stellar-Native Marketplace Core (W1-W3, ~30h)

### Scope

Replace existing OpenX Arbitrum marketplace contracts with Soroban smart contracts. Foundation for all other sub-products.

### Components

| File | Purpose |
|---|---|
| `packages/soroban-contracts/agent-registry/src/lib.rs` | Agent listing + KYA replacement |
| `packages/soroban-contracts/paywall-router/src/lib.rs` | x402 payment routing on Stellar |
| `packages/soroban-contracts/paid-call-ledger/src/lib.rs` | Per-call revenue ledger |
| `packages/soroban-contracts/agent-runtime-tokens/src/lib.rs` | Runtime token issuance for agents |
| `packages/api/src/services/stellarMarketplace.ts` | TS service wrapping Soroban calls |
| `packages/api/src/middleware/stellarPaymentMiddleware.ts` | Replaces existing OpenX paymentMiddleware.ts |
| `packages/api/src/services/conciergeService.ts` | Ports existing OpenX concierge with Stellar wallet UX |
| `packages/frontend/src/components/StellarWalletConnect.tsx` | Stellar Wallets Kit integration |
| `packages/frontend/src/components/AgentBrowser.tsx` | Reuses existing OpenX agent browser UI |
| `scripts/smoke-os-1-stellar-marketplace.ts` | E2E smoke test |
| `docs/prd/PRD-M.OS-1-stellar-marketplace-core.md` | PRD documentation |

### Dependencies

- Stellar testnet RPC (preferred over Horizon)
- Soroban SDK v25 (post X-Ray + Yardstick host functions)
- Stellar Wallets Kit (frontend wallet UX)
- Freighter wallet (default browser extension)
- OpenZeppelin Stellar libraries (audited Soroban primitives)
- Scaffold Stellar (project template)

### Acceptance criteria

- [ ] All 4 Soroban contracts compile + deploy on Stellar testnet
- [ ] `agent-registry.register_agent()` works end-to-end (seller creates listing → on-chain event emitted)
- [ ] `paywall-router.hire_agent()` works end-to-end (buyer pays USDC → agent receives 95% → platform receives 5%)
- [ ] `paid-call-ledger` correctly accumulates agent revenue + supports dispute resolution
- [ ] Frontend agent browser renders agents from Soroban events (no DB required)
- [ ] Stellar Wallets Kit auth works (Freighter + LOBSTR fallback)
- [ ] E2E smoke test passes
- [ ] Documentation: PRD-M.OS-1 complete

### Cross-product synergies

- Reuses ~70% of existing OpenX frontend code (just retargets wallet auth)
- Reuses existing OpenX concierge service logic (no rewrite)
- Cross-product with PRD-L hybrid: agent-registry contract can later cross-reference with Arbitrum ERC-8004 (Path A fork allows both products)

## OS-2 — Stellar Anchor + MoneyGram Fiat Onramp (W4-W6, ~20h)

### Scope

Native fiat onramp via Stellar Anchor SEP-24 + MoneyGram + Coinflow Stellar. Buyer NEVER touches a crypto exchange.

### Components

| File | Purpose |
|---|---|
| `packages/api/src/services/sep24Anchor.ts` | SEP-24 anchor integration |
| `packages/api/src/services/moneygram-mgusd.adapter.ts` | MoneyGram MGUSD adapter (live Jun 2 2026) |
| `packages/api/src/services/coinflow-stellar.adapter.ts` | Coinflow Stellar adapter (alternative provider) |
| `packages/api/src/services/sdf-bridge.adapter.ts` | Stellar Development Foundation Bridge (Stripe rails) |
| `packages/api/src/services/fiatBridgeRouter.ts` | Multi-provider routing logic |
| `packages/frontend/src/components/FiatTopupModal.tsx` | Fiat topup UI flow |
| `packages/frontend/src/components/PaymentMethodSelector.tsx` | SEPA + Apple Pay + Google Pay + Card |
| `scripts/smoke-os-2-fiat-onramp.ts` | E2E smoke test |
| `docs/prd/PRD-M.OS-2-stellar-anchor-fiat-onramp.md` | PRD documentation |

### Dependencies

- Stellar Anchor Platform (stellar/anchor-platform)
- MoneyGram Access API
- Coinflow Stellar (Coinflow's Stellar adapter)
- SDF Bridge (Stripe Bridge for fiat conversion)
- Settle Network (alternative SEP-24 anchor)
- AnchorUSD (alternative SEP-24 anchor)

### Acceptance criteria

- [ ] SEP-24 deposit flow works end-to-end: buyer in Berlin pays €45 via SEPA → receives 50 USDC on Stellar testnet wallet in ≤15s
- [ ] MoneyGram MGUSD adapter integrated (live Jun 2 2026 deployment)
- [ ] Multi-provider routing (region + amount + asset) — primary route MoneyGram, fallback Coinflow
- [ ] Frontend UI shows preset amounts ($5/$10/$25/$50/$100)
- [ ] Apple Pay + Google Pay + Card + SEPA all supported
- [ ] Soroban event recorded: buyer deposit → USDC balance updated
- [ ] E2E smoke test passes
- [ ] Documentation: PRD-M.OS-2 complete

### Cross-product synergies

- **Mon Jun 29 morning PRD-K Buyer-Side Concierge K1** (Privy+Coinflow on Arbitrum-Sepolia shipped today) — OS-2 is the **Stellar equivalent**. Cross-product: same buyer flow but on different chain.
- **Mon Jun 29 morning XRPL session** — Ripple Payments EU rail (Luxembourg CSSF preliminary CASP Jun 23) can be added as 4th anchor option for OS-2 EU corridor specifically.

## OS-3 — Stellar ZK Privacy Stack (W7-W9, ~30h)

### Scope

Combines hybrid PRD-L's P1+P2+P3 into single Stellar-native primitive. Privacy Pool (deposit/transfer/withdraw) + RISC Zero memory attestation (Rust circuit) + Circom credential attestation (DSL circuit) sharing one verifier registry.

### Components

| File | Purpose |
|---|---|
| `packages/soroban-contracts/privacy-pool/src/lib.rs` | Fork of NethermindEth/stellar-private-payments + OpenX-S customizations |
| `packages/soroban-contracts/groth16-verifier/src/lib.rs` | Deploy NethermindEth/stellar-risc0-verifier |
| `packages/zk-circuits/memory-attestation/lib.rs` | RISC Zero zkVM Rust circuit |
| `packages/zk-circuits/credential-attestation/circuit.circom` | Circom credential bundle |
| `packages/zk-circuits/credential-attestation/snark_constraints.json` | SnarkJS constraints |
| `packages/api/src/services/zk/memoryAttestation.ts` | TS service for memory attestation |
| `packages/api/src/services/zk/credentialAttestation.ts` | TS service for credential attestation |
| `packages/api/src/services/zk/privacyPool.ts` | TS service for Privacy Pool deposit/withdraw |
| `packages/frontend/src/components/PrivacyModeToggle.tsx` | UI: Public / Private / Confidential tier selector |
| `packages/frontend/src/components/ZkAttestationBadge.tsx` | UI: Display ZK attestation status on agent profile |
| `scripts/smoke-os-3-zk-privacy.ts` | E2E smoke test |
| `docs/prd/PRD-M.OS-3-stellar-zk-privacy-stack.md` | PRD documentation |

### Dependencies

- NethermindEth/stellar-private-payments (Privacy Pool reference)
- NethermindEth/stellar-risc0-verifier (Groth16 verifier deployment)
- RISC Zero zkVM (Rust circuit framework)
- Circom + SnarkJS (Circom circuit framework)
- Soroban SDK BN254 + Poseidon host functions (Protocol 25 + 26)

### Acceptance criteria

- [ ] Privacy Pool contract deployed on Stellar testnet
- [ ] Deposit USDC into Privacy Pool from buyer wallet (commitment event emitted)
- [ ] Generate Groth16 proof for private transfer (~30s in browser via WebAssembly)
- [ ] Private transfer hidden in Privacy Pool (no amount/counterparty leak)
- [ ] Withdraw USDC from Pool to agent wallet
- [ ] Memory attestation circuit compiles + produces valid Groth16 proof
- [ ] Stellar Soroban verifier accepts proof + emits MemoryAttestation event
- [ ] Credential attestation circuit compiles + produces valid Groth16 proof
- [ ] AgentVerified event emitted after credential verification
- [ ] E2E smoke test passes (1 agent registers credentials → buyer hires via Privacy Pool → memory attestation emitted)
- [ ] **Stellar Hacks: ZK hackathon submission filed** (OS-3 is the hackathon submission target)
- [ ] Documentation: PRD-M.OS-3 complete

### Cross-product synergies

- **PRD-L hybrid P1+P2+P3 reuse**: ~60% of code can be lifted from PRD-L hybrid sprint (RISC Zero circuit + Circom credential bundle + Privacy Pool fork)
- **Stellar Hacks: ZK hackathon submission target** — single, focused, narrative-clean submission
- **n-payment v0.30 paid-mcp.phamnim.dev federator** — federator can filter OpenX-S tools by ZK-attested credential level

## OS-4 — Confidential Listings & Bidding (W10, ~15h)

### Scope

Apply Confidential Token Association standard (ERC-7984-on-Stellar) to agent listings. Encrypted agent prices + confidential buyer bids + clear matching at confidential-cleared price.

### Components

| File | Purpose |
|---|---|
| `packages/soroban-contracts/confidential-listing/src/lib.rs` | Confidential listing contract (depends on Confidential Token standard) |
| `packages/api/src/services/confidentialListing.ts` | TS service |
| `packages/api/src/services/confidentialBidding.ts` | TS service |
| `packages/frontend/src/components/ConfidentialListingForm.tsx` | UI: seller lists agent with encrypted price |
| `packages/frontend/src/components/ConfidentialBidForm.tsx` | UI: buyer bids encrypted amount |
| `packages/frontend/src/components/PriceDiscoveryDisplay.tsx` | UI: show cleared price post-match |
| `scripts/smoke-os-4-confidential.ts` | E2E smoke test |
| `docs/prd/PRD-M.OS-4-confidential-listings.md` | PRD documentation |

### Dependencies

- Confidential Token Association standard (SDF + Nethermind + OpenZeppelin + Zama developing; ERC-7984-on-Stellar)
- OpenZeppelin Stellar libraries (when audited support lands)
- Zama × OpenZeppelin partnership (Jul 2025 Zama post Stellar-side adoption)

### Acceptance criteria

- [ ] Confidential listing contract deployed (when standard lands)
- [ ] Seller creates encrypted listing
- [ ] Buyer submits encrypted bid
- [ ] OpenX-S matching engine pairs buyer+seller at consensus price
- [ ] Settlement via Privacy Pool (OS-3)
- [ ] Frontend UX: seller never sees individual bids; buyer never sees other bids
- [ ] E2E smoke test passes
- [ ] Documentation: PRD-M.OS-4 complete

### Cross-product synergies

- **Confidential Token Association open standard adoption** — Pham joins as community contributor (free)
- **Use case**: enterprise procurement where pricing sensitive — hospital procuring radiology AI doesn't want competitors to see pricing

### Risk

**Status note**: Confidential Token Association standard is **IN PROGRESS Jun 2026**. If standard not ready by Sep 10 (W10 start), OS-4 defers to v1.1 Q4 2026. **Acceptable risk per pre-mortem T4.**

## OS-5 — EU Hospital Vertical Stellar Native (W11, ~20h)

### Scope

Extend Jun 25 OpenX Health v3 services firm proposal to Stellar-native + Ripple Payments EU rail integration. Clinic onboards via 12-week AI Makeover + ZK PHI attestation + GDPR Article 30 audit export. **MiCA-compliant by default** via Ripple Payments preliminary CASP license (Luxembourg CSSF Jun 23; 30 EEA countries).

### Components

| File | Purpose |
|---|---|
| `packages/api/src/services/health/euHospitalOnboard.ts` | EU clinic onboarding flow |
| `packages/api/src/services/health/ripplePaymentsEU.ts` | Ripple Payments EU rail (cross-product XRPL Mon Jun 29) |
| `packages/api/src/services/health/phiAttestation.ts` | ZK proof PHI processed correctly |
| `packages/api/src/services/health/gdprAuditExport.ts` | GDPR Article 30 audit log export |
| `packages/api/src/services/health/hipaaCompliance.ts` | HIPAA Security Rule compliance helper |
| `packages/frontend/src/components/EUClinicDashboard.tsx` | UI: clinic operations dashboard |
| `docs/health/EU_DEPLOYMENT_PACK.md` | EU clinic onboarding pack |
| `docs/health/eu-loi-template.md` | EU clinic LOI template |
| `scripts/smoke-os-5-eu-hospital.ts` | E2E smoke test with synthetic PHI |
| `docs/prd/PRD-M.OS-5-eu-hospital-vertical.md` | PRD documentation |

### Dependencies

- OS-1 (Marketplace Core) + OS-2 (Anchor Fiat Onramp) + OS-3 (ZK Privacy Stack) all shipped
- Ripple Payments API (post-MiCA preliminary CASP approval)
- MoneyGram MGUSD anchor (alternative EU fiat path)
- Synthetic clinic environment for testing

### Acceptance criteria

- [ ] EU clinic LOI template ready for outreach
- [ ] Synthetic PHI processed via OS-3 ZK Privacy Stack
- [ ] Groth16 proof attests "agent processed patient X with credential Y and produced anonymized output Z"
- [ ] Stellar Privacy Pool handles per-query micropayment
- [ ] Ripple Payments EU rail integration test
- [ ] GDPR Article 30 audit export works
- [ ] HIPAA Security Rule compliance helper documented
- [ ] E2E smoke test against synthetic clinic environment
- [ ] **Day-90 KPI**: 2-3 EU clinic LOIs in discovery/signed
- [ ] Documentation: PRD-M.OS-5 + EU_DEPLOYMENT_PACK complete

### Cross-product synergies

- **Mon Jun 25 OpenX Health v3 services firm proposal** — directly extends US-only hospital v3 to EU edition
- **Mon Jun 29 XRPL morning session** — Ripple MiCA Luxembourg CSSF Jun 23 (T-2 to Jul 1 hard deadline; 30 EEA countries) is the EU regulatory unlock
- **Mon Jun 29 n-payment morning deep-dive** — paid-mcp.phamnim.dev federator can promote EU clinic agents via `/private-stellar` corridor section

## OS-6 — Coexistence Bridge with OpenX Arbitrum (W12, ~15h)

### Scope

Migration guide + optional cross-product bridge + release notes. Decision: dual-running (Path A) is the recommended path.

### Components

| File | Purpose |
|---|---|
| `docs/migration/openx-to-openx-s.md` | For existing OpenX Arbitrum users wanting to migrate |
| `packages/api/src/services/crossProductBridge.ts` | Optional bridge between OpenX (Arbitrum) and OpenX-S (Stellar) |
| `docs/v1.0/release-notes.md` | v1.0 release notes |
| `docs/v1.0/openx-s-rollout-plan.md` | Public-facing rollout plan |
| `Substack #21 draft` | Public launch post |
| `Vietnamese tutorial #7 draft` | VN community launch tutorial |
| `docs/prd/PRD-M.OS-6-coexistence.md` | PRD documentation |

### Dependencies

- OS-1 through OS-5 all shipped
- Stellar mainnet deployment of all Soroban contracts (post-audit if budget allows)
- Substack #21 publish + Vietnamese tutorial #7

### Acceptance criteria

- [ ] Migration guide published for existing OpenX users
- [ ] Cross-product bridge service tested (optional — buyer's existing OpenX wallet can fund OpenX-S via cross-product)
- [ ] Release notes complete
- [ ] **Substack #21 published** Sep 20 alongside Wed Sep 17 hypermove.dev launch + cross-product
- [ ] Vietnamese tutorial #7 published
- [ ] **SCF Q3 grant submitted** with OpenX-S as project
- [ ] Day-90 retro complete
- [ ] Documentation: PRD-M.OS-6 complete

### Cross-product synergies

- **paid-mcp.phamnim.dev federator** lists BOTH OpenX (Arbitrum) and OpenX-S (Stellar) as cross-listing targets
- **Substack #21** cross-references Mon Jun 29 morning trifecta (n-payment v0.30 + XRPL + GOAT) + PRD-L + PRD-M

## Sub-product dependency graph

```
                    OS-1 (Marketplace Core, W1-W3)
                              │
                              ▼
              ┌───────────────┴────────────────┐
              │                                │
              ▼                                ▼
   OS-2 (Anchor Fiat Onramp, W4-W6)   OS-3 (ZK Privacy Stack, W7-W9)
              │                                │
              └───────────────┬────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
   OS-4 (Confidential   OS-5 (EU Hospital)   (Other)
    Listings, W10)        (W11, ~20h)         
       (W10, ~15h)
                              │
                              ▼
                   OS-6 (Coexistence Bridge, W12)
                              │
                              ▼
                   Stellar Hacks ZK submission
                   Substack #21 publish
                   SCF Q3 grant submitted
                   Day-90 retro
```

## Total effort breakdown

| Sub-product | Hours | % of total | Critical path? |
|---|---|---|---|
| OS-1 Marketplace Core | 30 | 23% | ✅ |
| OS-2 Anchor Fiat Onramp | 20 | 15% | ✅ |
| OS-3 ZK Privacy Stack | 30 | 23% | ✅ (+ Stellar Hacks ZK submission) |
| OS-4 Confidential Listings | 15 | 12% | No (defer if standard not ready) |
| OS-5 EU Hospital Vertical | 20 | 15% | ✅ |
| OS-6 Coexistence Bridge | 15 | 12% | ✅ |
| **Total** | **130** | **100%** | – |

**Pham effort: ~11h/week × 12 weeks = 130h.** Within 60h/week budget.

## Forward links

- The 12-week sprint plan: [`06-locked-prd-and-90-day-plan.md`](./06-locked-prd-and-90-day-plan.md)
- The PRD-L vs PRD-M comparison: [`05-comparison-prd-l-vs-prd-m.md`](./05-comparison-prd-l-vs-prd-m.md)
- The Gstack 15-frame scoring (43/45): [`07-gstack-15-frame-scoring.md`](./07-gstack-15-frame-scoring.md)
- The pre-mortem (5 Tigers): [`08-pre-mortem.md`](./08-pre-mortem.md)
