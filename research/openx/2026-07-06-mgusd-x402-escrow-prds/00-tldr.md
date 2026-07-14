# 00 · TL;DR — MGUSD × x402 × Trustless Budget Escrow on OpenX-S

**2-minute exec summary answering 5 red questions on one screen.**

---

## ❓ Q1: What's the ask?

Add **two composable upgrades** to OpenX-S:

- **PRD-M1** · Buyer can hire an agent by paying **MGUSD via x402 v2** — extends existing paywall-router to support any SEP-41 asset (currently USDC-only)
- **PRD-M2** · Buyer can deposit **MGUSD to a trustless Soroban budget escrow** and hire multiple agents from that single deposit — replaces per-hire wallet signature UX with single-deposit-then-many-hires flow

Both build on shipped infrastructure. Both target the MoneyGram × Stellar × 500K retail cash-out endpoint identified in this morning's deep-dive.

---

## ❓ Q2: Why now?

- 🟢 **MGUSD SEP-41 addresses ARE PUBLISHED** on both testnet + mainnet (per M0 docs) — v0.28 unblocked
- 🟢 **x402 on Stellar is LIVE** — mainnet + testnet with OpenZeppelin Relayer Facilitator; supports **any SEP-41 token**
- 🟢 **Trustless Work Soroban integration is asset-agnostic** — TW API accepts arbitrary Soroban SAC contract as asset; extending to MGUSD requires swap only, not new TW SDK
- 🟢 **OpenX-S 3-tier stack is production-ready** — Public + Private-ZK + Escrow all live on testnet with `smoke-*-e2e` tests passing
- 🟢 **Q3-Q4 competitive window** — no other agentic marketplace ships MGUSD as first-class settlement asset today; 6-12 month first-mover window

---

## ❓ Q3: What's the architecture?

**PRD-M1 flow** (buyer hires agent with MGUSD via x402):

```
Buyer wallet (Freighter/Albedo/Hana holds MGUSD)
   → POST /api/v1/<slug> with no X-PAYMENT header
   → server returns 402 + X-PAYMENT-REQUIRED (asset=MGUSD, amount=$X, payTo=platform, contract=CCWJCHDLX…)
   → buyer signs SEP-41 auth entry (Soroban InvokeContract)
   → client resubmits with X-PAYMENT header
   → OpenZeppelin Relayer x402 Facilitator verifies + settles 95/5 split on paywall-router Soroban contract
   → server delivers inference result inline
```

**PRD-M2 flow** (buyer deposits MGUSD to budget escrow, hires many agents):

```
Buyer wallet
   → sign 1 tx to deploy BudgetVault Soroban contract + deposit 100 MGUSD
   → hire agent A ($3): server checks vault balance, deducts, delivers
   → hire agent B ($5): server checks vault balance, deducts, delivers
   → hire agent C ($10): server checks vault balance, deducts, delivers
   → Buyer withdraws remainder (82 MGUSD) anytime with 1 tx
   → 4 total buyer signatures for 3 hires + deposit + withdraw
   ↔ compare to current per-hire flow: 3 hires = 3 signatures + 3 tx confirmations + wallet-context-switches
```

---

## ❓ Q4: What's shipped already vs what's new?

**Already shipped (Jul 2 2026, Stellar-openx)**:

- ✅ 3 in-house Soroban contracts on testnet: `agent-registry` + `paywall-router` + `paid-call-ledger`
- ✅ 3-tier payment: Public (paywall-router) + Private (ZK Groth16 + Nethermind Privacy Pool) + Escrow (Trustless Work API)
- ✅ USDC as sole SEP-41 settlement asset
- ✅ `escrowService.ts` (20K LOC) — full Trustless Work single-release escrow lifecycle
- ✅ `v1Public.ts` — paywall route (x402-ish, needs v2 spec compliance for MGUSD)
- ✅ `hire_escrows` table (mig 039) + `paid_calls.method = 'escrow'` (mig 040)
- ✅ Live testnet API at api.18-143-233-99.sslip.io
- ✅ Migration path: 040 already in production

**NEW this PRD package (Aug 4 – Sep 5 sprint)**:

- 🆕 **PRD-M1** (Week 1-2): asset registry table + multi-asset paywall-router + x402 v2 spec compliance + concierge asset picker + per-asset tier pricing
- 🆕 **PRD-M2** (Week 3-5): BudgetVault Soroban contract + budget deposit flow + hire-from-budget flow + refund/withdraw + budget dashboard UI + auto-topup rules
- 🆕 **2 migrations**: `041_assets_registry.sql` + `042_budget_vaults.sql`
- 🆕 **1 new Soroban contract**: `budget-vault` (Rust; ~450 LOC + 200 LOC tests)
- 🆕 **~90h engineering + 14h BD** over 5-week sprint

---

## ❓ Q5: What's the expected impact?

**Structural moat** (12-24 month first-mover window):

- 🏪 **500K retail cash-out endpoint** — no other agentic marketplace ships payment in a stablecoin that recipients can physically cash out at 500K MoneyGram locations
- ⚖️ **Regulated issuer stack** — Bridge (Stripe co, GENIUS Act-ready) + M0 contracts + Fireblocks custody = enterprise-buyer compliance posture unmatched
- 🌐 **Multichain-operator alignment** — MGUSD is the consumer-facing rail of MoneyGram's triple-chain footprint (Stellar + Tempo + Solana); our SDK ships Stellar first, Tempo/Solana as v0.29/v0.30 fast-followers

**Numeric targets**:

- **Day-30 (Oct 5)**: ≥50 MGUSD paid_calls · ≥3 external agents priced in MGUSD · ≥5 BudgetVault deposits · 0 P0 incidents
- **Day-90 (Dec 5)**: ≥500 MGUSD paid_calls · ≥$5K MGUSD volume · ≥25 BudgetVault deposits · ≥3 EU clinic SMB pilots
- **Q3-Q4 weighted EV**: **+$25K floor** (SCF #45 grant $15K @ 40% + MoneyGram/Bridge BD $10K @ 30% + EU-hospital SMB pilot $50K MRR @ 15% annualized + Substack #18 ad multiplier $2K)

---

## 🎯 The 3 killer implications

**KILLER 1 — OpenX-S becomes the first agentic marketplace whose hires can physically cash out at 500K retail locations.** No other marketplace has a stablecoin recipient can convert to local currency without a US bank account.

**KILLER 2 — BudgetVault turns per-hire UX friction into single-deposit-then-many-hires flow.** 3 hires = 4 total wallet signatures (deploy+deposit+3 hires deducted server-side) instead of 3 hires = 3 signatures + 3 wallet context switches. This is the enterprise unlock — SMB owners running 10-50 agent hires/month gain "prepaid credit-card" UX.

**KILLER 3 — SEP-41 asset registry unlocks any Stellar-native stablecoin as settlement asset.** MGUSD today. OUSD (Open USD, launching Q3-Q4 on Stellar) next. EURC + YLDS + future issuer-grade stablecoins on Stellar all become drop-in additions to the registry. **Structural extensibility beyond MGUSD.**

---

## 📊 Sprint arithmetic

- **Total effort**: ~104h Pham time (90h engineering + 14h BD/comms) over 5 weeks Mon Aug 4 – Fri Sep 5
- **Weekly cadence**: ~20h/week within 60h/week cap, alongside Flare Sep 1-7 sprint + n-payment v0.28 Sep 8-21 sprint
- **Rollback**: `FEATURE_OPENX_S_MGUSD=false` master flag + 6 cascading sub-flags = byte-identical revert in <30s per flag
- **Migrations**: 2 (041 + 042) — both additive; no destructive schema changes
- **Contracts**: 1 new Soroban (`budget-vault`) + 2 modified (`paywall-router`, `paid-call-ledger` — add asset parameter)

---

## 🎯 Day-1 kickoff (Mon Jul 7, ~1h)

1. **09:00 UTC** — Verify MGUSD testnet contract addresses on Stellar Expert (M0 canonical docs)
2. **09:15 UTC** — DM Anthony Soohoo (MoneyGram CEO) + Luke Tuttle (CPTO) via LinkedIn — 1-liner announcing OpenX-S PRD-M1+M2 shipping Aug 4 - Sep 5; ask if any BD interest in demo at Meridian 2026 Lisbon
3. **09:30 UTC** — DM M0 team via docs.m0.org contact form — introduce OpenX-S as agent-marketplace consumer of MGUSD; ask for testnet TMGUSD faucet access + roadmap questions
4. **10:00 UTC** — Draft SCF #45 grant application referencing PRD-M1+M2 as OpenX-S v0.30 sprint scope
5. **11:00 UTC** — Cross-link this PRD package to workspace README + INDEX

---

## 🔒 Locked one-liner

*"MGUSD SEP-41 contracts went live on Stellar Jun 2 2026 (testnet SAC = CCWJCHDLX…7HM · mainnet SAC = CDK2LDSY…WCJA). OpenX-S ships a Stellar-native 3-tier payment stack today (Public + Private-ZK + Escrow), all USDC-only. This PRD package adds MGUSD as a first-class SEP-41 settlement asset via x402 v2 (PRD-M1, 2 weeks) + a Soroban BudgetVault for deposit-once-hire-many UX (PRD-M2, 3 weeks). Combined 5-week sprint Aug 4 – Sep 5 at ~104h Pham time (within 60h/week cap). Q3-Q4 weighted EV +$25K floor. Structural moat: 500K MoneyGram retail cash-out endpoint + regulated Bridge/M0/Fireblocks issuer stack + BudgetVault deposit-once UX enterprise unlock."*

---

**Next:** [`01-source-code-and-market-context.md`](./01-source-code-and-market-context.md) — source re-scan + MGUSD contract verification + x402 v2 spec.
