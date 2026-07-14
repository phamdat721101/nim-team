# 04 · Implementation Tasks — 72 bite-sized units + 5-week sprint calendar

**Sprint window**: Mon Aug 4 – Fri Sep 5, 2026 (5 weeks) · ~100h engineering + ~10h BD/comms = ~110h Pham time.

Every task is scoped ≤2h. File paths + LOC + acceptance criteria + calendar day inline.

---

## 🗓️ Week-by-week calendar

| Week | Days | Focus | Sub-modules |
|---|---|---|---|
| **W1** | Aug 4-8 (Mon-Fri) | PRD-M1 backend foundation | M1.1 asset registry + M1.2 multi-asset paywall-router |
| **W2** | Aug 11-15 (Mon-Fri) | PRD-M1 x402 v2 + concierge | M1.3 x402 v2 compliance + M1.4 concierge picker + M1.5 per-asset pricing |
| **W3** | Aug 18-22 (Mon-Fri) | PRD-M2 contract + deposit | M2.1 BudgetVault contract + M2.2 deposit flow |
| **W4** | Aug 25-29 (Mon-Fri) | PRD-M2 hire flow + UI | M2.3 hire-from-budget + M2.4 withdraw + M2.5 dashboard UI |
| **W5** | Sep 1-5 (Mon-Fri) | PRD-M2 auto-topup + soak | M2.6 auto-topup + E2E soak + production flip |

**Mandatory rests**: Sun Aug 10, Sun Aug 17, Sun Aug 24, Sun Aug 31 (per bd-team v2 cadence). Sat Sep 6 buffer.

---

## 📋 Week 1 (Aug 4-8) — PRD-M1 M1.1 + M1.2

### Day 1 — Mon Aug 4

- **T-001** (30min) — Read [`00-tldr.md`](./00-tldr.md) + [`01-source-code-and-market-context.md`](./01-source-code-and-market-context.md) end-to-end; verify MGUSD testnet SAC address `CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM` on Stellar Expert
- **T-002** (30min) — Create feature branch `feat/mgusd-x402-escrow` from `main`; add `FEATURE_OPENX_S_MGUSD=false` to `.env.example`
- **T-003** (1.5h) — Write migration `packages/shared/migrations/041_assets_registry.sql` per PRD-M1 M1.1 schema (~80 SQL lines); test locally with `npm run db:migrate`
- **T-004** (2h) — Implement `packages/api/src/services/stellar/assetsRegistry.ts` (~180 LOC) — `listSupportedAssets`, `getAssetByCode`, `getAssetBySacContract`

### Day 2 — Tue Aug 5

- **T-005** (1h) — Add 4 seed rows to migration 041 (USDC testnet/mainnet + TMGUSD testnet + MGUSD mainnet with correct SAC/issuer addresses)
- **T-006** (1h) — Write unit tests for `assetsRegistry.ts` in `scripts/smoke-assets-registry.ts` (~100 LOC)
- **T-007** (30min) — Add `assetsRegistry` to `packages/api/src/services/stellar/index.ts` export barrel
- **T-008** (2.5h) — Modify `packages/soroban-contracts/paywall-router/src/lib.rs` — add `asset: Address` parameter to `settle_hire()` per PRD-M1 M1.2 (~50 LOC delta)

### Day 3 — Wed Aug 6

- **T-009** (1.5h) — Update paywall-router unit tests to cover both USDC + TMGUSD assets in test snapshots
- **T-010** (1h) — Run `cargo build --workspace --release --target wasm32-unknown-unknown` + inspect WASM size; if >32KB investigate stripping unused deps
- **T-011** (2h) — Redeploy paywall-router to Stellar testnet via `scripts/deploy-soroban.sh`; capture new contract ID; update `.env.local` with `STELLAR_PAYWALL_ROUTER_ID`
- **T-012** (30min) — Verify contract on Stellar Expert testnet explorer; confirm 3 storage entries + 2 events emitted

### Day 4 — Thu Aug 7

- **T-013** (2h) — Modify `packages/api/src/services/stellar/marketplace.ts` — extend `settleHire()` to accept `assetCode` parameter + resolve to SAC via `assetsRegistry` (~30 LOC delta)
- **T-014** (1h) — Add `asset_code` column to `paid_calls` table (extend migration 041): `ALTER TABLE paid_calls ADD COLUMN asset_code TEXT DEFAULT 'USDC' NOT NULL`
- **T-015** (1h) — Update `paidCallLedger.ts` service — record `asset_code` on every write
- **T-016** (1.5h) — Extend `scripts/smoke-stellar-marketplace-e2e.ts` — run test twice with `assetCode: 'USDC'` and `assetCode: 'TMGUSD'`; assert both settle correctly

### Day 5 — Fri Aug 8

- **T-017** (1h) — Manual E2E on testnet: hire lighthouse translator with USDC (baseline) + verify 95/5 split via `paid-call-ledger` contract query
- **T-018** (1h) — Same manual E2E with TMGUSD (need to seed TMGUSD balance via M0 testnet faucet or contact m0 team on Discord)
- **T-019** (1h) — Fix any bugs surfaced; commit + push feature branch
- **T-020** (30min) — Write W1 status update: what shipped + blockers + W2 preview
- **T-021** (1.5h) — Buffer time / weekly retro

---

## 📋 Week 2 (Aug 11-15) — PRD-M1 M1.3 + M1.4 + M1.5

### Day 6 — Mon Aug 11

- **T-022** (2h) — Read x402 v2 spec end-to-end at [x402.org](https://www.x402.org/) + [Stellar Facilitator docs](https://developers.stellar.org/docs/build/apps/x402/built-on-stellar); note wire format for `X-PAYMENT-REQUIRED` + `X-PAYMENT` headers
- **T-023** (1.5h) — Get OpenZeppelin Relayer x402 API key from [channels.openzeppelin.com/testnet/gen](https://channels.openzeppelin.com/testnet/gen); add `OZR_X402_API_KEY` + `OZR_X402_FACILITATOR_URL` to `.env.local`
- **T-024** (2h) — Implement `packages/api/src/services/x402/facilitator.ts` (~180 LOC) — `verify` + `settle` HTTP client for OZR Relayer

### Day 7 — Tue Aug 12

- **T-025** (2h) — Implement helper functions in `packages/api/src/services/x402/paymentHeader.ts` (~120 LOC) — `buildV2RequiredHeader` + `parseV2PaymentHeader`
- **T-026** (2h) — Rewrite `packages/api/src/middleware/stellarPaymentGate.ts` — emit x402 v2 402 response + parse X-PAYMENT header + call facilitator verify+settle (~350 LOC total)
- **T-027** (1h) — Write unit tests for `paymentHeader.ts` — roundtrip encode/decode

### Day 8 — Wed Aug 13

- **T-028** (2h) — Modify `packages/api/src/routes/v1Public.ts` — resolve agent asset preference from `X-PREFERRED-ASSET` header or agent's `pricing.asset_code` default (~40 LOC delta)
- **T-029** (2h) — Implement client-side x402 v2 helper in `packages/sdk/src/x402/index.ts` (~120 LOC) — `signSep41AuthEntry` + `buildXPaymentHeader` for Freighter/Albedo/Hana
- **T-030** (1h) — Add x402 integration example to `examples/translator/pay-with-mgusd.ts` (~60 LOC)

### Day 9 — Thu Aug 14

- **T-031** (2h) — Write `scripts/smoke-mgusd-x402-e2e.ts` (~150 LOC) — full flow per PRD-M1 M1.3 testing section
- **T-032** (1.5h) — Run smoke test on testnet; debug facilitator interaction; verify all 8 acceptance criteria pass
- **T-033** (2h) — Modify `packages/api/src/services/discoveryService.ts` (~40 LOC delta) — add `preferredAssets` filter to concierge ranking (M1.4)

### Day 10 — Fri Aug 15

- **T-034** (1.5h) — Modify `packages/api/src/routes/v3-concierge.ts` — expose `preferredAssets` param + return `pricing` object per candidate (~30 LOC delta)
- **T-035** (2h) — Frontend: create `packages/frontend/src/components/ConciergeAssetFilter.tsx` (~120 LOC TSX) — filter chip UI with USDC/MGUSD toggles
- **T-036** (1.5h) — Modify `sellerPublishService.ts` + seller onboard form to accept per-asset pricing (M1.5) (~90 LOC delta)
- **T-037** (1h) — **Mid-sprint ship-gate M1**: run `npm run smoke:all` → verify smoke-mgusd-x402-e2e + smoke-stellar-marketplace-e2e both pass; ALL 4 M1 ship-gate criteria met
- **T-038** (30min) — Commit + push; tag `v0.30.0-rc1` on feature branch; write W2 status + go/no-go decision for M2

---

## 📋 Week 3 (Aug 18-22) — PRD-M2 M2.1 + M2.2

### Day 11 — Mon Aug 18

- **T-039** (30min) — Sprint kickoff: PRD-M2 review; confirm M1 shipped clean; open new sub-branch `feat/mgusd-budget-vault`
- **T-040** (2h) — Scaffold new Soroban contract at `packages/soroban-contracts/budget-vault/{Cargo.toml, src/lib.rs}`; wire into workspace Cargo.toml
- **T-041** (2h) — Implement contract types: `VaultConfig`, `AllowlistMode`, `HireReceipt`, `HireEvent` structs (~100 Rust LOC)

### Day 12 — Tue Aug 19

- **T-042** (2h) — Implement `init()` + `deposit()` + `withdraw()` entrypoints with `require_auth` (~120 Rust LOC)
- **T-043** (2h) — Implement `debit_for_hire()` entrypoint with allowlist enforcement + per-hire cap + 95/5 split (~150 Rust LOC — trickiest function)
- **T-044** (1h) — Implement view functions: `balance()`, `total_spent()`, `hire_count()`, `recent_hires()` (~80 Rust LOC)

### Day 13 — Wed Aug 20

- **T-045** (2h) — Implement `set_allowlist()` + edge cases (empty allowlist / max slug count / duplicate handling) (~60 Rust LOC)
- **T-046** (2.5h) — Write unit tests in `packages/soroban-contracts/budget-vault/src/tests.rs` (~200 Rust test LOC) — cover all 4 entrypoints + all 3 allowlist modes + all reversion paths
- **T-047** (1h) — Run `cargo test --workspace`; iterate until all pass

### Day 14 — Thu Aug 21

- **T-048** (1.5h) — Build + optimize WASM; verify ≤32KB; if over budget, strip unused std/alloc allocations
- **T-049** (2h) — Deploy budget-vault WASM to Stellar testnet; capture WASM hash; update `.env.local` with `STELLAR_BUDGET_VAULT_WASM_HASH`
- **T-050** (1h) — Test deploy + init + deposit end-to-end via Stellar CLI: `stellar contract invoke --id=<contract> --source=<buyer> -- init --config=...`; verify balance queryable
- **T-051** (1h) — Write migration `packages/shared/migrations/042_budget_vaults.sql` (~50 SQL) — `budget_vaults` table + `paid_calls.vault_id` FK + `paid_calls_method_check` extended

### Day 15 — Fri Aug 22

- **T-052** (2h) — Implement `packages/api/src/services/stellar/budgetVault.ts` (~280 LOC) — `buildDeployXdr`, `confirmDeploy`, `listMyVaults`, `getOnChainBalance`, `topup`, `withdraw`, `setAllowlist`
- **T-053** (1.5h) — Add `/v3/marketplace/budget/*` sub-routes to `packages/api/src/routes/v3-marketplace.ts` (~100 LOC delta) — all 6 endpoints per PRD-M2 M2.2
- **T-054** (1h) — Write E2E smoke test scaffold in `scripts/smoke-budget-vault-e2e.ts` (steps 1-3 only: deploy + init + deposit); verify success on testnet
- **T-055** (30min) — Commit + push; W3 status update

---

## 📋 Week 4 (Aug 25-29) — PRD-M2 M2.3 + M2.4 + M2.5

### Day 16 — Mon Aug 25

- **T-056** (2h) — Modify `stellarPaymentGate.ts` — add vault branching per PRD-M2 M2.3 (~100 LOC delta); support `X-BUDGET-VAULT` header
- **T-057** (2h) — Implement `budgetVaultService.debitForHire()` in `packages/api/src/services/stellar/budgetVault.ts` — calls Soroban `debit_for_hire` + updates DB counters
- **T-058** (1h) — Extend `paidCallLedger.record()` to accept `vault_id` param

### Day 17 — Tue Aug 26

- **T-059** (2h) — Complete `scripts/smoke-budget-vault-e2e.ts` — add steps 4-10 (multi-hire from vault + cap enforcement + withdraw + close)
- **T-060** (1.5h) — Run full smoke test on testnet; debug allowlist enforcement + balance query correctness
- **T-061** (1.5h) — Implement withdraw + close flow (M2.4) — `budgetVaultService.buildWithdrawXdr`, `buildCloseXdr` + API routes

### Day 18 — Wed Aug 27

- **T-062** (2h) — Frontend: create `packages/frontend/src/hooks/useBudgetVaults.ts` (~90 TSX LOC) — SWR-style hook fetching vault list + balances
- **T-063** (2.5h) — Frontend: create `packages/frontend/src/components/VaultCard.tsx` (~180 TSX LOC) — vault display with actions (topup, allowlist, withdraw, close)
- **T-064** (1.5h) — Frontend: create `packages/frontend/src/components/VaultSpendHistory.tsx` (~140 TSX LOC) — recent hires accordion

### Day 19 — Thu Aug 28

- **T-065** (2.5h) — Frontend: create `packages/frontend/src/components/BudgetDepositWizard.tsx` (~280 TSX LOC) — 4-step deploy wizard with Freighter/Albedo/Hana signing
- **T-066** (2h) — Frontend: create `packages/frontend/src/app/studio/budget/page.tsx` (~350 TSX LOC) — dashboard page combining all above components
- **T-067** (1h) — Wire wallet signing flow for deposit XDR; test with Freighter browser extension

### Day 20 — Fri Aug 29

- **T-068** (2h) — Test full deposit + hire + withdraw flow end-to-end from browser UI on testnet
- **T-069** (1.5h) — Test allowlist modification flow (change from Any → Slugs → back to Any); verify on-chain state matches DB cache
- **T-070** (1h) — Fix any UX bugs; commit + push; W4 status update
- **T-071** (1.5h) — Buffer time / weekly retro

---

## 📋 Week 5 (Sep 1-5) — PRD-M2 M2.6 + soak + production flip

### Day 21 — Mon Sep 1

- **T-072** (2h) — Implement `packages/api/src/services/stellar/autoTopupService.ts` (~200 LOC) per PRD-M2 M2.6
- **T-073** (1.5h) — Extend worker/cron with `auto-topup-scanner` job running every 15min
- **T-074** (1.5h) — Add `/v3/marketplace/budget/:vault_id/auto-topup` route to enable + configure auto-topup with pre-signed delegation

### Day 22 — Tue Sep 2

- **T-075** (2h) — Frontend: extend `VaultCard.tsx` with auto-topup toggle + configuration modal (~80 TSX LOC delta)
- **T-076** (1.5h) — Test auto-topup flow: set threshold=10 + topup=50; hire agents until balance < 10; verify cron triggers topup within 15min
- **T-077** (1h) — Test daily cap enforcement (max_daily_topups=3); verify 4th topup attempt skipped + notification queued

### Day 23 — Wed Sep 3

- **T-078** (2h) — Run full soak test: 50 hires from 3 different vaults over 1h period; verify no P0 incidents + all balances reconcile with on-chain
- **T-079** (1.5h) — Load test: 100 concurrent `POST /api/v1/<slug>` with `X-BUDGET-VAULT` header; verify no race conditions in `total_spent`/`hire_count` updates
- **T-080** (1.5h) — Fix any bugs surfaced during soak; commit hotfixes

### Day 24 — Thu Sep 4

- **T-081** (1h) — Verify all 5 ship-gate criteria per PRD-M2 spec (smoke-budget-vault + smoke-mgusd-x402 + smoke-trustless-escrow all pass + frontend renders correctly on Freighter+Albedo + staging soak clean 48h)
- **T-082** (1h) — Update `packages/api/src/routes/openapi.ts` with all new endpoints + example payloads
- **T-083** (1h) — Update repo README.md with 4-tier payment model (Public + Private + Single-Escrow + Budget-Vault); add MGUSD to asset table
- **T-084** (1h) — Update `docs/PROJECT_CONTEXT.md` with 4-tier + BudgetVault architecture

### Day 25 — Fri Sep 5

- **T-085** (30min) — Merge feature branch `feat/mgusd-x402-escrow` to `main`; tag `v0.30.0`
- **T-086** (1h) — Deploy to staging; enable `FEATURE_OPENX_S_MGUSD=true` on staging only
- **T-087** (30min) — Verify staging health checks + smoke tests pass
- **T-088** (24h soak — passive) — Monitor staging error rate + gas usage; alerts on any 5xx
- **T-089** (Sat Sep 6, 30min) — After 24h staging soak with 0 P0 incidents: flip production flag `FEATURE_OPENX_S_MGUSD=true`
- **T-090** (30min) — Announcement: Substack #18 (Stellar) supplement post + Twitter thread tagging @moneygram_io + @stripe + @m0protocol + @stellar + @openzeppelin

---

## 📊 Task summary

| Category | Count | Total hours |
|---|---|---|
| Setup + retros | 8 | ~8h |
| Migrations + DB | 4 | ~4h |
| API services | 15 | ~28h |
| Soroban contracts | 12 | ~20h |
| Frontend + wallet UX | 12 | ~18h |
| Smoke tests + soak | 12 | ~14h |
| Docs + comms | 8 | ~6h |
| Buffer / QA | 19 | ~12h |
| **Total** | **90 tasks** | **~110h Pham** |

*Note: some tasks are ≤1h; 90 total task IDs T-001 through T-090.*

---

## 🎯 Day-1 kickoff checklist (Mon Jul 7 pre-sprint)

Before Aug 4 sprint start:

- [ ] MGUSD testnet TMGUSD faucet access confirmed (either M0 direct or M0 Discord contact)
- [ ] OpenZeppelin Relayer x402 API key generated for testnet ([channels.openzeppelin.com/testnet/gen](https://channels.openzeppelin.com/testnet/gen))
- [ ] Trustless Work testnet API key sustained working (existing production key)
- [ ] Freighter + Albedo + Hana browser extensions installed + testnet accounts funded with XLM (gas)
- [ ] Feature flag `FEATURE_OPENX_S_MGUSD=false` added to production `.env`
- [ ] Sprint calendar posted to workspace todo list
- [ ] Substack #18 (Stellar) drafts include MGUSD/BudgetVault preview
- [ ] BD ping to M0 team via Discord for TMGUSD testnet faucet access

---

## 🚦 Master ship-gate (Fri Sep 5)

Production flip permitted if ALL of:

1. ✅ All PRD-M1 acceptance criteria pass (32/32 checkboxes)
2. ✅ All PRD-M2 acceptance criteria pass (38/38 checkboxes)
3. ✅ `smoke-mgusd-x402-e2e.ts` passes on testnet
4. ✅ `smoke-budget-vault-e2e.ts` passes on testnet
5. ✅ Existing regression: `smoke-stellar-marketplace-e2e` + `smoke-zk-e2e` + `smoke-trustless-escrow-e2e` all still pass
6. ✅ 48h staging soak with `FEATURE_OPENX_S_MGUSD=true` + zero P0 incidents
7. ✅ Both frontend `/api/v1/<slug>` + `/studio/budget` work in Freighter + Albedo + Hana wallets
8. ✅ `docs/PROJECT_CONTEXT.md` + repo README.md updated
9. ✅ Substack #18 addendum post drafted + scheduled

If 8/9 pass: proceed with hotfix window for failing item within 7 days. If ≤6/9: freeze production flip; extend soak by 5 days.

---

## 📎 Cross-references

- **Overall PRD package**: [`README.md`](./README.md)
- **PRD-M1 detail**: [`02-PRD-M1-mgusd-x402-buyer-hire.md`](./02-PRD-M1-mgusd-x402-buyer-hire.md)
- **PRD-M2 detail**: [`03-PRD-M2-mgusd-budget-escrow.md`](./03-PRD-M2-mgusd-budget-escrow.md)
- **Source + market context**: [`01-source-code-and-market-context.md`](./01-source-code-and-market-context.md)
- **Deep-dive precursor**: [`../../stellar/2026-07-06-moneygram-stellar-payment-rails-and-agent-services/`](../../stellar/2026-07-06-moneygram-stellar-payment-rails-and-agent-services/)
- **OpenX-S source**: `/Users/phamdat/openx/stellar-openx/`

---

**End of implementation-tasks.md · End of PRD package.**
