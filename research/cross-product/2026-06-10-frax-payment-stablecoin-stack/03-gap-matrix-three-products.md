# 03 — Gap Matrix: What Frax Lets Our Three Products Do That They Can't Today

**Generated:** 2026-06-10
**Method:** Walk every Frax primitive (file 02) against the current capability of each product (n-payment v0.25-trajectory + Kinetic + OpenX). One row per (primitive × product) cell. Score each as **closed / partial / open gap**.

---

## Reading the matrix

- **Closed** ✅ = the product already does this (sometimes via a different stable; integration is incremental)
- **Partial** 🟡 = the product has the building blocks but no wiring for Frax specifically
- **Open** ❌ = no equivalent capability today; net new

Cells marked **(★)** = the highest-leverage gaps, used to construct the top plays in file 05.

---

## Matrix

| Frax primitive | n-payment (v0.25 in Jul) | Kinetic (Somnia v2 + Prophecy bridge) | OpenX (marketplace v1 GA Day-30) |
|---|---|---|---|
| **frxUSD as a payable asset on x402** | ❌ Open. ChainKey list has 27 chains × 14 protocols × 7 stablecoin brands; frxUSD = brand #8, would need `frxusd-exact` or new x402 sub-protocol entry. | ❌ Open. `goat_payment.py`, `x402_payment.py`, `somnia_payment.py` all hard-code USDC-class assets; frxUSD = new settlement asset. | ❌ Open. `payRouter.ts` + `fherc20Adapter.ts` route Stripe + 7 crypto rails; frxUSD = rail #9. |
| **sfrxUSD as agent treasury yield wrapper** ★ | 🟡 Partial. v0.23 ships an iUSD/Echelon self-funding loop; same pattern, swap the venue. ~6h migration. | 🟡 Partial. `vault_advisor.py` is a Bedrock LP advisor; can recommend sfrxUSD vaults to its users. ~10h to plumb. | ❌ Open. OpenX seller earnings sit in a Postgres ledger pre-withdrawal; no yield-bearing wrap today. |
| **Aave V4 yield-streaming-on-LP** ★ | ❌ Open. We have an `aave/` module (gho.ts, vault.ts, yield.ts) but it's Aave V3 + GHO. Aave V4 hub-and-spoke + frxUSD = new code. | ❌ Open. Kinetic settlement holds funds in `SessionVault.sol` for ~1-3h; this is *the* place to insert sfrxUSD as the holding asset. | ❌ Open. Same as Kinetic — seller payouts sit for 7-14d in our settlement Postgres rows; perfect candidate for sfrxUSD-wrapped float. |
| **Fraxtal L2 (chainId 252) as a target chain** | ❌ Open. ChainKey list is 27 chains; +1 entry needed in `chains.ts`. EVM, op-stack — wholesale viem reuse. ~3h. | ❌ Open. `chain.py` enumerates 8 chains (Initia, Base, Goat, Somnia, etc.); +1 Fraxtal entry needed. | ❌ Open. `chains.ts` in `shared/contracts.ts` would need Fraxtal enum + viem wagmi config. |
| **FRAX as gas-on-Fraxtal token (CIP-64-style fee abstraction equivalent)** | 🟡 Partial. v0.25 Celo work just shipped fee abstraction primitive (CIP-64); the same pattern adapts to Fraxtal's predeploy model. ~6h. | ❌ Open. Kinetic backend doesn't currently target any chain that uses non-ETH gas in production. | ❌ Open. OpenX has no Fraxtal exposure today. |
| **FraxNet multi-chain account abstraction** ★ | ❌ Open. Our `payrouter/corridor.ts` does cross-chain RLUSD via Wormhole NTT; FraxNet is a *different* abstraction (account-based, OFT v2). New module needed. | n/a — Kinetic does not need cross-chain account abstraction today. | 🟡 Partial. OpenX has multi-chain seller wallets (Sui + EVM). FraxNet bridge would compose with the seller-payout flow. |
| **20+ Curve pools default-paired against frxUSD** | 🟡 Partial. v0.24 XRPL AMM v2 ships Curve-v1-like StableSwap routing on XRPL. The Ethereum/Curve side would extend `payrouter/corridor.ts` with a Curve-pool route. ~10h. | 🟡 Partial. Kinetic's `lp_advisory.py` + `lp_recipe.py` already recommend Curve pools; adding frxUSD pools to the corpus = data update, not code. | ❌ Open. No DEX integration today. |
| **OFT v2 transport (LayerZero)** | ✅ Closed. v0.23 already wraps LayerZero OFT for AUSD via `adapters/initia-iusd.ts`. Same primitive. | ❌ Open. | ❌ Open. |
| **Mint frxUSD from USDC via FrxUSDCustodian** ★ | 🟡 Partial. Our Stellar/Initia corridors have a similar "mint/swap to canonical asset" step. New corridor entry for FrxUSDCustodian = ~8h. | n/a | n/a (not a buyer-side primitive for the marketplace) |
| **GENIUS Act compliance signal** | ❌ Open. We do not currently surface "compliance class" of stablecoins. v0.26 could expose `compliance: 'genius'` on the asset registry. | n/a | 🟡 Partial. OpenX has KYA tier (`kya_gate.move`) for buyers; GENIUS-compliance is the merchant-side analog. |
| **Pans-and-payouts corporate treasury alignment** ★ | n/a (this is GTM, not code) | n/a | n/a (this is GTM, not code) — but the BD play is **pitch the integration to Frax DAO before Q3 investor week, then get warm-introduced to public-company partners** |
| **Frax Card consumer payment surface** | ❌ Open (out of scope for v0.26) | ❌ Open (out of scope) | 🟡 Partial. OpenX could accept Frax Card at the buyer surface (Day-90 stretch) — same pattern as Stripe Connect. |

**Cells marked ★ = the highest-leverage gaps.**

---

## Per-product summary

### n-payment

**Net-new code surface for full v0.26 frxUSD integration:**

| File | Lines | Purpose |
|---|---|---|
| `src/chains.ts` | +30 | `fraxtal-mainnet` + `fraxtal-testnet` entries |
| `src/types.ts` | +25 | `FraxConfig` interface + ProtocolType extension |
| `src/adapters/x402.ts` | +6 | USDC_EIP712 entries for Fraxtal (frxUSD signs EIP-3009?) |
| `src/frax/index.ts` | +20 | exports |
| `src/frax/client.ts` | +120 | viem-backed Fraxtal client + FRAX gas wrapper |
| `src/frax/custodian.ts` | +180 | FrxUSDCustodian mint/redeem (USDC → frxUSD path) |
| `src/frax/aave-v4-stream.ts` | +200 | Aave V4 hub-and-spoke + yield-streaming detection |
| `src/frax/sfrxusd.ts` | +150 | ERC-4626 sfrxUSD vault wrapper (mirrors aave/vault.ts pattern) |
| `src/frax/fraxnet.ts` | +130 | FraxNet account-balance reader + cross-chain mint signal |
| `src/payrouter/frax-corridor.ts` | +220 | route USDC → frxUSD via FrxUSDCustodian, route any USDC → frxUSD on any of 20+ chains via FraxNet OFT v2 |
| `src/adapters/frax-x402.ts` | +120 | x402 buyer adapter signing frxUSD authorizations on Fraxtal + Ethereum |
| `examples/frax-x402-demo.ts` | +90 | E2E demo |
| `tests/frax/*.test.ts` | +400 | unit + integration |
| **Total** | **~1 690 LOC** | net new |

Engineering estimate: **~46 hours, 9-day sprint window.** Closes 7 of 12 matrix gaps.

### Kinetic

**Net-new code surface for verdict-settlement-in-frxUSD with idle yield:**

| File | Lines | Purpose |
|---|---|---|
| `backend/app/frax_payment.py` | +220 | mirror of `goat_payment.py` / `x402_payment.py` for frxUSD x402 settlement |
| `backend/app/frax_treasury.py` | +180 | hold verdict escrow in sfrxUSD via Aave V4 between agent and seller |
| `contracts/src/FraxSettlementVault.sol` | +200 | replaces SessionVault for frxUSD-denominated rounds |
| `backend/app/vault_advisor.py` | +50 | extend Bedrock advisor to recommend sfrxUSD vault strategies |
| `backend/app/main.py` | +30 | route registration |
| `backend/app/db.py` | +40 | add `frax_yield_attribution` table for showing accrued T-bill rate |
| `tests/` | +250 | |
| **Total** | **~970 LOC** | net new |

Engineering estimate: **~18 hours, 4-day window.** Closes 4 of 12 matrix gaps. **Depends on n-payment v0.26 ship.**

### OpenX

**Net-new code surface for seller-payout-with-embedded-yield:**

| File | Lines | Purpose |
|---|---|---|
| `packages/sdk/src/payment/fraxAdapter.ts` | +180 | new payment adapter wrapping `payRouter.ts` |
| `packages/api/src/services/fraxYieldService.ts` | +220 | server-side accrual tracking on seller balances pre-withdrawal |
| `packages/sui-contracts/sources/openx_frax_payout.move` | +180 | Sui Move module for sfrxUSD-wrapped seller earnings |
| `packages/shared/migrations/027_frax_payouts.sql` | +50 | DB schema for accrued yield attribution |
| `packages/api/src/routes/sellers/withdrawWithYield.ts` | +120 | new endpoint: `POST /seller/withdraw-with-yield` |
| `packages/frontend/src/components/SellerYieldBadge.tsx` | +90 | UI badge showing accrued yield |
| `packages/frontend/src/hooks/useFraxPayoutBalance.ts` | +60 | hook |
| Tests + docs | +250 | |
| **Total** | **~1 150 LOC** | net new |

Engineering estimate: **~22 hours, 5-day window.** Closes 5 of 12 matrix gaps. **Depends on n-payment v0.26.**

---

## Aggregate

| Product | Net-new LOC | Engineering hours | Window | Gaps closed |
|---|---:|---:|---:|---:|
| n-payment v0.26 | ~1 690 | ~46 | 9 days | 7 / 12 |
| Kinetic | ~970 | ~18 | 4 days | 4 / 12 |
| OpenX | ~1 150 | ~22 | 5 days | 5 / 12 |
| bd-team | ~0 (BD work, no code) | ~10 | continuous | n/a |
| **Total** | **~3 810 LOC** | **~96 h** | **18 days** | **16 / 36 cells** (44 %) |

Cells unaddressed:
- Frax Card consumer surface (deferred to v0.27)
- FraxNet UI integration (we use FraxNet as a backend; users don't see a Frax Net account)
- Pans-and-payouts deals (BD/GTM, not engineering)

**44 % of cells closed in the gap matrix is enough to claim "first agentic surface with embedded T-bill yield on every payment leg in the workspace."** That's the slogan; the Gstack-scored validation is in file 04.

---

## What is uniquely possible *only* with all three integrations together

This is the cross-product compounding effect — capabilities that exist *only* because all three products ship the same Frax integration:

1. **A public company's CFO says** *"I want to use AI agents that pay for APIs in our treasury frxUSD."* → n-payment v0.26 lets the agent do that today.
2. **The agent buys a brain query from a marketplace.** → OpenX accepts frxUSD, holds it as sfrxUSD between agent payment and seller withdrawal, captures the carry.
3. **The agent earns money in return** (e.g. an LP-fee-funded research call). → Kinetic's verdict-settlement is in frxUSD, with yield accrued during the 1-3h escrow.
4. **The CFO's quarterly report shows:** AI ops cost = $X frxUSD spent + $Y frxUSD yield earned back from idle balances + $Z volume on OpenX → **a positive net-margin AI ops line item.**

No competitor SDK + marketplace + verdict-engine triad does this. **That is the workspace-best move.**

---

## What's next

File 04 = Gstack 15-frame scoring of three plays (A: n-payment, B: Kinetic, C: OpenX). File 05 = the top plays sequenced as a sprint. File 06 = 30/60/90 plan + Frax DAO partnership ladder.
