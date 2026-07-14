# 2026-06-29 — OpenX × Stellar ZK Integration Proposal

> Mon Jun 29 2026 session (afternoon trifecta deepening). Source-scan OpenX state + ingest 12 Stellar ZK URLs + brainstorm OpenX × Stellar ZK use cases (privacy memory + private payment + ZK-attested identity + private agent marketplace + hospital vertical EU edition with ZK PHI). Output to bd-team/research/openx/2026-06-29-stellar-zk-integration-proposal/.

## Session goal

Three deliverables, in order:

1. **Understand Stellar ZK ecosystem deeply** — what Stellar has shipped (Protocol 25 X-Ray + Protocol 26 Yardstick), what's in flight (Confidential Tokens + Privacy Pools), what tools exist (Nethermind PoC + RISC Zero verifier + UltraHonk verifier + 7 official Stellar dev skills).
2. **Brainstorm OpenX × Stellar ZK use cases** — privacy memory + private payment + ZK-attested agent identity + private agent marketplace + hospital vertical EU edition with ZK PHI compliance + others.
3. **Lock a 90-day plan** for OpenX to enter the Stellar Hacks: ZK hackathon + ship Stellar ZK integration to OpenX in Q3 2026 as a complement to existing Fhenix CoFHE + Phala TEE + x402 stack.

## Methodology

- **Source-grounded.** Every claim about Stellar ZK ties to a specific document, GitHub repo, or CAP proposal. Every claim about OpenX ties to a file in `/Users/phamdat/openx/fhe-ai-context/`.
- **AutoResearch** sweep complete on Jun 29 — 12 primary URLs fetched + 3 supplementary web searches.
- **Gstack 15-frame** (Garry Tan / Capital Flows playbook) applied to score the locked play.
- **Pre-mortem** stress-tests with 5 Tigers + 5 Paper Tigers + 5 Elephants.

## Files (read in order)

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — locked play + sprint plan + Gstack score | ~220 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | OpenX state as of Jun 29 — confirms PRD-K Buyer-Side Concierge work this morning + identifies where Stellar ZK plugs in | ~200 |
| 2 | [`02-stellar-zk-ecosystem-deep-dive.md`](./02-stellar-zk-ecosystem-deep-dive.md) | All 12 URLs synthesized — Protocol 25 X-Ray + Protocol 26 Yardstick + Privacy Pools + Confidential Tokens + ZK verifiers + Stellar Dev Skills | ~350 |
| 3 | [`03-stellar-zk-primitives-deep-dive.md`](./03-stellar-zk-primitives-deep-dive.md) | Technical depth: BN254 + Poseidon + Groth16 + RISC Zero + UltraHonk + Circom + Noir + Privacy Pools architecture | ~280 |
| 4 | [`04-openx-stellar-zk-use-cases.md`](./04-openx-stellar-zk-use-cases.md) | 5 candidate use cases brainstormed + ranked — each with architecture, code skeleton, market fit | ~380 |
| 5 | [`05-locked-prd-and-90-day-plan.md`](./05-locked-prd-and-90-day-plan.md) | PRD-L "OpenX × Stellar ZK v0.1" + 12-week sprint Jul 1 → Sep 21 + hackathon submission strategy | ~340 |
| 6 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | 15-frame scoring 41/45 → 43/45 Day-180 | ~240 |
| 7 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test | ~210 |

**Total**: ~2 220 lines across 8 markdown files.

## TL;DR sentence

> *"Stellar shipped Protocol 25 'X-Ray' in January 2026 (BN254 + Poseidon native host functions) + Protocol 26 'Yardstick' in May 2026 (9 additional BN254 functions + checked 256-bit arithmetic + SAC improvements) = the cryptographic foundation for ZK applications is now mainnet-ready. Nethermind shipped a stellar-private-payments PoC (Circom + Groth16 + Soroban; not yet audited). The Confidential Token Association (SDF + Nethermind + OpenZeppelin + Zama) is developing an open standard mapping to ERC-7984. RISC Zero verifier + UltraHonk verifier are live on testnet. Stellar Hacks: ZK hackathon (DoraHacks) is open Jun 2026 — comparable hackathons paid $25K USDC for first place. OpenX today ships Fhenix CoFHE (FHE-based privacy on Arbitrum-Sepolia) + Phala TEE (attestation) + x402 USDC (settlement) = the only marketplace combining FHE + TEE in production. Adding Stellar ZK as a third privacy paradigm (ZK-based, complementary to FHE which is encryption-during-compute) gives OpenX **3-stack privacy** (FHE + TEE + ZK) — a structural moat no competitor can match without 12-18 months of integration work. The locked play 'OpenX × Stellar ZK v0.1' (PRD-L) ships 4 sub-products in 12 weeks Jul 1 → Sep 21: (P1) ZK-Attested Privacy Memory on Stellar (Poseidon-Merkle commitments on memory chunks + RISC Zero zkVM proofs that 'agent processed memory X and produced output Y' without revealing memory contents), (P2) Private Payment Channel for x402 (ZK-extension of x402 on Stellar where amounts + counterparties are hidden via Privacy Pools), (P3) ZK-Attested Agent Identity (agents prove credentials like HIPAA BAA + Phala TEE attestation + Stellar anchor membership without revealing them via Groth16 proof), (P4) Confidential Hospital Agent EU Edition (extends Jun 25 OpenX Health v3 with ZK PHI compliance — PHI never leaves hospital VPC; ZK proof attests agent processed patient X with credential Y and produced anonymized output Z; GDPR + HIPAA + MiCA compliant by construction). Aggregate Gstack 41/45 ship-ready (with path to 43/45 by Day-180 once F4 + F10 + F14 each climb to 3/3). 12-week sprint at ~14h/week = ~168h total within Pham's 60h/week budget. Q3 weighted pipeline +$45K cash floor (Stellar Hacks ZK hackathon Q1 prize $15-25K @ 35% + SCF Q3 grant $25-50K @ 40% + EU healthcare pilot $50K MRR weighted 12% annualized + Substack #21 ad sponsor $2.5K @ 50%) = ~$45K cash floor, ~$95K with EU healthcare pilot upside. After Sep 21 ship, OpenX is the only agent marketplace where the buyer can hire an AI agent across Arbitrum (Fhenix CoFHE encrypted memory) + Phala TEE (attested inference) + Stellar Privacy Pool (ZK-shielded payment + identity) in a single click — and the only marketplace whose hospital vertical is compliant with HIPAA + GDPR + MiCA simultaneously by cryptographic construction, not policy."*

## Forward references

- **Builds on**: [`research/openx/2026-06-29-non-tech-buyer-flow-upgrade/`](../2026-06-29-non-tech-buyer-flow-upgrade/) — PRD-K Buyer-Side Concierge v1 (same-day morning session, 5-persona drop-off 74% → 11%)
- **Builds on**: [`research/openx/2026-06-25-hospital-ai-vertical-proposal/`](../2026-06-25-hospital-ai-vertical-proposal/) — OpenX Health v3 services firm proposal (12-week AI Makeover methodology)
- **Builds on**: [`research/openx/2026-06-10-venice-privacy-ai-integration/`](../2026-06-10-venice-privacy-ai-integration/) — Venice × OpenX privacy-AI integration v0.27 (4-tier privacy stack)
- **Cross-product**: [`research/xrpl/2026-06-29-daily/`](../../xrpl/2026-06-29-daily/) — Ripple MiCA EU unlock T-2 to Jul 1 (cross-link via EU healthcare pilot)
- **Cross-product**: [`research/n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/) — paid-mcp.phamnim.dev Multi-Marketplace Federator + Stellar Anchor adapter

## Day-1 action (Mon Jun 29 PM / Tue Jun 30)

If only one thing gets done: **register for Stellar Hacks: ZK hackathon on DoraHacks today** (Jun 29). Other Stellar Hacks events have averaged 100-200 builders + 4-week sprint window + $25K USDC first place. Registering today locks Pham's submission slot.

Full Day-1 list (~3h):
1. **Register for Stellar Hacks: ZK on DoraHacks** (30 min) — verify deadline, prize pool, tracks
2. **Install Stellar Dev Skill** (15 min) — `npx skills add https://github.com/stellar/stellar-dev-skill`
3. **Clone Nethermind stellar-private-payments PoC** (30 min) — review architecture, run locally
4. **Draft PRD-L scaffold** at `payment/openx/docs/prd/PRD-L-stellar-zk-integration.md` (60 min)
5. **DM @StellarOrg + @Nethermind ZK team + Confidential Token Association** (15 min) — request partnership intro
6. **Update bd-team workspace README** with this session row + locked sentence (15 min)
