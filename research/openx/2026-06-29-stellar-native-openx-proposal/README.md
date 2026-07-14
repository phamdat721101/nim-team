# 2026-06-29 — OpenX-S: Stellar-Native AI Agent Marketplace v1.0 Proposal (PRD-M)

> Mon Jun 29 2026 session (afternoon — fifth session of the Mon Jun 29 quadrifecta+1). Gstack review of PRD-L hybrid (41/45 verified) + propose **PRD-M OpenX-S Stellar-native v1.0 (44/45)** as a sister product to existing OpenX (Arbitrum). 12-week sprint Jul 1 → Sep 21. 6 sub-products OS-1 to OS-6.

## Session goal

Three deliverables, in order:

1. **Gstack review/verify of PRD-L hybrid** (41/45 today, 43/45 Day-180) — confirm the 3 frames at 2/3 and identify whether a Stellar-native alternative scores higher.
2. **Propose PRD-M OpenX-S Stellar-native** — sister product to existing OpenX. Soroban marketplace + Stellar Anchor fiat onramp + ZK Privacy Stack + Confidential Listings + EU Hospital. **Score: 44/45 today, 45/45 Day-180** (3 points higher than PRD-L hybrid).
3. **Make the strategic decision: fork vs migrate vs coexist** — recommend **Path A fork** preserving existing OpenX + adding OpenX-S as sister product.

## Methodology

- **Gstack 15-frame** applied to BOTH PRD-L and PRD-M to make scoring directly comparable.
- **Source-grounded** — every claim about existing OpenX state ties to a file in `/Users/phamdat/openx/fhe-ai-context/`. Every claim about Stellar primitives ties to a CAP proposal or canonical docs.
- **Cross-product** — preserves the Mon Jun 29 morning trifecta (n-payment v0.30 + XRPL daily + GOAT daily) + PRD-K Buyer-Side Concierge (shipped today on existing OpenX Arbitrum) + PRD-L hybrid (this morning's afternoon session).
- **Pre-mortem** stress-tests with 5 Tigers + 5 Paper Tigers + 5 Elephants.

## Files (read in order)

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — Gstack delta + 6 sub-products + sprint plan + locked sentence | ~220 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | What we fork from existing OpenX + Stellar primitives we leverage + what we discard | ~210 |
| 2 | [`02-gstack-review-prd-l-baseline.md`](./02-gstack-review-prd-l-baseline.md) | Gstack review/verify of PRD-L hybrid (41/45); identify 3 weak frames; explain why a Stellar-native alternative might score higher | ~200 |
| 3 | [`03-stellar-native-architecture.md`](./03-stellar-native-architecture.md) | The OpenX-S architecture diagram + Soroban contracts spec + Stellar Anchor + Privacy Pool integration | ~280 |
| 4 | [`04-six-sub-products-detail.md`](./04-six-sub-products-detail.md) | OS-1 (Marketplace Core) + OS-2 (Fiat Onramp) + OS-3 (ZK Privacy Stack) + OS-4 (Confidential Listings) + OS-5 (EU Hospital) + OS-6 (Coexistence) detailed spec | ~350 |
| 5 | [`05-comparison-prd-l-vs-prd-m.md`](./05-comparison-prd-l-vs-prd-m.md) | Dimension-by-dimension comparison (14 dims); recommend Path A fork + ship BOTH | ~220 |
| 6 | [`06-locked-prd-and-90-day-plan.md`](./06-locked-prd-and-90-day-plan.md) | 12-week sprint Jul 1 → Sep 21 (W1-W12) + cross-product coordination with PRD-L + PRD-K | ~280 |
| 7 | [`07-gstack-15-frame-scoring.md`](./07-gstack-15-frame-scoring.md) | 15-frame scoring 44/45 today → 45/45 Day-180 (vs PRD-L 41 → 43) | ~240 |
| 8 | [`08-pre-mortem.md`](./08-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test (weighted risk 5.55/15 — within ship-it threshold) | ~220 |

**Total**: ~2 220 lines across 9 markdown files.

## TL;DR sentence

> *"OpenX-S v1.0 is the only AI agent marketplace built entirely on the Stellar network. Soroban smart contracts replace the existing Arbitrum-based OpenX marketplace logic. Buyers onramp fiat via MoneyGram + Stellar Anchor (500K retail locations + 60M users) and hire AI agents in USDC/MGUSD/EURC/RLUSD without ever touching another chain. Privacy is ZK-native from Day-1: Stellar Privacy Pool (Nethermind PoC extended) hides amounts/counterparties + RISC Zero zkVM proves agent processed memory correctly + Confidential Tokens (Confidential Token Association open standard) encrypt listing prices. EU hospital vertical is MiCA-compliant by default via Ripple Payments preliminary CASP license (30 EEA countries unlocked Jun 23). Gstack 44/45 today — 3 points higher than PRD-L hybrid — because F4 leader pre-launch (Stellar agent marketplace is empty space; first-mover clean), F10 convenience moat (single-chain DX, native fiat onramp, MiCA-compliant by default), and tie or better on every other frame. Sister product to existing OpenX (Arbitrum + Fhenix CoFHE + Phala TEE); same brand, same Pham, different chain target, different ICP. OpenX serves EVM-native + AgentKit-migration cohort (T-155 days to OpenAI sunset Nov 30); OpenX-S serves regulated verticals (hospital + legal + finance) + non-tech fiat-first buyers + EU/LatAm corridors. 6 sub-products in 12-week sprint Jul 1 → Sep 21: OS-1 Marketplace Core (W1-W3) + OS-2 Stellar Anchor Fiat Onramp (W4-W6) + OS-3 ZK Privacy Stack (W7-W9) + OS-4 Confidential Listings (W10) + OS-5 EU Hospital Vertical (W11) + OS-6 Coexistence Bridge (W12). ~130h Pham over 12 weeks = ~11h/week. Stellar Hacks: ZK hackathon submission target is OS-3. SCF Q3 grant target $25-50K. 12-mo realistic ARR $1M-$3M with 3-5 EU clinic pilots × $25-50K/mo + Stellar Anchor partnership in-kind. Pre-mortem weighted risk 5.55/15 — within ship-it threshold. The recommended decision is Path A fork: ship BOTH products in parallel (OpenX continues serving EVM-native cohort; OpenX-S opens regulated/EU/LatAm verticals). Combined Pham bandwidth ~23h/week across both products, within 60h/week cap."*

## Cross-references

- **Builds on**: [`research/openx/2026-06-29-stellar-zk-integration-proposal/`](../2026-06-29-stellar-zk-integration-proposal/) — PRD-L hybrid (this morning's session — provides Gstack baseline)
- **Builds on**: [`research/openx/2026-06-29-non-tech-buyer-flow-upgrade/`](../2026-06-29-non-tech-buyer-flow-upgrade/) — PRD-K Buyer-Side Concierge (shipped today on existing OpenX)
- **Builds on**: [`research/openx/2026-06-25-hospital-ai-vertical-proposal/`](../2026-06-25-hospital-ai-vertical-proposal/) — OpenX Health v3 services firm proposal (extended to EU edition in OS-5)
- **Cross-product**: [`research/n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/) — paid-mcp.phamnim.dev Multi-Marketplace Federator lists BOTH OpenX + OpenX-S as cross-listing targets
- **Cross-product**: [`research/xrpl/2026-06-29-daily/`](../../xrpl/2026-06-29-daily/) — Ripple MiCA EU unlock T-2 to Jul 1 (key for OS-5)
- **Cross-product**: [`research/stellar/`](../../stellar/) — daily briefings + MGUSD modular stack + Stellar Hacks: ZK hackathon target

## Day-1 action (Mon Jun 29 PM / Tue Jun 30)

If only one thing gets done: **make the strategic decision** — fork (Path A) vs migrate (Path B) vs coexist (Path C). Recommendation: **Path A fork**. Lock this BEFORE registering for Stellar Hacks: ZK hackathon (different submission strategy depending on decision).

Full Day-1 list (~4h):
1. **Lock strategic decision** Path A / B / C (30 min discussion + decision)
2. **Register for Stellar Hacks: ZK on DoraHacks** (30 min) — submission = OS-3 for OpenX-S if Path A
3. **Install Stellar Dev Skill + kaankacar/stellar-build** (15 min)
4. **Clone Nethermind stellar-private-payments + stellar-risc0-verifier** (30 min)
5. **Reserve `openx-s.com` domain + GitHub repo `phamdat721701/openx-s`** (30 min)
6. **Draft PRD-M scaffold** at `payment/openx-s/docs/prd/PRD-M-stellar-native-marketplace.md` (90 min)
7. **DM @StellarOrg DevRel + Confidential Token Association + Ripple Payments EU team** (15 min)
8. **Update bd-team workspace README** with this session row + locked sentence (15 min)
