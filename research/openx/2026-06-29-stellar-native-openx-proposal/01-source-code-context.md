# 01 — Source-Code Context — What we fork from existing OpenX + Stellar primitives

> Inventory of OpenX (Arbitrum) state Jun 29 → identify what we PORT to Stellar, what we REPLACE, and what we DISCARD for the OpenX-S codebase.

## 1. Existing OpenX state (mirror from PRD-L 01)

| Fact | Value |
|---|---|
| Source path | `/Users/phamdat/openx/fhe-ai-context/` |
| Packages | 11 — api/ + ui/ + sdk/ + runtime-utils/ + frontend/ + openx-mcp/ + worker/ + agent/ + shared/ + zama-contracts/ + contracts/ |
| Stack | Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base + Privy embedded wallet |
| Latest migration | 037 (today's PRD-K — `buyer_credits` + `credit_transactions` + `result_deliveries` + `zalo_subscriptions`) |
| Live API | `13-229-63-192.sslip.io` |
| Test status | smoke-credit-e2e.ts (today PRD-K) + smoke-comm-e2e.ts (PRD-H v2) + smoke-concierge-onboard.ts (PRD-G-FAST) — all green |

## 2. The 4-bucket OpenX → OpenX-S porting decision

### Bucket A — PORT directly (logic survives Stellar swap)

These packages don't depend on Arbitrum/Fhenix/Phala primitives; they describe business logic + UX. Port unchanged.

| Package | What it does | Port to OpenX-S? |
|---|---|---|
| `packages/frontend/` | Next.js 14 frontend (agent browser, hire flow, /inbox, /jobs) | ✅ PORT — re-target Stellar Wallets Kit + Freighter instead of Privy+wagmi |
| `packages/ui/` | Shared React components | ✅ PORT — small adjustments for Stellar wallet UI |
| `packages/openx-mcp/` | MCP server exposing agents as paid tools | ✅ PORT — adapt MCP wire format for Stellar x402 |
| `packages/sdk/` | Client SDK | ✅ PORT — replace Fhenix client with Stellar SDK |
| `packages/shared/` | Type definitions shared across packages | ✅ PORT — extend with Stellar-specific types |
| `docs/` | PRDs + runbooks + audits | ✅ PORT — add OpenX-S specific docs |

### Bucket B — REPLACE (Arbitrum-specific → Stellar-specific)

| Existing component | Replacement on Stellar |
|---|---|
| `packages/contracts/` (Arbitrum Solidity contracts) | **REPLACE** with `packages/soroban-contracts/` (Rust + Soroban SDK) |
| `packages/zama-contracts/` (Fhenix CoFHE contracts) | **REPLACE** with Stellar ZK Privacy Stack (Privacy Pool + RISC Zero zkVM + Confidential Tokens) |
| `packages/api/src/services/cofheClient.ts` (Fhenix CoFHE client) | **REPLACE** with `packages/api/src/services/stellarZkClient.ts` |
| `packages/api/src/middleware/paymentMiddleware.ts` (x402 EIP-3009 on Arbitrum) | **REPLACE** with `packages/api/src/middleware/stellarPaymentMiddleware.ts` (x402 on Stellar — already documented at developers.stellar.org/docs/build/agentic-payments/x402) |
| `packages/api/src/services/phalaInferenceClient.ts` (Phala TEE) | **REPLACE** with `packages/api/src/services/stellarRpcInference.ts` — agents run on standard infrastructure; ZK proves correct compute via RISC Zero |
| `packages/api/src/services/coinflowProvider.ts` (Coinflow on Arbitrum-Sepolia, shipped today PRD-K) | **REPLACE** with `packages/api/src/services/stellarAnchorOnramp.ts` — MoneyGram + Coinflow Stellar SEP-24 adapter |
| `packages/api/src/services/privyEmbeddedWallet.ts` | **REPLACE** with `packages/api/src/services/stellarPasskeyAccount.ts` — Stellar passkey smart accounts |
| `packages/agent/src/runtime/arbitrumChainRelayer.ts` | **REPLACE** with `packages/agent/src/runtime/stellarChainRelayer.ts` |

### Bucket C — DISCARD (Arbitrum-only; not needed for OpenX-S)

| Component | Why discard |
|---|---|
| Wormhole NTT cross-chain RLUSD | OpenX-S is single-chain by design; no need for cross-chain bridge |
| ERC-8004 KYA (Ethereum identity standard) | Replace with Stellar muxed accounts + Anchor KYC verification |
| Fhenix CoFHE primitives | Discard FHE entirely; Stellar uses ZK + Confidential Tokens for confidentiality |
| Phala TEE attestation | Discard; Stellar ZK proves correct compute mathematically (no hardware enclave needed) |
| Privy embedded wallet | Stellar passkey smart accounts provide same UX natively |
| Base + Arbitrum chain configs | Single chain (Stellar) only |

### Bucket D — NEW for OpenX-S

| Component | Purpose |
|---|---|
| `packages/soroban-contracts/agent-registry/` | Soroban contract for agent listing + KYA |
| `packages/soroban-contracts/paywall-router/` | Soroban x402 payment routing |
| `packages/soroban-contracts/paid-call-ledger/` | Per-call revenue ledger |
| `packages/soroban-contracts/privacy-pool/` | Fork of Nethermind stellar-private-payments |
| `packages/soroban-contracts/groth16-verifier/` | Deploy NethermindEth/stellar-risc0-verifier |
| `packages/zk-circuits/memory-attestation/` | RISC Zero zkVM circuit (Rust) for memory proofs |
| `packages/zk-circuits/credential-attestation/` | Circom circuit for credential bundle |
| `packages/api/src/services/sep24-anchor.ts` | SEP-24 anchor integration (MoneyGram + Coinflow + Settle Network fallback) |
| `packages/api/src/services/ripple-payments-eu.ts` | Ripple Payments EU rail (cross-product with XRPL Jun 29 morning) |
| `packages/api/src/services/eu-hospital-onboard.ts` | EU clinic onboarding flow |
| `packages/api/src/services/gdpr-audit-export.ts` | GDPR Article 30 audit log export |

## 3. Stellar primitives we leverage (full inventory)

| Primitive | Source | Why we use it |
|---|---|---|
| **Soroban smart contracts** | stellar/soroban-sdk | Replace Solidity contracts; native ZK host function access |
| **BN254 host functions** (CAP-0074 + CAP-0080) | Protocol 25 X-Ray + Protocol 26 Yardstick | Verify Groth16 proofs cheaply onchain |
| **Poseidon/Poseidon2 host functions** (CAP-0075) | Protocol 25 X-Ray | Merkle tree commitments + nullifiers |
| **BLS12-381 host functions** (CAP-0059) | Protocol 22 | Alternative pairing curve |
| **Stellar Wallets Kit** | stellar/stellar-wallets-kit | Frontend wallet UX (Freighter + LOBSTR + Albedo + xBull + Rabet) |
| **Freighter wallet** | freighter.app | Default browser extension wallet |
| **Passkey smart accounts** | Soroban + Web Authentication API | Email + passkey auth → smart account |
| **Stellar Anchor Platform** | stellar/anchor-platform | SEP-24 fiat onramp/offramp |
| **MoneyGram Access** | moneygram.com | 500K retail locations + 60M users; MGUSD launch Jun 2 2026 |
| **SDF Anchor (Stripe Bridge)** | stripe.com/bridge | Stripe rails for fiat conversion |
| **Stellar Asset Contract (SAC)** | Protocol 22 | Bridge classic Stellar assets ↔ Soroban; CAP-0073 Yardstick improvements |
| **Soroswap** | soroswap.finance | DEX for stablecoin routing |
| **DeFindex** | defindex.io | Vaults for yield |
| **Trustless Work** | trustlesswork.com | Escrow/milestone payment workflows |
| **NethermindEth/stellar-private-payments** | NethermindEth/stellar-private-payments | Privacy Pool reference |
| **NethermindEth/stellar-risc0-verifier** | NethermindEth/stellar-risc0-verifier | RISC Zero Groth16 verifier |
| **indextree/ultrahonk_soroban_contract** | indextree/ultrahonk_soroban_contract | Aztec Noir UltraHonk verifier (alternative) |
| **Confidential Token Association ERC-7984-on-Stellar** | confidentialtoken.org | Encrypted token balances (when standard lands Q3-Q4 2026) |
| **OpenZeppelin Stellar libraries** | openzeppelin.com/networks/stellar | Audited Soroban primitives |
| **Stellar Dev Skill** | github.com/stellar/stellar-dev-skill | 7 official AI agent skills incl. zk-proofs SKILL.md |
| **kaankacar/stellar-build** | github.com/kaankacar/stellar-build | 46-skill end-to-end Stellar kit (SCF grant lifecycle included) |
| **Ripple Payments EU rail** | ripple.com (MiCA CASP preliminary license Luxembourg CSSF Jun 23) | EU regulated fiat off-ramp; 30 EEA countries |
| **DTCC × SDF partnership** | dtcc.com + stellar.org/case-studies | Institutional tokenization (Aug 1 2026 production testing) |

## 4. Stellar capabilities we DO NOT use

| Capability | Why not |
|---|---|
| Stellar Disbursement Platform | Single-purpose tool; not relevant to agent marketplace |
| Hubble analytics | Use Soroban events + stellar.expert directly |
| Horizon (legacy API) | Use Stellar RPC (preferred) |
| FAssets (Flare) | Cross-product with XRPL; not OpenX-S core |

## 5. The buyer flow comparison (Arbitrum vs Stellar-native)

### Existing OpenX buyer flow (Arbitrum + Fhenix + Phala + Privy + Coinflow on Arbitrum-Sepolia)

```
Buyer in Berlin → openx.so
   ↓
Privy email signup → embedded wallet (Arbitrum-Sepolia)
   ↓
Coinflow card-to-USDC → 50 USDC on Arbitrum-Sepolia
   ↓ ← buyer has to understand Arbitrum / L2 / gas
Type natural-language query
   ↓
Concierge ranks agents → buyer picks
   ↓ ← Fhenix CoFHE encrypts buyer's data
EIP-3009 transferWithAuthorization signature
   ↓
x402 paywall on Base USDC
   ↓ ← buyer crosses Arbitrum-Base bridge implicitly
Phala TEE inference happens
   ↓ ← buyer trusts hardware enclave attestation
Result delivered via email + Zalo + push
```

Total chains touched: 3 (Arbitrum-Sepolia + Base + Phala enclave). Buyer must trust: Privy + Coinflow + Fhenix + Phala + OpenX.

### OpenX-S buyer flow (Stellar-native single chain)

```
Buyer in Berlin → openx-s.com
   ↓
Stellar passkey account → email + WebAuthn → smart account
   ↓
Stellar Anchor SEP-24: pay €45 via SEPA / Apple Pay / card
   ↓ ← MoneyGram (or Coinflow Stellar)
50 USDC on Stellar testnet wallet (no bridge crossing)
   ↓
Type natural-language query
   ↓
Concierge ranks agents → buyer picks
   ↓
x402-on-Stellar paywall (developers.stellar.org/docs/build/agentic-payments/x402)
   ↓
Standard inference (no TEE)
   ↓ ← buyer trusts: Stellar ZK proof of correct compute
Result delivered via email + WhatsApp + Stellar Anchor SEP-24 receipt
```

Total chains touched: 1 (Stellar). Buyer must trust: MoneyGram (or Coinflow Stellar) + OpenX-S Soroban contracts. **Two fewer trust anchors than existing OpenX.**

## 6. What the codebase looks like Day-1 of OS-1 (W1 Jul 1)

```
openx-s/
├── packages/
│   ├── frontend/          # NEW — Next.js 14, Stellar Wallets Kit
│   │   ├── src/app/
│   │   │   ├── page.tsx        # Stellar wallet connect + NL chat
│   │   │   ├── /agent/[id]/    # Agent profile + hire flow
│   │   │   ├── /inbox/         # Buyer-agent communication
│   │   │   ├── /jobs/          # Buyer task history
│   │   │   └── /admin/         # Seller dashboard
│   │   └── package.json
│   ├── api/               # NEW — Express + Stellar RPC
│   │   ├── src/middleware/stellarPaymentMiddleware.ts
│   │   ├── src/services/sep24-anchor.ts
│   │   ├── src/services/stellarZkClient.ts
│   │   └── src/services/ripple-payments-eu.ts
│   ├── soroban-contracts/  # NEW — Rust Soroban contracts
│   │   ├── agent-registry/
│   │   ├── paywall-router/
│   │   ├── paid-call-ledger/
│   │   ├── privacy-pool/    # forked from Nethermind
│   │   └── groth16-verifier/
│   ├── zk-circuits/       # NEW — Rust RISC Zero + Circom
│   │   ├── memory-attestation/
│   │   └── credential-attestation/
│   ├── sdk/               # PORTED from existing OpenX, retargeted
│   ├── ui/                # PORTED from existing OpenX
│   ├── shared/            # PORTED from existing OpenX
│   └── openx-mcp/         # PORTED from existing OpenX, x402-stellar
├── scripts/
│   ├── smoke-openx-s-e2e.ts        # NEW
│   ├── smoke-stellar-zk.ts         # NEW
│   ├── smoke-fiat-onramp.ts        # NEW
│   └── seed-test-agents.ts         # NEW
├── docs/
│   ├── PROJECT_CONTEXT_OPENX_S.md  # NEW — single source of truth
│   ├── prd/
│   │   ├── PRD-M-master.md         # NEW
│   │   ├── PRD-M.OS-1.md           # NEW
│   │   ├── PRD-M.OS-2.md           # NEW
│   │   ├── PRD-M.OS-3.md           # NEW
│   │   ├── PRD-M.OS-4.md           # NEW
│   │   ├── PRD-M.OS-5.md           # NEW
│   │   └── PRD-M.OS-6.md           # NEW
│   └── runbooks/
│       ├── stellar-anchor-setup.md
│       ├── soroban-deploy.md
│       └── zk-circuit-development.md
├── package.json
├── README.md
└── LICENSE                 # MIT
```

## 7. Estimated codebase size at Day-90 (Sep 21 ship)

| Package | Estimated LOC | Notes |
|---|---|---|
| `frontend/` | ~12 000 | Reuses ~70% of existing OpenX frontend; retargets wallet auth |
| `api/` | ~8 000 | Replaces ~50% of existing API; new Stellar-specific middlewares |
| `soroban-contracts/` | ~3 500 | 5 new Soroban contracts in Rust |
| `zk-circuits/` | ~1 500 | RISC Zero + Circom circuits |
| `sdk/` | ~4 000 | Ports + extends existing OpenX SDK |
| `openx-mcp/` | ~1 500 | Ports + retargets to x402-stellar |
| `ui/` + `shared/` | ~3 000 | Reuses existing OpenX shared code |
| Tests + smokes | ~2 500 | E2E tests for OS-1 through OS-6 |
| Documentation | ~10 000 LOC of markdown | PRDs + runbooks + audit prep |
| **Total** | **~46 000 LOC** (~36 000 production + 10 000 docs) | Comparable to existing OpenX size |

## 8. Forward links

- The Gstack review of PRD-L baseline showing why OpenX-S scores higher: [`02-gstack-review-prd-l-baseline.md`](./02-gstack-review-prd-l-baseline.md)
- The full Stellar-native architecture: [`03-stellar-native-architecture.md`](./03-stellar-native-architecture.md)
- The 6 sub-products detailed: [`04-six-sub-products-detail.md`](./04-six-sub-products-detail.md)
