# Confidential Tokens Cross-Chain Analysis — Sat Jul 4 2026

**In one line**: The previous session covered Stellar Confidential Tokens (Jun 30 2026 launch via ERC-7984 + Zama fhEVM). This session **widens the lens to all major chains** — cataloging 5 cryptographic approaches (FHE + zkSNARKs + Ring signatures + TEE + Mixnets/stealth) across 15+ chains, deriving 3 architectural paradigms, and locking Pham's cross-chain confidential-token strategy for the 6-product family.

**Aggregate Gstack**: 42/45 (research/education session with concrete Pham product implications; workspace 3rd-tier ship-ready).

**Locked insight**: The confidential-token space has consolidated into **3 architectural paradigms** by mid-2026:

1. **FHE + Ciphertext Handles (ERC-7984 pattern)** — Zama/OpenZeppelin/Stellar/Fhenix/Ethereum/EVM chains
2. **zkSNARK Native L1/L2** — Aztec/Aleo/Zcash/Iron Fish/Namada
3. **TEE-based Confidentiality** — Secret Network/Oasis Sapphire/Phala

**Pham's stack already touches 2 of 3 paradigms**: Fhenix CoFHE (paradigm 1, Arbitrum in OpenX v1) + Phala TEE (paradigm 3, all chains). **Adding Stellar Confidential Tokens (Jun 30) completes the 4-primitive privacy stack** referenced in prior workspace research.

## The 3 architectural paradigms in one diagram

```
┌────────────────────────────────────────────────────────────────┐
│  Paradigm 1 — FHE + Ciphertext Handles (ERC-7984 pattern)     │
│                                                                │
│  Chains: Ethereum, Base, Arbitrum, Stellar, Optimism, BNB     │
│  Compute: Off-chain Zama fhEVM co-processor                   │
│  Hides: Amounts + balances (not addresses)                    │
│  Auditable: Yes (regulators can request decrypt)              │
│  Reference user: 400+ enterprise via Dfns × Zama              │
│                                                                │
│  Pham stack: ✅ Fhenix CoFHE (OpenX Arbitrum)                 │
│              ⏳ Stellar (Jun 30 launch) + planned n-payment    │
└────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────┐
│  Paradigm 2 — zkSNARK Native L1/L2                            │
│                                                                │
│  Chains: Aztec (Ethereum L2), Aleo (L1), Zcash (L1),          │
│          Iron Fish (L1), Namada (Cosmos L1), Mina Protocol   │
│  Compute: Zero-knowledge proof generation client-side         │
│  Hides: Amounts + addresses + tx graph (everything)           │
│  Auditable: Optional (view keys, disclosure keys)             │
│  Reference user: Circle USDCx on Aleo for payroll             │
│                                                                │
│  Pham stack: ❌ None yet (opportunity — n-payment v0.29+)     │
└────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────┐
│  Paradigm 3 — TEE-based Confidentiality                       │
│                                                                │
│  Chains: Secret Network, Oasis Sapphire, Phala Network,       │
│          Marlin, iExec, Automata                              │
│  Compute: Hardware-attested TEE (Intel SGX/TDX + NVIDIA H100) │
│  Hides: Computation state + inputs (encrypted-during-compute) │
│  Auditable: Attestation-based (verify TEE was used correctly) │
│  Reference user: Apple PCC (Q2 2026) + Anthropic (Q2 2026)    │
│                                                                │
│  Pham stack: ✅ Phala TEE (OpenX + Venice inference)          │
└────────────────────────────────────────────────────────────────┘
```

## Doc map

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Executive summary — cross-chain in 2 min |
| [01-concept-and-purpose.md](./01-concept-and-purpose.md) | What confidential tokens ARE + WHY they exist + threat models |
| [02-five-cryptographic-approaches.md](./02-five-cryptographic-approaches.md) | FHE · zkSNARK · Ring signatures · TEE · Mixnet — how each works + tradeoffs |
| [03-chain-by-chain-comparison.md](./03-chain-by-chain-comparison.md) | 15+ chains: Stellar · Aztec · Aleo · Zcash · Monero · Iron Fish · Namada · Secret · Oasis · Phala · Fhenix · Mina · Solana ZK Compressed · Polygon Nightfall · Ethereum L2 privacy suite |
| [04-pham-cross-chain-strategy.md](./04-pham-cross-chain-strategy.md) | How Pham's 6 products fit + which paradigms to expand into |
| [05-strategic-recommendation.md](./05-strategic-recommendation.md) | Gstack scoring + concrete 30/90/180-day action items |

## The 5 verified reference users (as of Q2-Q3 2026)

Institutional adoption is REAL, not speculative:

1. **Dfns × Zama** — 400+ enterprise clients (banking + fintech + custody + RWA + payments) using ERC-7984 confidential wallet infrastructure
2. **Circle USDCx on Aleo** (Nov 2025) — privacy-preserving stablecoin for payroll + vendor payments
3. **Aztec Alpha mainnet** (Mar 31, 2026) — a16z-backed, first fully-private smart contract Ethereum L2, $7-8M TVL
4. **Stellar Confidential Tokens** (Jun 30, 2026) — SEP-41 + ERC-7984 (per prior session)
5. **Zama Developer Program Season 2** — all rewards distributed in confidential USD (cUSDT) — self-dogfood

Plus 3 institutional pre-adopters:
- **Taurus** (Swiss custody) publishes institutional-grade tokenization privacy solutions research
- **Fireblocks** (custody) — via Confidential MGUSD on Stellar (Jun 2 2026 launch)
- **Anchorage Digital Bank** — USDPT (Western Union) issuance on Solana with future Anchorage confidential extension

## Cross-references

- Jul 4 (earlier same day): Stellar Confidential Tokens deep-dive — [`../../stellar/2026-07-04-stellar-confidential-tokens/`](../../stellar/2026-07-04-stellar-confidential-tokens/)
- Jul 4 morning: OpenX PRD-U (uses Fhenix CoFHE for encrypted memory) — [`../../openx/2026-07-04-agent-marketplace-and-training-v2/`](../../openx/2026-07-04-agent-marketplace-and-training-v2/)
- Jun 29 OpenX × Stellar ZK integration (Notarion + Privacy Pool + RISC Zero) — [`../../openx/2026-06-29-stellar-zk-integration-proposal/`](../../openx/2026-06-29-stellar-zk-integration-proposal/)
- Jun 10 Venice × OpenX privacy-AI integration (TEE-based E2EE via Phala) — [`../../openx/2026-06-10-venice-privacy-ai-integration/`](../../openx/2026-06-10-venice-privacy-ai-integration/)
- Jun 12 arb-loop v0.0 Fhenix + x402 + chat (Fhenix CoFHE on Arbitrum) — [`../../arb-loop/2026-06-12-fhenix-x402-chat-prd-package/`](../../arb-loop/2026-06-12-fhenix-x402-chat-prd-package/)

## Locked sentence

*"Confidential tokens exist in 2026 because public blockchains were designed for openness + censorship resistance, not confidentiality — but institutional adoption (banking + fintech + custody + RWA + payments; 400+ enterprise clients via Dfns × Zama alone) requires per-user privacy of amounts + balances + transaction sizes while maintaining regulatory auditability. The space has consolidated into 3 architectural paradigms by mid-2026: (P1) FHE + ciphertext handles via ERC-7984 pattern on EVM + Stellar (Zama + OpenZeppelin) enabling 'confidential but auditable' semantics; (P2) zkSNARK-native L1/L2 chains (Aztec + Aleo + Zcash + Iron Fish + Namada) enabling 'complete privacy including addresses'; (P3) TEE-based confidentiality (Secret + Oasis + Phala) enabling 'private computation on private data'. Pham's product family already integrates 2 of 3 paradigms (Fhenix CoFHE on Arbitrum + Phala TEE across all chains); adding Stellar Confidential Tokens Jul-Oct 2026 completes the 4-primitive privacy stack. The strategic gap is Paradigm 2 (zkSNARK-native) — worth targeting via n-payment v0.29 with Aleo USDCx adapter and Aztec Alpha connection for a full 3-paradigm coverage, giving OpenX-S the only agent-marketplace-privacy-stack that spans FHE + zkSNARK + TEE simultaneously. Zcash's June 2026 counterfeiting vulnerability collapse (-50% price) proves that not all confidentiality is safe — audit + battle-tested primitives matter, so Pham should stick with ERC-7984 + zkSNARK-audited (Aleo + Aztec have formal audits) + Phala TEE (Apple/Anthropic/NVIDIA use same primitives). Weighted Q3-Q4 pipeline additive from expanding cross-chain confidential-token coverage: ~$75-125K via 3 new build moves atop the Stellar 5-move package."*
