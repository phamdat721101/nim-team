# 05 — Top Plays and PRD Outline

**Generated:** 2026-06-10
**Sequencing:** Play A → Play C (parallel) → Play B
**Total budget:** ~96 engineering hours + ~10 BD hours = ~106 h over 18 calendar days
**Window:** Aug 11 → Aug 28 2026 (after Celo v0.25 ships Jul 16; after a 3-week buffer for v0.25 stabilization + Substack #6 publication)

---

## Sprint calendar overview

```
Jul 16        v0.25 Celo ships
Jul 17 - Aug 10  Buffer / v0.25 stabilization / Substack #6 / Frontier Pool app
Aug 11 - Aug 19  Play A: n-payment v0.26 sprint (9 days, ~46 h)
Aug 20 - Aug 24  Play C: OpenX seller-payout-with-yield (5 days, ~22 h, depends on A)
Aug 25 - Aug 28  Play B: Kinetic verdict-settlement-frxUSD (4 days, ~18 h, depends on A)
Aug 29 - Sep 8   Play D (BD): Frax DAO partnership ladder, Substack #7, Q3 investor week submission
                 Day-30 retro Sep 8.
```

---

## Play A — n-payment v0.26 PRD Outline

### Goal

Ship frxUSD as a first-class payable asset on x402 across **Ethereum mainnet**, **Fraxtal mainnet (chainId 252)**, and **Hoodi Fraxtal Testnet**. Wire FrxUSDCustodian for USDC↔frxUSD mint/redeem. Wrap sfrxUSD as a treasury yield vault. Detect Aave V4 yield-streaming. Compose with PayRouter v3.

### 5 PRDs

#### PRD-A.1 — Chain registry + types (Day 1, ~5 h)

```
src/chains.ts        +35 lines: 'fraxtal-mainnet' (chainId 252) + 'fraxtal-testnet' entries
src/types.ts         +30 lines: FraxConfig interface, ProtocolType += 'frax-x402'
src/adapters/x402.ts +6 lines:  USDC_EIP712 entries for frxUSD on Fraxtal + Eth
src/index.ts         +6 lines:  re-exports
```

`FraxConfig`:
```typescript
export interface FraxConfig {
  network?: 'mainnet' | 'testnet';
  rpcUrl?: string;
  payAsset?: 'frxUSD' | 'sfrxUSD';
  /** Use FraxNet OFT v2 for cross-chain frxUSD movement instead of standard bridge. */
  useFraxNet?: boolean;
  /** Auto-mint frxUSD from USDC via FrxUSDCustodian when buyer holds only USDC. */
  autoMint?: boolean;
  /** Auto-supply idle frxUSD into Aave V4 / sfrxUSD between calls. */
  autoYield?: boolean;
  /** Override FrxUSDCustodian contract address. */
  custodianOverride?: `0x${string}`;
  strict?: boolean;
}
```

#### PRD-A.2 — FrxUSDCustodian mint/redeem corridor (Day 2-3, ~10 h)

```
src/frax/index.ts        +20 lines: exports
src/frax/client.ts       +120 lines: viem-backed Fraxtal client
src/frax/custodian.ts    +180 lines: mint(), redeem(), preflight()
src/payrouter/frax-corridor.ts +220 lines: route USDC → frxUSD via custodian; compose with FraxNet for cross-chain
tests/frax/custodian.test.ts +180 lines
```

Key behavior: when a buyer holds USDC on Ethereum and the merchant wants frxUSD on Fraxtal, the corridor:
1. mints frxUSD on Ethereum via FrxUSDCustodian (~10s)
2. transfers via FraxNet OFT v2 to Fraxtal (~30-60s)
3. signs x402 authorization on Fraxtal-frxUSD
4. retries the merchant request

Total wall-clock: ~60-90s for cross-chain. ~5s for same-chain (Eth-only).

#### PRD-A.3 — sfrxUSD vault wrapper + Aave V4 yield-streaming (Day 4-5, ~12 h)

```
src/frax/sfrxusd.ts          +150 lines: ERC-4626 wrapper, mirrors aave/vault.ts
src/frax/aave-v4-stream.ts   +200 lines: Aave V4 hub-and-spoke client + yield-streaming detector
tests/frax/sfrxusd.test.ts   +160 lines
tests/frax/aave-v4.test.ts   +180 lines
```

Aave V4 yield-streaming detection: Frax's mechanism is contract-level, so we can read frxUSD's accrued yield rate per supplier from the Aave V4 hub. The agent's `getStatus()` surface adds `aaveV4StreamingApy` so the operator can see the baseline yield without action.

#### PRD-A.4 — frxUSD x402 buyer adapter (Day 6, ~8 h)

```
src/adapters/frax-x402.ts +120 lines: extends X402Adapter with frxUSD asset support
tests/frax/x402.test.ts   +150 lines
```

EIP-3009 transferWithAuthorization on frxUSD. Confirm domain `name: 'Frax USD'` / version: `'1'` (verify at sprint kickoff via `name()` call). Buyer flow is otherwise identical to standard x402 — the differentiator is **the merchant facilitator, when self-verified, can also wrap settlement in fee abstraction on Fraxtal** (mirroring our Celo v0.25 work).

#### PRD-A.5 — Release + examples + Frax DAO partner DM prep (Day 7-9, ~11 h)

```
examples/frax-x402-demo.ts        +100 lines: buyer + merchant demo with Aave V4 yield bar
examples/frax-self-funding-loop.ts +120 lines: idle frxUSD → Aave V4 → re-supply demo (mirrors v0.23 iUSD demo)
docs/guide-frax-x402.md           +250 lines
CHANGELOG.md                      +30 lines
package.json bump 0.26.0
README.md                         +30 lines (chain table + features)
Substack #7 draft                 — to ship Day-30
Frax DAO partner DM draft        — gov.frax.finance forum post template
```

### Acceptance criteria for v0.26

- `npm install n-payment@0.26.0 && import { FraxConfig, MintCustodianClient } from 'n-payment'` works.
- E2E demo: buyer agent on Ethereum holds USDC → calls `fetchWithPayment(...frax-merchant)` → custodian mint → FraxNet OFT to Fraxtal → frxUSD x402 settlement → merchant receives.
- E2E self-funding: agent holds frxUSD on Fraxtal → idle balance auto-supplies into Aave V4 → yield streamed → after 100 calls over 24h, agent's frxUSD balance is *higher* than start (positive carry).
- Substack #7 published: *"v0.26 — How n-payment ships embedded T-bill yield on every API call via Frax"*

---

## Play C — OpenX seller-payout-with-yield PRD Outline

### Goal

When a buyer pays a brain-query/skill/workflow on OpenX, the platform receives the frxUSD payment and **automatically wraps it into sfrxUSD** held in the seller's marketplace balance. The seller can withdraw at any time with the **accrued yield captured pre-withdrawal**. Platform takes 5% fee on the principal + a small percentage of the yield (configurable; default 50% to platform, 50% to seller).

### 4 PRDs

#### PRD-C.1 — frax SDK adapter (Day 1, ~4 h)

```
packages/sdk/src/payment/fraxAdapter.ts +180 lines
```

New payment adapter consuming n-payment v0.26's frxUSD x402 buyer client + Aave V4 yield-streaming detector. Wraps `payRouter.ts`.

#### PRD-C.2 — Server-side yield service (Day 2, ~6 h)

```
packages/api/src/services/fraxYieldService.ts +220 lines
packages/api/src/middleware/yieldAccrualHook.ts +80 lines
```

Tracks accrued sfrxUSD yield per seller balance. Reconciles every 60s with on-chain Aave V4 supplier APY. Emits webhooks when balance crosses thresholds (so frontend can show real-time yield badge).

#### PRD-C.3 — Sui Move + DB schema (Day 3, ~5 h)

```
packages/sui-contracts/sources/openx_frax_payout.move +180 lines
packages/shared/migrations/027_frax_payouts.sql       +50 lines
```

Sui Move module mirrors `openx_memwal_revenue_split.move` but wraps the seller's earned-balance side in sfrxUSD. DB schema adds:
- `frax_seller_balances` (seller_id, frax_principal, sfrx_shares, accrued_yield_usd)
- `frax_yield_events` (seller_id, event_type, amount, timestamp, source_chain)
- foreign keys to existing `sellers` table

#### PRD-C.4 — Withdraw-with-yield flow + UI (Day 4-5, ~7 h)

```
packages/api/src/routes/sellers/withdrawWithYield.ts +120 lines
packages/frontend/src/components/SellerYieldBadge.tsx +90 lines
packages/frontend/src/hooks/useFraxPayoutBalance.ts   +60 lines
packages/frontend/src/app/seller/dashboard/yield.tsx  +120 lines
docs + tests +180 lines
```

UI shows: Principal Balance | Accrued Yield | Total | Withdraw button. The withdraw call:
1. Burns sfrxUSD (or holds in vault per seller preference)
2. Transfers frxUSD principal to seller's wallet
3. Splits accrued yield 50/50 (configurable)
4. Records ledger event

### Acceptance criteria for OpenX-Frax integration

- A test buyer pays $5 frxUSD for a brain query.
- Seller's balance shows $4.75 principal + $0 yield immediately.
- 24h later, balance shows $4.75 principal + $0.0007 accrued yield (1d × 5% APY × $4.75).
- Seller hits "Withdraw with yield" → receives $4.75 principal + $0.00035 (50% of $0.0007 yield) on-chain.
- Platform treasury accrues the other $0.00035.
- 5 lighthouse sellers see net yield-uplift > 5 % on their first month of OpenX revenue.

---

## Play B — Kinetic verdict-settlement-frxUSD PRD Outline

### Goal

Replace MockIUSD / USDC settlement asset in Kinetic verdict pipelines with frxUSD on Ethereum (or Somnia-bridged frxUSD via FraxNet). Hold escrow in sfrxUSD between agent and seller for the 1-3h settlement window. Capture the carry to Kinetic treasury (or split 50/50 with the agent NFT holder).

### 3 PRDs

#### PRD-B.1 — backend settlement engine (Day 1-2, ~7 h)

```
backend/app/frax_payment.py     +220 lines (mirrors goat_payment.py)
backend/app/frax_treasury.py    +180 lines (sfrxUSD holding logic)
backend/app/main.py             +30 lines (route wiring)
backend/app/db.py               +40 lines (frax_yield_attribution table)
tests/                          +180 lines
```

#### PRD-B.2 — FraxSettlementVault.sol (Day 3, ~6 h)

```
contracts/src/FraxSettlementVault.sol +200 lines
contracts/test/FraxSettlementVault.t.sol +120 lines
```

Replaces SessionVault.sol for frxUSD-denominated rounds. ERC-4626 sfrxUSD wrapper on the escrowed funds. On settle: unwrap, send principal to seller, send yield to (Kinetic treasury OR agent NFT holder per config).

#### PRD-B.3 — vault advisor extension + UI badge (Day 4, ~5 h)

```
backend/app/vault_advisor.py +50 lines (extend Bedrock advisor with sfrxUSD strategies)
frontend/...                 +90 lines (yield badge on settlement screen)
docs + tests                 +120 lines
```

### Acceptance criteria for Kinetic-Frax integration

- A test verdict round: agent buys verdict for $0.50 frxUSD.
- Funds enter `FraxSettlementVault`, auto-wrapped to sfrxUSD.
- 2h later, seller's verdict resolves. Vault unwraps: seller receives $0.50 principal, Kinetic treasury receives ~$0.0001 yield.
- Public Kinetic dashboard shows aggregate "yield captured during settlement" metric, updating live.

---

## Cross-play coordination

### Shared dependencies

- All three plays consume **n-payment v0.26** as a package. Lock the version once shipped.
- All three need **Frax DAO governance approval** if we intend to publish n-payment as the canonical agentic SDK in their docs (file 06).
- All three benefit from the **Substack #7 article** as a single-shot cross-product launch piece.

### Shared cuts (out of scope)

- Frax Card consumer surface (Day-90 stretch only)
- FraxNet UI (we use FraxNet as backend; users don't see the account)
- frxETH or sfrxETH (different product lines; v0.27 candidate)
- Crescent payment lane (mentioned in transcript but not a Frax product directly — defer)

---

## Critical-path table

| Task | Day | Owner | Hours | Dependency |
|---|---|---|---:|---|
| n-payment v0.26 PRD-A.1 chain+types | Aug 11 | Pham | 5 | — |
| n-payment v0.26 PRD-A.2 custodian | Aug 12-13 | Pham | 10 | A.1 |
| n-payment v0.26 PRD-A.3 sfrxUSD+Aave V4 | Aug 14-15 | Pham | 12 | A.1 |
| n-payment v0.26 PRD-A.4 x402 buyer | Aug 16 | Pham | 8 | A.2 |
| n-payment v0.26 PRD-A.5 release | Aug 17-19 | Pham | 11 | A.4 |
| **n-payment v0.26 ships** | **Aug 19** | | | |
| OpenX PRD-C.1 frax adapter | Aug 20 | Pham | 4 | n-payment 0.26 |
| OpenX PRD-C.2 yield service | Aug 21 | Pham | 6 | C.1 |
| OpenX PRD-C.3 Sui Move + DB | Aug 22 | Pham | 5 | C.2 |
| OpenX PRD-C.4 withdraw flow + UI | Aug 23-24 | Pham | 7 | C.3 |
| **OpenX-frax ships** | **Aug 24** | | | |
| Kinetic PRD-B.1 backend | Aug 25-26 | Pham | 7 | n-payment 0.26 |
| Kinetic PRD-B.2 FraxSettlementVault | Aug 27 | Pham | 6 | B.1 |
| Kinetic PRD-B.3 advisor + UI | Aug 28 | Pham | 5 | B.2 |
| **Kinetic-frax ships** | **Aug 28** | | | |

**Total: 96 engineering hours over 18 calendar days, parallelizable to 14 effective days at sustained 7 h/day.**

---

## What this gets us

- **3 first-and-only claims** in the workspace
- **3 product upgrades** locked-in for Q3 2026 ahead of Frax investor week
- **~$3 800 LOC net new** across all repos
- **Frax DAO partnership ladder** primed for grant ask (file 06)
- **Pans-and-payouts public-company introduction** as the GTM bridge
- **Substack #7** (the bd-team narrative) tying it all together

File 06 details the BD ladder + 30/60/90 plan + grant pipeline.
