# 00 — TL;DR — PRD-M OpenX-S Stellar-Native v1.0

> One-screen executive summary. Read this first; deep-dive into numbered files only on the topics that change your decision.

## The proposal in one paragraph

**Build a Stellar-native sister product to existing OpenX — OpenX-S — that scores Gstack 43/45 today (vs PRD-L hybrid's 41/45) because single-chain DX, empty Stellar agent marketplace space, and native MiCA-compliant fiat onramp via MoneyGram + Ripple Payments together unlock regulated verticals (hospital, legal, finance) + non-tech fiat-first buyers + EU/LatAm corridors that the EVM-native existing OpenX structurally cannot reach. Ship BOTH products in parallel (Path A fork) over 12 weeks Jul 1 → Sep 21 — existing OpenX continues serving EVM-native + AgentKit-migration cohort, OpenX-S opens the regulated/EU/LatAm verticals.**

## The Gstack delta — why OpenX-S scores higher

| Frame | PRD-L hybrid | OpenX-S | Why different |
|---|:-:|:-:|---|
| F4 Leader pre-launch | 2/3 | **3/3** ✅ | Stellar agent marketplace is **empty space** (no Toku, AgentCash, BlockRun, Coinbase x402, Stripe Agentic on Stellar) — first-mover clean |
| F10 Convenience moat | 2/3 | **3/3** ✅ | Single chain DX. Buyer never sees Arbitrum, only Stellar wallet. Native fiat onramp via MoneyGram 500K retail + 60M users. MiCA-compliant by default. |
| F14 Rebalancing distribution | 2/3 | 2/3 (→ 3/3 Day-180) | Stellar has 4-5 stablecoins (USDC + EURC + MGUSD + YLDS + RLUSD via Wormhole NTT); path to 3/3 with 3 active rails |
| **Aggregate** | **41/45** | **44/45 today, 45/45 Day-180** | **+3 to +4 points** |

**Path to 45/45 by Day-180**: F14 → 3/3 once 3 Stellar stablecoins active with ≥20% volume share each.

## The 6 sub-products

### OS-1 — Stellar-Native Marketplace Core (W1-W3, ~30h)

Soroban smart contracts replace existing OpenX Arbitrum marketplace logic. 4 contracts: `agent-registry.soroban.rs` (agent listing + KYA) + `paywall-router.soroban.rs` (x402 routing on Stellar) + `paid-call-ledger.soroban.rs` (revenue tracking) + `agent-runtime-tokens.soroban.rs` (token issuance). Stack: Soroban Rust + Stellar Wallets Kit + Freighter / passkey + OpenZeppelin Stellar audited libraries + Scaffold Stellar template.

### OS-2 — Stellar Anchor + MoneyGram Fiat Onramp (W4-W6, ~20h)

Native fiat onramp via Stellar Anchor network. Buyer NEVER touches a crypto exchange. Components: SEP-24 anchor adapter + MoneyGram MGUSD adapter (live Jun 2 2026) + Coinflow Stellar adapter (alternative provider) + fiat-bridge router. **Buyer in Berlin clicks "hire agent for $50" → MoneyGram SEP-24 deposit → pays €45 SEPA/Apple Pay/card → receives 50 USDC on Stellar → pays agent → 5-minute end-to-end.**

### OS-3 — Stellar ZK Privacy Stack (W7-W9, ~30h)

Combines hybrid PRD-L's P1+P2+P3 into single Stellar-native primitive. 3 components: Privacy Pool contract (Nethermind fork) + RISC Zero zkVM memory attestation circuit (Rust) + Circom credential bundle verifier. Shared verifier registry contract. **This is the Stellar Hacks: ZK hackathon submission target.**

### OS-4 — Confidential Listings & Bidding (W10, ~15h)

Apply Confidential Token Association standard (ERC-7984-on-Stellar) to agent listings. Encrypted agent prices + confidential buyer bids + clear matching at confidential-cleared price. **Use case**: hospital procurement where pricing is sensitive. Risk: depends on standard timing.

### OS-5 — EU Hospital Vertical Stellar Native (W11, ~20h)

Extends Jun 25 OpenX Health v3 services firm proposal to Stellar-native + Ripple Payments EU rail. Clinic onboards via 12-week AI Makeover (per Jun 25 v3) + ZK PHI attestation + GDPR Article 30 audit export. **Differentiator vs PRD-L P4**: single chain = single audit surface = cleaner GDPR + HIPAA + MiCA story.

### OS-6 — Coexistence Bridge with OpenX Arbitrum (W12, ~15h)

Migration guide + optional cross-product bridge + release notes. **Recommended Path A**: ship both products in parallel; same brand, different ICPs. OpenX (Arbitrum) continues for EVM-native + AgentKit-migration cohort. OpenX-S opens regulated/EU/LatAm verticals.

## The 3-path strategic decision

| Path | What | Pros | Cons | Recommendation |
|---|---|---|---|---|
| **A — Fork (sister product)** | Both products live in parallel; same brand; different ICPs | • Preserves PRD-K K1-K4 shipped today + PRD-G + PRD-H<br>• 2 distinct ICPs justify 2 products<br>• Cross-product synergies | • 2 codebases to maintain<br>• Pham bandwidth split | **✅ RECOMMENDED** |
| B — Migrate | Existing OpenX deprecated; users migrate to OpenX-S | • Single codebase<br>• Cleanest Gstack 44/45 narrative | • Loses today's PRD-K work + Fhenix + Phala investment | NO |
| C — Coexist (separate brands) | Two separate brands | • Each brand independent | • Brand fragmentation; duplicate marketing | NO |

**Path A recommended.** Combined Pham bandwidth ~23h/week across both products (within 60h/week cap with bd-team Studio agent-OS reducing solo dependency).

## 12-week sprint calendar (compressed; full in §6)

| Week | Theme | Hours |
|---|---|---|
| **W1** (Jul 1-7) | OS-1 kickoff: Soroban marketplace contracts | ~10h |
| **W2** (Jul 8-14) | OS-1 dev: agent-registry + paywall-router | ~10h |
| **W3** (Jul 15-21) | OS-1 smoke + W3 ship gate | ~10h |
| **W4** (Jul 22-28) | OS-2 kickoff: SEP-24 anchor adapter | ~8h |
| **W5** (Jul 29 — Aug 4) | OS-2 dev: MoneyGram + Coinflow Stellar | ~8h |
| **W6** (Aug 5-11) | OS-2 smoke + W6 ship gate | ~4h |
| **W7** (Aug 12-18) | OS-3 kickoff: Privacy Pool + RISC Zero | ~10h |
| **W8** (Aug 19-25) | OS-3 dev: Credential bundle + verifier | ~10h |
| **W9** (Aug 26 — Sep 1) | OS-3 smoke + **Stellar Hacks: ZK hackathon submission** | ~10h |
| **W10** (Sep 2-8) | OS-4 dev: Confidential Listings (if standard ready) | ~15h |
| **W11** (Sep 9-15) | OS-5 dev: EU Hospital + Ripple Payments rail | ~20h |
| **W12** (Sep 16-21) | OS-6 + mainnet ship + Substack #21 + SCF Q3 grant | ~15h |

**Total: ~130h over 12 weeks = ~11h/week.** Within Pham's budget after PRD-L work overlap (much of OS-3 reuses PRD-L P1+P2+P3 work).

## Day-30 / 60 / 90 KPIs

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 21) |
|---|---|---|---|
| Sub-products shipped | OS-1 only | OS-1 + OS-2 + OS-3 | OS-1 + OS-2 + OS-3 + OS-4 + OS-5 + OS-6 |
| Stellar testnet round-trips | 10 | 100 | 1 000 |
| Stellar mainnet round-trips | 0 | 5 | 50 |
| Stellar Hacks: ZK hackathon | Submitted (if W3-W4 deadline) | (W9 if W7-W9 deadline) | **Prize won OR runner-up** target |
| SCF Q3 grant | Pre-submission discussion | Applied | **Awarded $25-50K** target |
| EU clinic pilot LOIs | 0 | 1 | **2-3 target** |
| Stellar Anchor partnerships | 1 conversation open | 3 | 5 |
| OpenX-S MAU (Day-90 marketplace launch) | – | 50 | 500 |
| Substack #21 launch | Drafted | Review | **Published** |
| Q3 weighted pipeline | $15K | $40K | **$60-120K** |

## Gstack 15-frame — 43/45 today, 45/45 Day-180 (workspace 2nd-tier ship-ready; +2 vs PRD-L hybrid)

- **13 frames at 3/3** (F2 + F3 + F4 + F5 + F6 + F7 + F8 + F9 + F10 + F11 + F12 + F13 + F15)
- **2 frames at 2/3** today (F1 cash flow capped by volume; F14 rebalancing has Stellar concentration)
- **F1** climbs to 3/3 with 2-3 EU clinic pilots at $25-50K/mo
- **F14** climbs to 3/3 with 3 Stellar stablecoins active (USDC + MGUSD + RLUSD via Wormhole NTT)

**Path to 45/45 by Day-180** requires both F1 → 3/3 and F14 → 3/3 (achievable per the 12-week sprint outcome).

## Pre-mortem (5 Tigers — full in §8)

| # | Failure mode | Likelihood | Impact | Mitigation |
|---|---|:-:|:-:|---|
| T1 | Soroban contract bugs cause loss of funds | Med | High | OpenZeppelin Stellar libraries + W11 audit before mainnet |
| T2 | Stellar AI agent demand too small Day-90 | High | Med | Regulated verticals have higher per-customer revenue; 3-5 customers @ $25-50K/mo = $250K/mo MRR |
| T3 | Pham bandwidth split OpenX + OpenX-S | High | Med | Cross-product synergies (OS-3 reuses PRD-L P1+P2+P3); bd-team Studio agent-OS reduces solo dependency |
| T4 | Confidential Token Association standard slips | Med | Low | OS-4 W10; defer to v1.1 Q4 if standard slips |
| T5 | MoneyGram Anchor partnership too slow | Med | Med | 5+ alternative Stellar anchors (Settle Network, AnchorUSD, BlockFi); MoneyGram preferred, not required |

**Weighted risk: 5.55/15 — within 6/15 ship-it threshold.**

## 12-mo realistic ARR target

| Source | Estimate |
|---|---|
| 3-5 EU clinic pilots × $25-50K/mo | $1.5M-$3M ARR |
| Stellar Anchor partnership (MoneyGram MGUSD off-ramp) | in-kind partnership credit |
| Premium tier paid calls (50× pricing on private tier) | $200-500K ARR Day-180 |
| SCF Q3 grant + Stellar Hacks ZK prize | one-time $50-100K |
| Substack ad revenue + Vietnamese tutorial sponsorship | $5-15K/yr |
| **Combined 12-mo realistic** | **$1M-$3M ARR** |

## Today's action (Day-1 = Mon Jun 29 PM / Tue Jun 30 — ~4h)

If only one thing gets done: **lock the strategic decision** Path A / B / C. Recommendation: **Path A fork**.

Full Day-1 list:
1. Lock decision Path A / B / C (30 min)
2. Register for Stellar Hacks: ZK hackathon on DoraHacks (30 min)
3. Install Stellar Dev Skill + kaankacar/stellar-build (15 min)
4. Clone Nethermind PoCs (30 min)
5. Reserve `openx-s.com` domain + GitHub repo (30 min)
6. Draft PRD-M scaffold at `payment/openx-s/docs/prd/PRD-M-stellar-native-marketplace.md` (90 min)
7. DM Stellar SDF DevRel + Confidential Token Association + Ripple Payments EU (15 min)
8. Update bd-team workspace README (15 min)

## Forward references

- The Gstack review of PRD-L baseline: [`02-gstack-review-prd-l-baseline.md`](./02-gstack-review-prd-l-baseline.md)
- Architecture deep dive: [`03-stellar-native-architecture.md`](./03-stellar-native-architecture.md)
- 6 sub-products detailed: [`04-six-sub-products-detail.md`](./04-six-sub-products-detail.md)
- The dimension-by-dimension comparison: [`05-comparison-prd-l-vs-prd-m.md`](./05-comparison-prd-l-vs-prd-m.md)
- The 12-week sprint plan: [`06-locked-prd-and-90-day-plan.md`](./06-locked-prd-and-90-day-plan.md)
