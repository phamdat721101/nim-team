# 02 — Stellar ZK Ecosystem Deep Dive (12 URLs synthesized)

> All 12 Stellar ZK URLs requested + 3 supplementary web searches. Synthesized for AI agents, BD operators, and engineers. Every claim ties to a source.

## 1. Strategic context — Stellar's privacy thesis (CPO Tomer Weller, Meridian 2025)

At Stellar Meridian 2025, SDF Chief Product Officer Tomer Weller outlined the long-term privacy strategy ([video](https://www.youtube.com/watch?v=j36W1LUGGrs)). Core thesis:

> *"Stellar is a public blockchain: every transaction is recorded onchain and visible to anyone. This transparency enables permissionless validation, but many real-world use cases — payroll, institutional settlement, everyday payments — require transaction privacy. To support use cases like these, the Stellar community is building configurable, compliance-ready privacy tools."*

(Source: [Privacy on Stellar](https://developers.stellar.org/docs/build/apps/privacy) — official docs)

Stellar's privacy approach has **two pillars**:

| Pillar | Technology | What it hides | What it preserves |
|---|---|---|---|
| **Privacy Pools** | Circom + Groth16 + Soroban smart contracts | Amounts + counterparties (transactions between parties WITHIN the pool) | Deposit/withdraw amounts (visible at pool boundaries); ASP compliance enforced |
| **Confidential Tokens** | ERC-7984-equivalent on Soroban (Zama × OpenZeppelin partnership extended to Stellar) | Amounts only | Senders/receivers public + auditable |

## 2. The 4 Protocol Upgrades that unlocked ZK on Stellar

| Protocol | Name | Mainnet date | What it added |
|---|---|---|---|
| 22 | (none — Soroban GA) | Q1 2025 | **BLS12-381 host functions** (CAP-0059) — pairing-friendly curve with 128-bit security; enables zk-SNARKs |
| 25 | **X-Ray** | **Jan 22 2026** | **BN254 host functions** (CAP-0074) — `bn254_g1_add`, `bn254_g1_mul`, `bn254_multi_pairing_check`. Mirrors Ethereum EIP-196/197 precompiles. **Poseidon/Poseidon2 host functions** (CAP-0075) — ZK-friendly hash. Optimized for arithmetic circuits. |
| 26 | **Yardstick** | **May 6 2026** | **9 additional BN254 host functions** (CAP-0080) — BN254 multi-scalar multiplication + scalar-field arithmetic (add, sub, mul, pow, inverse) + curve-membership checks for both BLS12-381 and BN254 points. **Makes NoirLang proof verification significantly cheaper than Wasm-side implementations.** Plus: CAP-0077 freeze compromised ledger entries + CAP-0078 precise TTL control + CAP-0082 checked 256-bit integer arithmetic + CAP-0073 SAC improvements + CAP-0079 strkey + muxed account support. |
| (future) | TBD | TBD | Possible: native verifier opcodes; native circuit DSL; SDK ergonomics |

**Source**: 
- [Announcing Stellar X-Ray, Protocol 25](https://stellar.org/blog/developers/announcing-stellar-x-ray-protocol-25) (Bri Wylde, Feb 2026)
- [Stellar Yardstick, Protocol 26 upgrade guide](https://stellar.org/blog/foundation-news/stellar-yardstick-protocol-26-upgrade-guide) (SDF, Apr 2026)
- [ZK Proofs on Stellar](https://developers.stellar.org/docs/build/apps/zk) (Feb 2026)

## 3. The 6 ZK Building Blocks live on Stellar Jun 2026

### 3.1 — BN254 (CAP-0074)

**What it is**: Pairing-friendly elliptic curve over 254-bit prime field. Mirrors Ethereum's BN254/alt_bn128.

**Host functions**:
- `bn254_g1_add` — adds two G1 elliptic-curve points
- `bn254_g1_mul` — multiplies a G1 point by an integer
- `bn254_multi_pairing_check` — verifies a pairing equation over G1/G2 points
- Plus 9 additional from Protocol 26: multi-scalar multiplication + scalar arithmetic + curve-membership checks

**Why it matters**: BN254 is "the pairing-friendly elliptic curve used by most ZK applications in production today" (per [Privacy on Stellar](https://developers.stellar.org/docs/build/apps/privacy)). Existing BN254-based circuits and tooling (Ethereum-side: Groth16 + Plonk + Halo2) port to Stellar without modification.

**Where to find code**:
- [Soroban SDK BN254 documentation](https://docs.rs/soroban-sdk/latest/soroban_sdk/_migrating/v25_bn254/index.html)
- [CAP-0074 proposal](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0074.md)
- [Noir UltraHonk Soroban Verifier Contract](https://github.com/indextree/ultrahonk_soroban_contract)
- [P25 Preview examples](https://github.com/jayz22/soroban-examples/tree/p25-preview/p25-preview)

### 3.2 — Poseidon / Poseidon2 (CAP-0075)

**What it is**: Cryptographic hash function specifically designed for ZK proof systems. Optimized for arithmetic circuits over finite fields (vs SHA-256 which is expensive inside SNARKs).

**Host functions**:
- `poseidon` — computes the Poseidon hash of input field elements
- `poseidon2` — Poseidon2 variant (faster)

**Why it matters**: Poseidon is widely used for commitments, Merkle trees, and nullifiers in ZK applications. With native host functions:
- Proofs generated with fewer constraints
- Applications avoid expensive onchain reimplementation of hashing logic
- Developers maintain consistent hash logic both onchain and offchain

**Where to find code**:
- [Soroban SDK Poseidon documentation](https://docs.rs/soroban-sdk/latest/soroban_sdk/_migrating/v25_poseidon/index.html)
- [CAP-0075 proposal](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0075.md)

**Note**: Poseidon is currently being branched out as a separate Rust SDK for use in smart contracts.

### 3.3 — Privacy Pools (Buterin / Illum / Nadler / Schär / Soleimani whitepaper)

**What it is**: Smart-contract-based privacy primitive that lets users transact while optionally keeping balances, amounts, and addresses private. Compliance-aware via Association Set Providers (ASPs).

**Whitepaper**: [privacypools.com/whitepaper.pdf](https://privacypools.com/whitepaper.pdf)

**Stellar implementation (PoC)**: [NethermindEth/stellar-private-payments](https://github.com/NethermindEth/stellar-private-payments) — Circom circuits + Groth16 proofs + Stellar smart contracts. Client-side proofs in browser via WebAssembly — user secrets never leave the device.

**Components**:

| Component | Description |
|---|---|
| **Pool contract** | Manages deposits, transfers, and withdrawals |
| **Groth16 verifier** | Onchain ZK proof verification |
| **ASP membership contract** | Merkle tree of approved addresses |
| **ASP non-membership contract** | Sparse Merkle tree for exclusion proofs |

**Status**: Research prototype, NOT audited. **Do not use in production with real assets.**

**Critical for OpenX**: this is the reference implementation we extend for P2 (Private Payment Channel for x402 on Stellar).

### 3.4 — Confidential Tokens (Confidential Token Association)

**Members**: Stellar Development Foundation + Nethermind + OpenZeppelin + Zama.

**What it is**: Open standard for encryption-based onchain confidentiality compatible with existing token interfaces. Maps to Zama's **ERC-7984** ("confidential ERC-20") on the Ethereum side.

**What it hides vs reveals**:
- **Hides**: token balances + transaction amounts
- **Reveals**: sender/receiver addresses

**Status**: standard in development; Stellar implementation in progress as of Jun 2026.

**Source**: [confidentialtoken.org](https://www.confidentialtoken.org/) + [overview/demo video](https://www.youtube.com/watch?v=6NnDqVQYOHM)

**Critical for OpenX**: relevant for premium tier pricing — buyer's account-level credit balance is encrypted onchain even though buyer-agent relationship is public.

### 3.5 — RISC Zero Verifier (Groth16-on-RISC0)

**What it is**: Onchain Soroban verifier for Groth16-based proofs created with [RISC Zero zkVM](https://dev.risczero.com/). Lets developers write programs in Rust (rather than domain-specific ZK languages) and execute them verifiably.

**Repo**: [NethermindEth/stellar-risc0-verifier](https://github.com/NethermindEth/stellar-risc0-verifier)

**Article**: [Verifying RISC Zero Execution in a Stellar Smart Contract](https://stellar.org/blog/developers/risc-zero-verifier)

**Critical for OpenX**: this is what we use for P1 (ZK-Attested Privacy Memory) — write the memory-processing circuit in Rust, prove via RISC Zero zkVM, verify on Stellar.

### 3.6 — UltraHonk Verifier (Noir-on-Aztec-Barretenberg)

**What it is**: Verifier for circuits built with [Aztec's Noir language](https://noir-lang.org/docs/) and Barretenberg backend. Native host-function support (post Protocol 26) makes this significantly cheaper than Wasm-side equivalents.

**Repos**:
- [yugocabrio/rs-soroban-ultrahonk](https://github.com/yugocabrio/rs-soroban-ultrahonk) — Rust verifier
- [indextree/ultrahonk_soroban_contract](https://github.com/indextree/ultrahonk_soroban_contract) — Stellar smart contract

**Critical for OpenX**: alternative path if RISC Zero proves too heavy. UltraHonk + Noir gives smaller proofs at the cost of writing circuits in Noir DSL (vs Rust).

## 4. ZK Proofs SKILL.md — the canonical Stellar ZK methodology

Source: [skills.stellar.org/skills/zk-proofs/SKILL.md](https://skills.stellar.org/skills/zk-proofs/SKILL.md)

The official Stellar ZK skill (used by AI agents via Anthropic Skills + OpenAI Codex + Claude Code) defines the canonical methodology:

### When to use this skill
- Implementing a Groth16 (or other SNARK) verifier as a Soroban contract
- Using BLS12-381 host functions
- Planning for BN254 / Poseidon (CAP-0074/0075)
- Integrating Noir or RISC Zero proofs
- Building privacy pools, confidential tokens, or Merkle-tree-backed commitments

### Architecture patterns (3 canonical patterns)

**Pattern 1 — Verification gateway**: dedicated verifier contract for cryptographic checks. Benefits: smaller audit surface, easier upgrades, cleaner operational telemetry.

**Pattern 2 — Policy-and-proof split**: separate `Verifier` (crypto validity only) from `Policy` (business/risk/compliance) from `Application` (state transition after verifier + policy pass). Benefits: better testability, safer upgrades, clearer incident response.

**Pattern 3 — Feature flags and graceful fallback**: gate advanced paths by environment support; keep deterministic fallback behavior for unsupported environments.

### Common pitfalls (the 4 things NOT to do)

1. **Over-trusting proof payload shape** — a payload that parses isn't equivalent to a valid statement. Mitigation: validate public-input semantics + statement domain explicitly.
2. **Missing anti-replay controls** — bind proofs to session/nonce/action scope.
3. **Monolithic contract design** — keep verifier logic isolated and narrow.
4. **Hardcoded protocol assumptions** — capability-gate and verify at deployment time.

### Status-sensitive (always verify)

1. CAP status (`Accepted`/`Implemented` vs draft/awaiting decision)
2. Target network protocol/software version
3. `soroban-sdk` release support for required cryptographic host functions
4. Availability of production examples matching your proving system

### Example starting points

- [Soroban examples](https://github.com/stellar/soroban-examples)
- [Groth16 verifier example](https://github.com/stellar/soroban-examples/tree/main/groth16_verifier)

**Critical for OpenX**: this SKILL.md is what we configure Claude Code / Cursor / Kiro to use during the 12-week sprint. Install via `npx skills add https://github.com/stellar/stellar-dev-skill` (W1 Day-1 action).

## 5. Stellar Developer Skills System (the AI-native developer infrastructure)

Source: [skills.stellar.org](https://skills.stellar.org) + [developers.stellar.org/docs/build/building-with-ai](https://developers.stellar.org/docs/build/building-with-ai)

### 7 official skills (Stellar Foundation maintained)

| Skill | Coverage | URL |
|---|---|---|
| **Soroban Smart Contracts** | Write, test, secure, ship Rust smart contracts | skills.stellar.org/skills/soroban/SKILL.md |
| **Frontend & Wallets** | JS SDK + Freighter + Wallets Kit + passkey smart accounts | skills.stellar.org/skills/dapp/SKILL.md |
| **Stellar Assets & SAC** | Classic assets + trustlines + Soroban Asset Contract bridge | skills.stellar.org/skills/assets/SKILL.md |
| **RPC & Horizon APIs** | Query chain data via RPC (preferred) and Horizon (legacy) | skills.stellar.org/skills/data/SKILL.md |
| **Agent Payments (x402 + MPP)** | Charge AI agents for API calls with x402 paywalls or MPP payment channels | skills.stellar.org/skills/agentic-payments/SKILL.md |
| **ZK Proofs** | Verify Groth16 zero-knowledge proofs on Stellar using BLS12-381, BN254, and Poseidon primitives | skills.stellar.org/skills/zk-proofs/SKILL.md |
| **SEPs, CAPs & Ecosystem** | Pick the right SEP or CAP for your feature | skills.stellar.org/skills/standards/SKILL.md |

### 4 community skills

| Skill | Maintainer | Coverage |
|---|---|---|
| **OpenZeppelin Contracts** | OpenZeppelin | Scaffold Soroban project with OpenZeppelin's audited libraries |
| **DeFindex SDK** | paltalabs | Integrate DeFindex vaults on Stellar |
| **Soroswap SDK** | soroswap | Trade on Soroswap DEX from backend/bot/widget |
| **Trustless Work Escrow** | Trustless-Work | Build escrow + milestone-based payment workflows |

### kaankacar/stellar-build (the comprehensive community kit)

**Repo**: [github.com/kaankacar/stellar-build](https://github.com/kaankacar/stellar-build) — 20 stars, 3 forks.

**One-command install**: `curl -fsSL https://raw.githubusercontent.com/kaankacar/stellar-build/main/install.sh | bash`

**46 skills across full journey**:
- **Idea phase** — discover what to build on Stellar, validate against 728-project ecosystem + ~9000-repo developer activity signal
- **Planning phase** — PRD, UX design, product brief, driven by SDF DevRel personas
- **Solutioning phase** — Architecture, epics, stories, plus deep Soroban + dapp + asset knowledge
- **Implementation phase** — Story-driven dev, code review, debugging
- **Launch phase** — Devnet to mainnet deploy plus 10 SCF grant lifecycle skills
- **Learning loop** — Fully local, auto-sharpens prompts, retunes skills

**Critical for OpenX**: this is **the canonical "Stellar end-to-end" skill kit**. Pham installs Day-1 (W1) and uses throughout the 12-week sprint. The 10 SCF grant lifecycle skills become directly relevant in W11-W12 for the Q3 SCF submission.

## 6. Stellar llms.txt (the AI-friendly documentation surface)

Source: [developers.stellar.org/llms.txt](https://developers.stellar.org/llms.txt)

Stellar provides a structured `llms.txt` document optimized for LLM consumption. Plus:
- **Every documentation page is available as clean markdown by appending `.md` to the URL** (e.g. `https://developers.stellar.org/docs/build/smart-contracts/overview.md`)
- **Or send `Accept: text/markdown` request header** to any page URL
- **Full documentation as a single file**: `https://developers.stellar.org/llms-full.txt`

**Critical for OpenX**: we direct Claude Code / Cursor / Kiro to consume llms.txt during the 12-week sprint. The PRD-L drafting process uses llms.txt as the primary reference.

## 7. Stella AI Bot (Stellar's official AI assistant)

Source: [developers.stellar.org/docs/tools/developer-tools/ai-bot](https://developers.stellar.org/docs/tools/developer-tools/ai-bot)

Stella is an AI assistant trained on Stellar documentation, code examples, and community knowledge. Available via:
- Yellow icon on docs pages
- `#stella-help` channel in [Stellar Developer Discord](https://discord.gg/stellardev)

**Critical for OpenX**: use Stella for ad-hoc Stellar questions during sprint; ask for the OpenX × Stellar ZK use cases by pasting our PRD-L scaffold.

## 8. Stellar Hacks: ZK hackathon (DoraHacks)

**Source**: [DoraHacks Hackathon Newsletter Jun 2026 III](https://dorahacks.io/blog/news/dora-hackathons/) — confirms "Stellar · ZK | Jun" event listed.

**Direct URL**: `https://dorahacks.io/hackathon/stellar-hacks-zk/detail` (405-blocked from direct fetch but confirmed via search results)

**Comparable Stellar hackathon prize pools** (DoraHacks data):

| Hackathon | Year | Participants | First place prize |
|---|---|---|---|
| Stellar Build Better Hackathon | 2025 | – | $12K USDC |
| Stellar Hacks: Swaps and Vaults with PaltaLabs | 2025 | 124 builders / 27 submissions | TBD per recap |
| Stellar Hacks: Blend | 2025 | – | $6K XLM (split 3 places: $2K/$500/$200) |
| **Stellar Hacks: ZK** | **Jun-Jul 2026** | **TBD** | **likely $15-25K USDC first place** (extrapolated from comparable events) |

**Critical for OpenX**: register Day-1 (Jun 29 PM). Submission window likely 4-6 weeks. P1 (ZK-Attested Privacy Memory) is the most-natural hackathon submission target — single circuit + single verifier contract + single TS integration = shippable in W1-W3.

## 9. Cross-product ecosystem alignment

The Stellar ZK stack composes with adjacent partners:

| Adjacent partner | What they bring | Cross-product with OpenX |
|---|---|---|
| **Zama** | FHE for confidential ERC-7984 tokens | OpenX already uses Fhenix CoFHE = compatible vocabulary; pair Zama-side EVM + Stellar-side ZK |
| **OpenZeppelin** | Audited Soroban contract libraries + Confidential Token Association membership | Use OpenZeppelin Stellar libraries for Day-1 contracts; cross-list our ZK-Attested Hospital Agent in their network listings |
| **Nethermind** | stellar-private-payments + stellar-risc0-verifier PoCs | Reference impl for P1 and P2; partnership DM Day-1 |
| **MoneyGram** | Stellar anchor + retail off-ramp 500K locations + 60M users | EU healthcare pilots route off-ramp via MoneyGram Stellar Anchor |
| **Ripple Payments** | EU MiCA CASP preliminary license Jun 23 (T-2 today) — 30 EEA countries | EU healthcare clinic pilot integrates Ripple Payments rail for fiat off-ramp (cross-product with XRPL Mon Jun 29 morning session) |
| **Confidential Token Association** | Open standard development | Pham joins as community contributor (free; just attend Discord meetings) |

## 10. The 6 critical things to remember when building

From the synthesized SKILL.md + docs:

1. **BN254 verification ≠ proof generation**. BN254 host functions only do verification. Developers still generate proofs using circuits written in Noir or RISC Zero zkVM.
2. **Status-sensitive**: always verify CAP status, target network protocol version, soroban-sdk release support, available production examples.
3. **Capability A (proof verification) + Capability B (hash primitive) + Capability C (SDK ergonomics) + Capability D (cost envelope)** — don't assume all are present on all networks/environments.
4. **Anti-replay**: bind proofs to session/nonce/action scope. Persist replay guards.
5. **Domain separation**: validate public-input semantics and statement domain explicitly.
6. **Negative-path tests** for malformed/tampered inputs — Stellar's SKILL.md says this is the most-missed pattern.

## 11. Forward links

- The 5 candidate use cases combining Stellar ZK with OpenX: [`04-openx-stellar-zk-use-cases.md`](./04-openx-stellar-zk-use-cases.md)
- The technical primitives deep dive: [`03-stellar-zk-primitives-deep-dive.md`](./03-stellar-zk-primitives-deep-dive.md)
- The 12-week sprint locked plan: [`05-locked-prd-and-90-day-plan.md`](./05-locked-prd-and-90-day-plan.md)
