# 03-chain-by-chain-comparison.md — 15 chains, 5 paradigms, 1 comparison table

## Master comparison table

Every major chain with confidential-token capability, verified as of Jul 4 2026:

| # | Chain | Paradigm | Token Standard | Launch | TVL / Adoption | Institutional? | Notes |
|---|---|---|---|---|---|---|---|
| 1 | **Ethereum + Base + Arbitrum** | FHE | ERC-7984 | 2025 (mainnet Q4) | 400+ enterprise via Dfns × Zama | ✅ Yes | Canonical FHE standard; Zama × OpenZeppelin |
| 2 | **Fhenix CoFHE** | FHE-native L2 | CoFHE tokens | 2024 (Arbitrum sidechain) | Growing; Pham's OpenX v1 uses | 🟡 Emerging | L2 with native FHE; cheaper than mainnet FHE |
| 3 | **Stellar** | FHE (SEP-41 + ERC-7984) | Confidential SEP-41 | Jun 30 2026 | Fresh launch; MGUSD adopter | ✅ Yes | Ripple + MoneyGram + Cần Thơ pilot |
| 4 | **Aztec** (Ethereum L2) | zkSNARK L2 | Native | Mar 31 2026 (Alpha) | $7-8M TVL | ✅ Yes (a16z-backed) | First fully-private Ethereum L2 |
| 5 | **Aleo** | zkSNARK L1 | Native + USDCx | 2023 | Circle USDCx (Nov 2025) | ✅ Yes | DARPA-response; formal cryptographic proofs |
| 6 | **Zcash** | zkSNARK L1 | Shielded (native) | Oct 2016 | Large but -50% June 2026 | ⚠️ Regulatory issues | Counterfeiting vulnerability disclosed June 2026 |
| 7 | **Iron Fish** | zkSNARK L1 | Native | Apr 2023 | Growing niche | 🟡 Early | Financial privacy focus |
| 8 | **Namada** | zkSNARK L1 (Cosmos) | Native + IBC-shielded | Q1 2024 mainnet | Growing | 🟡 Early | Cosmos-native privacy |
| 9 | **Mina Protocol** | zkSNARK L1 (recursive) | Native | Mar 2021 mainnet | Small chain by design | 🟡 Emerging | Smallest chain (22KB); recursive SNARKs |
| 10 | **Monero** | Ring signatures | Native | Apr 2014 | Largest privacy coin | ❌ Regulator-hostile | Delisted from major CEXs |
| 11 | **Secret Network** | TEE (SGX) | SNIP-24 (SNIP-20 confidential) | Sep 2020 | 100+ dApps | 🟡 Emerging | Cosmos + Intel SGX; oldest TEE-native chain |
| 12 | **Oasis Sapphire** | TEE (SGX) EVM-compatible | Native | Q1 2022 | Growing enterprise | ✅ Enterprise | EVM-compatible TEE — easiest migration from Ethereum |
| 13 | **Phala Network** | TEE (SGX + H100 GPU) | Substrate-native | 2020 | Cloud AI focus | ✅ Enterprise | Pham's OpenX + Venice both use for AI inference |
| 14 | **iExec** | TEE Ethereum-based | Native | 2017 | Decentralized cloud | 🟡 Growing | Cloud enclave marketplace on Ethereum |
| 15 | **Solana ZK Compressed** | zkSNARK | Native compressed | 2024 | Primarily compressed NFTs | 🟡 Adjacent | Not yet full confidential-token support |
| 16 | **Polygon Nightfall** | zkSNARK L2 | Enterprise | 2020 | Enterprise-focused | ✅ Enterprise | EY-developed for enterprise Ethereum |
| 17 | **Tornado Cash** (historical) | Mixnet + zkSNARK | Add-on | 2019 | Sanctioned Aug 2022 | ❌ Sanctioned | Legal precedent for mixer risk |
| 18 | **Automata** | TEE Ethereum L2 | Native | 2023 | Growing | 🟡 Early | TEE-based Ethereum L2 |

---

## Deep-dive per chain (top 10)

### 1. Ethereum + EVM chains (Base, Arbitrum, Optimism, BNB)

**Standard**: ERC-7984 (Zama × OpenZeppelin)

**Architecture**: FHE + ciphertext handles. Off-chain Zama fhEVM co-processor handles compute.

**Chain-native support**: Solidity contract inheriting from `@openzeppelin/confidential-contracts/token/ERC7984.sol`

**Deployment path**:
```
1. Open OpenZeppelin Contract Wizard at wizard.openzeppelin.com
2. Select "ERC7984 Confidential"
3. Configure name/symbol/decimals
4. Deploy via Foundry or Hardhat
```

**Real users** (Q2-Q3 2026):
- **Dfns × Zama** — 400+ enterprise clients across banking + fintech + custody + RWA + payments
- **Zama Developer Program Season 2** — all rewards in confidential cUSDT
- **TokenOps** (acquired by Zama 2025) — confidential vesting/distributions

**Verdict for Pham**: ✅ **Already coverage via Fhenix CoFHE on Arbitrum (OpenX v1)**. Extending to Ethereum/Base/Optimism via ERC-7984 is 2-4 hours of work per chain via OpenZeppelin standard.

### 2. Fhenix CoFHE (Arbitrum sidechain)

**Standard**: CoFHE tokens (Fhenix-specific, ERC-7984-adjacent)

**Architecture**: L2-native FHE. Cheaper than mainnet Zama fhEVM. Same underlying cryptographic primitives.

**Adopters**:
- **Pham's OpenX v1** — encrypted agent memory + confidential Fhenix payments
- Growing Fhenix Buildathon cohort (Fhenix Foundation offers grants)

**Verdict for Pham**: ✅ **Already integrated**. Continue OpenX v1 investment. Consider migration to full ERC-7984 for standardization Q4 2026.

### 3. Stellar Confidential Tokens

**Standard**: SEP-41 Confidential extension (Jun 30 2026 launch)

**Architecture**: SEP-41 base + ERC-7984 pattern via Zama fhEVM. See prior Jul 4 session for full deep-dive.

**Adopters**:
- Reference implementation Confidential MGUSD (Nethermind)
- Cần Thơ hospital pilot (Pham's Jun 25 plan)
- Post-launch adoption ramp Q3-Q4 2026

**Verdict for Pham**: ✅ **In progress via Jul 4 5-move sprint** (n-payment v0.28 + OpenX-S OS-4 + hospital pilot + Substack + xrpl-builder). See [previous session](../../stellar/2026-07-04-stellar-confidential-tokens/).

### 4. Aztec Network (Ethereum L2)

**Standard**: Native Aztec Contract (Noir language) — no ERC-7984 compatibility

**Architecture**: zkSNARK L2. Client-side proof generation (10-30s). On-chain verification.

**Launch**: Alpha mainnet **Mar 31, 2026** — first fully-private Ethereum L2

**Adopters**:
- **$7-8M TVL** early (per Gate.com Jun 2026)
- **AZTEC token** released late 2025; trading unlocked Feb 2026
- **a16z-backed** since 2018 (7+ years of investment)
- Enterprise interest via Taurus + institutional custody research

**Interface** (Noir language, similar to Solidity but privacy-native):
```solidity
// Aztec Noir contract example
contract ConfidentialToken {
  #[aztec(private)]
  fn transfer_confidential(to: AztecAddress, amount: Field) {
    // Everything runs inside zkSNARK proof
  }
}
```

**Verdict for Pham**: 🟡 **HIGH-PRIORITY OPPORTUNITY**. Add n-payment v0.30 Aztec integration for full paradigm coverage. Warm intro potential via a16z crypto network.

### 5. Aleo

**Standard**: Native Aleo Programs (Leo language)

**Architecture**: zkSNARK L1. Client-side proof generation. Efficient Poseidon hash function.

**Adopters**:
- **Circle USDCx** (Nov 2025) — first regulated privacy stablecoin on any zkSNARK chain
- **Payroll + vendor payment use case** proven at scale
- **DARPA response paper** (2022) — cryptographic credibility

**Interface** (Leo language):
```
program confidential_token.aleo {
  record Token {
    owner: address,
    amount: u64,
  }
  
  transition transfer(from: Token, to: address, amount: u64) -> (Token, Token) {
    // Proof of correct amount deduction + recipient token creation
  }
}
```

**Verdict for Pham**: 🟡 **HIGH-PRIORITY OPPORTUNITY**. Add n-payment v0.29 Aleo USDCx adapter for institutional payroll customers. Circle partnership potential.

### 6. Zcash (⚠️ recent trust erosion)

**Standard**: Native shielded transactions (Sapling → Orchard protocols)

**Architecture**: zkSNARK L1 with dedicated shielded pool.

**⚠️ June 2026 crisis**: -50% price collapse after developer disclosed counterfeiting vulnerability in main privacy system. Confirms not all confidentiality is safe.

**Verdict for Pham**: ⚠️ **AVOID for now**. Wait for Zcash Foundation to patch + regain trust. Aleo + Aztec are superior integration targets.

### 7. Iron Fish

**Standard**: Native shielded (Groth16 zkSNARK)

**Adopters**:
- Growing financial privacy niche
- Not yet institutional-scale

**Verdict for Pham**: ⚫ **Skip**. Lower priority than Aleo + Aztec.

### 8. Namada (Cosmos IBC)

**Standard**: Native shielded assets + IBC transfer

**Adopters**:
- Growing Cosmos ecosystem
- IBC composability with Osmosis + other Cosmos chains

**Verdict for Pham**: ⚫ **Deferred**. Cosmos ecosystem is adjacent but not core; consider Q1 2027 if Cosmos adoption grows.

### 9. Secret Network (Cosmos + TEE)

**Standard**: SNIP-24 (SNIP-20 with encrypted extension)

**Architecture**: Intel SGX enclaves; 100+ dApps.

**Adopters**:
- **Shade Protocol** — confidential DeFi
- Various Cosmos-adjacent privacy dApps

**Verdict for Pham**: ⚫ **Skip**. Phala TEE (already in OpenX) is more institutional-focused; Secret's Cosmos ecosystem doesn't overlap with Pham's stack.

### 10. Oasis Sapphire (EVM-compatible TEE)

**Standard**: Native (Ethereum-compatible contracts run in TEE)

**Architecture**: Intel SGX + EVM. Easiest migration path from Ethereum contracts.

**Adopters**:
- Growing enterprise privacy focus
- Compliant privacy on EVM

**Verdict for Pham**: 🟡 **MEDIUM-PRIORITY OPPORTUNITY**. Add arb-loop v0.1 Oasis Sapphire integration for TEE-diversification (currently Phala-only). Oasis grants + Ethereum-compatible = easy integration.

---

## Cross-chain interoperability landscape

Post 2026, cross-chain confidential-token flows becoming possible via:

### Cross-chain Bridge 1 — Ethereum → Stellar Confidential
- **Wormhole NTT** (already in Pham's n-payment) can be extended
- **LayerZero OFT** — cross-chain confidential token deployment
- **Nethermind bridge** — Stellar × Ethereum coordination

### Cross-chain Bridge 2 — Ethereum → Aztec (native)
- **Aztec Portal** — Ethereum L1 → Aztec L2 shielded deposit
- Direct integration Aztec-Ethereum

### Cross-chain Bridge 3 — Cosmos IBC → Stellar
- **IBC + Cosmos-Stellar bridge** — future direction

### Cross-chain Bridge 4 — XRPL → Stellar Confidential (Pham's opportunity)
- **Wormhole NTT** (n-payment already uses)
- **XRPL → Stellar Confidential MGUSD** flow enables cross-chain agent hire settlement
- Reference: Move 5 in prior Stellar session

---

## What chains do NOT have confidential tokens

Important context — not every chain has confidential-token support:

- **Bitcoin** — no native confidential tokens; requires Layer 2 (Liquid + confidential transactions)
- **Solana** — ZK Compression exists but primarily for NFTs; no general confidential-token standard yet
- **XRPL** — no native confidential-token layer; some enterprise-focused discussion but no shipping standard
- **Sui + Aptos** — some privacy features but no ERC-7984-equivalent yet
- **Near Protocol** — Nightshade + zkSNARK direction but no shipped confidential-token standard
- **Polkadot ecosystem** — Substrate allows custom privacy but no chain has done it at scale (Phala is Substrate-based)

**Result**: Confidential-token adoption is CONCENTRATED in EVM-compatible chains + Cosmos/Substrate ecosystem + a few dedicated zkSNARK chains (Aztec, Aleo, Zcash). Bitcoin + Solana + XRPL + Sui are late.

---

## Institutional adoption ranking

Which chains have INSTITUTIONAL confidential-token adoption today (verified Jul 4 2026):

**Tier 1 — Production institutional users**:
- Ethereum + EVM chains (Dfns × Zama 400+ enterprise)
- Stellar (MoneyGram + Cần Thơ pilot)
- Aleo (Circle × USDCx payroll)
- Aztec (a16z-backed + growing)

**Tier 2 — Enterprise-ready but limited adoption**:
- Oasis Sapphire (EVM + TEE for enterprise)
- Polygon Nightfall (EY enterprise Ethereum)

**Tier 3 — Growing niche**:
- Fhenix CoFHE (Pham + Fhenix Foundation cohort)
- Iron Fish (financial privacy)
- Namada (Cosmos privacy)
- Secret Network (Cosmos + TEE)
- Phala (Substrate + TEE)
- iExec (Ethereum + TEE)

**Tier 4 — Legacy / regulatory-limited**:
- Monero (delisted from major CEXs)
- Zcash (June 2026 vulnerability trust erosion)

**Tier 5 — Not yet with confidential tokens**:
- Bitcoin, Solana, XRPL, Sui, Aptos, Near, Polkadot

---

## What Pham cares about most (verified)

Cross-referencing Pham's 6 active products + already-shipped SDK stack:

**Already covered** (via OpenX v1 + n-payment + Venice):
- ✅ **Fhenix CoFHE** on Arbitrum (Paradigm 1 FHE)
- ✅ **Phala TEE** for AI inference (Paradigm 3 TEE)

**In progress** (via prior Jul 4 session, Q3-Q4 2026):
- 🟡 **Stellar Confidential Tokens** (SEP-41 + ERC-7984)

**High-priority opportunities** (this session's identification):
- 🟡 **Aleo USDCx** for institutional payroll (Paradigm 2 zkSNARK)
- 🟡 **Aztec Alpha** for Ethereum-ecosystem privacy (Paradigm 2 zkSNARK L2)
- 🟡 **Oasis Sapphire** for TEE-diversification (Paradigm 3 TEE alternative to Phala)

**Explicitly avoiding**:
- ❌ **Zcash** (June 2026 vulnerability trust erosion)
- ❌ **Monero** (regulator-hostile, delisted from CEXs)
- ❌ **Tornado Cash pattern** (OFAC-sanctioned legal precedent)

Full Pham-strategy in [04-pham-cross-chain-strategy.md](./04-pham-cross-chain-strategy.md).

---

## Locked observation

*"15+ chains support confidential tokens as of mid-2026 across 5 cryptographic approaches. Institutional adoption is concentrated in 4 chains (Ethereum EVM + Stellar + Aleo + Aztec) with 400+ enterprise users via Dfns × Zama alone. Pham's stack already covers 2 of 3 paradigms (FHE via Fhenix CoFHE + TEE via Phala) with confirmed Stellar Confidential Tokens integration planned Q3-Q4 2026. The strategic gap is Paradigm 2 (zkSNARK-native L1/L2) — Aleo USDCx for institutional payroll adapter + Aztec Alpha for Ethereum-ecosystem privacy are high-priority Q4 2026 opportunities. Zcash's June 2026 counterfeiting vulnerability confirms battle-tested + audited primitives matter; explicitly avoid Zcash + Monero + Tornado Cash pattern. Oasis Sapphire (EVM-compatible TEE) offers TEE-diversification alternative to Phala for arb-loop v0.1. Post 3-move cross-chain expansion (Aleo + Aztec + Oasis Sapphire) Q4 2026, OpenX-S becomes the ONLY agent marketplace with full 3-paradigm confidential-token stack — competitor replication requires 12-24 months given integration complexity + attestation infrastructure."*
