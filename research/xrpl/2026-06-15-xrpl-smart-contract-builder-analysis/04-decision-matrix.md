# 04 — Decision Matrix (Where to Invest Engineering Effort)

> Combines Gstack score + product fit + effort + market timing. Output: ranked priorities for next 90 days.

## The decision matrix

| Surface | Gstack | Product fit | Effort | Timing | Priority |
|---|---|---|---|---|---|
| **S1 — Native Amendments** | **44/45** | Sunk-cost (n-payment 41K LOC) + xrpl-builder 23 tools | 30h v0.26 MPT module | Sep 7 ship locked | 🔴 **Top — already shipping** |
| **S5 — Smart Accounts** | **42/45** | Sunk-cost (n-payment 84K LOC Flare) | 30h v0.27 FCC adapter | Q3 2026 (FCC mainnet) | 🔴 **Top — locked window** |
| **S4 — EVM Sidechain** | 35/45 | New deployment | 20h reference contracts | Anytime; ride-along to arb-loop | 🟡 **Mid — fastest win** |
| **S2 — XLS-0101 ContractCall** | 37/45 | New deployment | 30-40h pioneer effort | Wait for ecosystem signal | 🟢 **Watch — defer 90d** |
| **S3 — Xahau Hooks** | 33/45 | Marginal fit | 25h | No timing pressure | 🟢 **Defer to 2027** |

## The 90-day plan

### Days 1-30 (Jul 2026) — S1 + S5 maximization

**S1 actions**:
- Submit n-payment Flare integration to FAssets Incentive Program (S5-related but uses S1 + S5 combo)
- Author XLS-x402 standard draft (S1-native standards authoring)
- Continue MPT v0.26 sprint preparation

**S5 actions**:
- DM Max Luck (Flare Head of Growth) + Kristaps Sprogis (@fassko)
- Vietnamese tutorial #1 covering XRPL→Flare one-flow
- Monitor FCC mainnet Q3 schedule

**S2/S3/S4 actions**:
- Add daily-research prompt monitoring for XLS-0101 dApp adoption
- No engineering work yet

### Days 31-60 (Aug 2026) — S4 deployment + arb-loop main sprint

**S4 actions**:
- Deploy `XLS-x402-EVM.sol` on XRPL EVM Sidechain testnet (~6h)
- Deploy `IterationReceipt.sol` (port from arb-loop Arbitrum) (~6h)
- Smoke-test cross-chain flow: arb-loop iteration → XRPL EVM bridge → IBC to XRPL mainnet (~8h)

**Total S4 effort**: ~20h spread across 30 days = ~0.7h/day

### Days 61-90 (Sep 2026) — S5 v0.27 FCC + S1 v0.26 MPT ship

**S5 actions** (Sep 1-7):
- Ship `n-payment/src/flare/fcc.ts` adapter
- TEE attestation verification helper
- Reference deployment + Substack post

**S1 actions** (Sep 7):
- Ship n-payment v0.26 with `src/xrpl/mpt.ts`

**S2/S3 actions**:
- Reassess XLS-0101 ecosystem; if 5+ dApps shipping, write port guide
- Reassess Xahau Hooks adoption; if community grows, ship 1 reference hook

## The 180-day plan (if S1 + S4 + S5 land)

**Day 90 → 180**:
- S2 ramps: write `XLS-x402-ContractCall.md` reference + first n-payment dApp ContractCall
- S3 ramps: 1 reference Xahau hook + Tequ relationship deepens
- Cross-surface composability demo: 1 user journey crossing all 5 surfaces

## ROI per surface

| Surface | Effort Day-90 | Pipeline Day-90 | $/hour ROI |
|---|---|---|---|
| S1 (MPT v0.26) | 30h | $50K-$200K weighted | $1.7K-$6.7K/h |
| S5 (FCC v0.27) | 30h | $50K-$200K weighted | $1.7K-$6.7K/h |
| S4 (EVM ref deploy) | 20h | $10K-$50K weighted (cross-product) | $500-$2.5K/h |
| S2 (monitoring + 1 ref) | 10h | $5K-$25K weighted (early adopter) | $500-$2.5K/h |
| S3 (deferred) | 0h | $0 | – |

**Top-ROI moves**: S1 + S5. Both have massive sunk-cost compounding effects (production code already shipped) + clear funding windows (FAssets Incentive closes Jul 2026 + DTCC tokenization Jul/Oct 2026).

## The priority ranking — final answer

| Rank | Action | Surface | Effort | Window |
|---|---|---|---|---|
| **1** | Ship n-payment v0.26 MPT module | S1 | 30h | Sep 1-7 |
| **2** | Ship n-payment v0.27 FCC adapter | S5 | 30h | Q3 2026 |
| **3** | Deploy reference Solidity on XRPL EVM Sidechain | S4 | 20h | Aug 2026 |
| **4** | Author XLS-x402 standard | S1 + S2 | 12h spec | 90d |
| **5** | Monitor XLS-0101 ecosystem weekly | S2 | 2h/week | Continuous |
| **6** | Vietnamese tutorial #1 (S1-S5 overview) | All | 6h | Mon Jun 22 |
| **7** | DM Max Luck + Kristaps Sprogis | S5 | 1h | This week |
| **8** | Reassess Xahau Hooks Q4 2026 | S3 | 2h decision call | Q4 2026 |

## Anti-decisions (what we explicitly do NOT do)

- ❌ **Do not ship full Solidity dApp on S4 just because EVM exists** — the moat is XRPL liquidity, not the VM. Reference contracts only.
- ❌ **Do not ship Xahau hook unless community engagement is real** — separate chain, separate audience, marginal ROI.
- ❌ **Do not write XLS-0101 ContractCall before 5+ dApps ship** — pioneer effort risk; better to follow first 5 examples.
- ❌ **Do not split engineering attention across all 5 surfaces evenly** — concentration on S1 + S5 wins; the others are optional add-ons.

## The synthesis

> *"The 5-surface XRPL programmability stack is XRPL's structural moat. We focus engineering on S1 + S5 (Gstack 44/45 + 42/45) because we already ship there. We add S4 reference deployment (Aug 2026, 20h) to capture EVM crossover. We monitor S2 for ecosystem signal. We defer S3 to 2027. Aggregate Gstack of our XRPL stack rises from 44/45 today to 45/45 by Day-90 once S4 reference + S5 FCC + S1 MPT all land."*

This is the answer to **"how do builders build smart contracts on XRPL?"** — they pick the right surface for the right job. We pick S1 + S5 today, S4 + S2 over the next 90 days, S3 only if the data justifies it later.
