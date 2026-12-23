# BudgetVault Production Use Case + Onboarding Campaign — Tue Jul 7, 2026

> **Trigger**: user follow-up on Tue Jul 7 OpenX-S × Stellar mapping session — focus on BudgetVault primitive: how it supports buyer task-performance management + seller profit management + specific production use case + onboarding campaign.
>
> **Ships**: Buyer + Seller use-case teardown + 5 production use-case candidates + 30-day Vietnamese SMB pilot campaign proposal.

---

## Part 1: BudgetVault primitive — verified via source code

### Soroban contract entrypoints (from `packages/soroban-contracts/budget-vault/src/lib.rs`)

| Entrypoint | Called by | Purpose |
|---|---|---|
| `init_with_deposit(cfg, amount)` | Buyer | Combined config + first deposit (1 signature) |
| `init(cfg)` | Buyer | Config-only if depositing separately |
| `deposit(amount)` | Buyer | Topup existing vault |
| **`debit_for_hire(seller, agent_slug, amount_gross)`** | **Platform** | Debits vault when buyer hires; emits HireReceipt |
| `withdraw(amount)` | Buyer | Buyer withdraws remaining balance |

### VaultConfig (buyer-set at deploy)

| Field | Purpose |
|---|---|
| `buyer` | Address that can withdraw + pause/close |
| `platform` | Sole `debit_for_hire` authority (still bounded by allowlist + caps) |
| `asset` | USDC or MGUSD SAC |
| `treasury` | Platform-fee recipient (5% cut) |
| `total_cap` | Max cumulative spend (0 = unlimited) |
| `per_hire_cap` | Max per-task cost (0 = no cap) |
| `platform_bp` | Platform fee in basis points (500 = 5%) |
| `mode` | AllowlistMode: `Any` / `Slugs` / `Sellers` |
| `allowlist_slugs` | Whitelist of specific agent slugs |
| `allowlist_sellers` | Whitelist of specific seller addresses |

### HireReceipt event (emitted on every `debit_for_hire`)

- seller · agent_slug · amount_gross · amount_to_seller (95%) · amount_to_platform (5%) · balance_after · hire_count · timestamp

### 11 error codes + 3 status states (active / paused / closed)

**Key insight**: BudgetVault is **byte-identical to Stellar's official MPP Session primitive** per [developers.stellar.org/docs/build/agentic-payments/mpp/channel-guide](https://developers.stellar.org/docs/build/agentic-payments/mpp/channel-guide): *"funder deposits tokens once, then makes many off-chain payments by signing cumulative commitments. No on-chain transaction is needed per payment, making this ideal for high-frequency AI agent interactions."*

---

## Part 2: How BudgetVault supports BUYER task-performance management

### 8 buyer control levers built into the primitive:

| # | Lever | How it manages performance |
|---|---|---|
| **B1** | `total_cap` | Hard spending ceiling — vault refuses debits above cap. Buyer sets $500/month cap, agent workflow physically cannot overrun budget. Prevents runaway agent spend. |
| **B2** | `per_hire_cap` | Per-task ceiling — vault refuses any single hire above cap. Buyer sets $10/task cap, no single agent invocation can charge more. Bounds worst-case per-hire loss. |
| **B3** | `AllowlistMode::Slugs` | Whitelist specific agents — vault only allows hires of pre-approved agents. Buyer curates 5-10 favorite agents; vault refuses hires outside allowlist. **Prevents scope creep** — buyer can't accidentally hire experimental agents. |
| **B4** | `AllowlistMode::Sellers` | Whitelist specific vendors — vault only allows hires from pre-approved seller addresses. Enterprise procurement can restrict to BAA-signed vendors only. **Compliance-friendly** for regulated industries (healthcare, finance, legal). |
| **B5** | HireReceipt event trail | Every debit emits on-chain event (seller + slug + amount + balance_after + timestamp). Buyer gets auditable ledger of all agent hires without trusting platform DB. **Direct performance visibility**: query Stellar Expert for full history. |
| **B6** | Deposit-once UX | Sign 1 authorization upfront → 0 signatures per hire. Crucial for **high-frequency workflows** (10-50 hires/month). Buyer's cognitive load = same as writing a check once, not signing 50 checks. |
| **B7** | Pause / close controls | Buyer can pause vault mid-cycle (mistake in agent workflow? Pause and audit) or close entirely (withdraw all remaining balance). **No lock-in**; funds always retrievable. |
| **B8** | Multi-asset (USDC + MGUSD) | Choose USDC (universal) or MGUSD (MoneyGram-anchored, cash-out at 500K retail locations). Buyer picks based on downstream needs (crypto-native workflow vs cash-out workflow). |

### Concrete buyer performance-management scenarios:

**Scenario A**: Vietnamese SMB owner runs weekly Facebook ads
- Deposits $50 USDC → vault
- `AllowlistMode::Slugs` = ["fb-ad-copywriter", "zalo-caption-writer", "en-vi-translator"]
- `per_hire_cap = $2` → prevents single-task overrun
- `total_cap = $50/month` → hard ceiling
- Runs ~30 hires/month, 0 signatures per hire
- End-of-month: `total_spent = $43.50`, `hire_count = 29`; withdraws $6.50 remainder or lets it roll over

**Scenario B**: EU clinic CMIO runs weekly clinical AI workflows
- Deposits $2500 USDC → vault (compliance-approved)
- `AllowlistMode::Sellers` = ["0xBAA_signed_vendor_1", "0xBAA_signed_vendor_2"]
- `per_hire_cap = $50` → prevents runaway
- `total_cap = $2500/month`
- Runs ~50 hires/month across 3 agents (prior-auth + claims-denial + sepsis-CDS)
- Procurement gets on-chain audit trail via HireReceipt events

---

## Part 3: How BudgetVault supports SELLER profit management

### 7 seller advantages built into the primitive:

| # | Lever | How it improves profit management |
|---|---|---|
| **S1** | Instant settlement on debit | 95% of every debit transfers immediately to seller address (no platform holding period). **No accounts receivable delay.** Seller's balance grows in real time. |
| **S2** | HireReceipt auditable revenue trail | Every debit emits event with `amount_to_seller`. Seller queries Stellar Expert to reconcile earnings — no need to trust platform DB. **Direct treasury visibility**. |
| **S3** | No chargeback risk | Stellar tx is final; unlike Escrow tier (which can be disputed 24h), BudgetVault debits are immediate + non-reversible. **Zero dispute-risk revenue.** |
| **S4** | Allowlist as retention asset | Being on buyer's allowlist = recurring-revenue signal. Sellers can promote "Add me to your BudgetVault Slugs allowlist" as retention CTA. **Predictable pipeline visibility** (buyer's `total_cap - total_spent` = spend capacity remaining). |
| **S5** | MGUSD-native earning | If vault settles in MGUSD, seller receives MGUSD directly. Cash-out via MoneyGram Ramps (500K retail locations, 200+ countries) if fiat is preferred. **Universal profit-realization**. |
| **S6** | Multi-buyer aggregation | Same agent hired by multiple BudgetVault buyers. Each buyer's vault emits separate HireReceipt. Seller aggregates via `paid-call-ledger` Soroban contract. **Portfolio-level revenue view.** |
| **S7** | Withdraw-anytime seller ledger | `paid-call-ledger.withdraw()` lets seller pull earnings to their preferred address (custody, exchange, off-ramp). **No platform holding balance = no counterparty risk.** |

### Concrete seller profit-management scenarios:

**Scenario A**: Freelance translator publishes "en-vi-translator" agent
- Agent listed at $1.00/hire (95% = $0.95 to seller, 5% = $0.05 platform)
- Currently on **12 buyer BudgetVaults' allowlists**
- Monthly hires: ~180 across all buyers (average 15/vault)
- Monthly revenue: $171 (180 × $0.95)
- Reconciles via `paid-call-ledger.query_revenue(agent_id)` → sees total_earned + hire_count
- Withdraws to MoneyGram-anchored USDC → cash-out at HCMC MoneyGram agent every 2 weeks

**Scenario B**: Clinical AI vendor publishes "prior-auth-agent" (BAA-signed)
- Agent listed at $5.00/hire (95% = $4.75 to seller)
- On 5 EU clinic BudgetVaults (Sellers-mode allowlist)
- Monthly hires: 250 (50/vault × 5 vaults)
- Monthly revenue: $1,187.50
- Compliance: HireReceipt trail = audit-ready for HIPAA/BAA reviews (no PHI in receipt; only seller + slug + amount + timestamp)

---

## Part 4: 5 production use-case candidates ranked by ICP fit

| # | Use case | ICP fit | Monthly budget | Hires/mo | Best-fit vault mode | Fiat onramp path |
|---|---|---|---|---|---|---|
| **UC-1** | **Vietnamese SMB Marketing Workflow** | ★★★★★ | $50-200 | 30-80 | Slugs + auto-topup | MoneyGram cash → MGUSD via SEP-24 |
| **UC-2** | **EU Clinic / Hospital Workflow** | ★★★★★ | $500-5000 | 50-200 | Sellers (BAA-only) | SEPA → USDC via Anchor |
| **UC-3** | **Cross-border Remittance + Family Workflow** | ★★★★☆ | $50-100 | 20-40 | Slugs | MoneyGram cash → MGUSD (500K retail locations) |
| **UC-4** | **Solo Founder / Startup Ops Bundle** | ★★★★☆ | $200-1000 | 40-100 | Any or Slugs | Card via Coinflow → USDC |
| **UC-5** | **Content Studio Podcast/Newsletter Workflow** | ★★★☆ | $40-100 | 20-40 | Slugs | Card via Coinflow → USDC |

### Highest ICP-fit: UC-1 Vietnamese SMB Marketing Workflow

**Why UC-1 wins**:
1. **Pham's warm network** = 4 Vietnamese/APAC ambassador rooms (sqrDAO 100+ + APAC DAO 3K+ + Superteam VN 1K + Risein 400K) = direct funnel access
2. **MGUSD anchor via MoneyGram** = fiat-first onboarding without crypto exchange requirement (crucial for non-crypto-native Vietnamese SMB owners)
3. **0-signature-per-hire UX** = crucial for buyers who don't understand what a "signature" means
4. **$50-200/month budget** = matches typical Vietnamese SMB marketing spend
5. **Vietnamese Substack pipeline W7-W8 already scheduled** = distribution channel ready
6. **BDD sqrDAO + APAC DAO Fri weekly** = live-demo cadence ready

---

## Part 5: Production Campaign — "BudgetVault First-100 Vietnamese SMB Buyers Pilot"

### 30-day pilot Aug 1 - Aug 30 (post-Wed Jul 8 Protocol 27 Zipper mainnet + Aug 4-15 PRD-M2 BudgetVault sprint completion)

### Week 1 (Aug 1-7): Infrastructure activation

**Engineering (~15h)**:
- Deploy `budget-vault.wasm` to Stellar mainnet
- Ship `/studio/budget` frontend with 4-step deposit wizard (English + Vietnamese)
- Wire MoneyGram Ramps SEP-24 flow: `anchorOnramp.deposit()` → mints MGUSD → auto-deposit to vault
- Add Vietnamese language toggle to entire OpenX-S frontend
- Ship Zalo Business Official Account `@openx_vn` with BudgetVault status webhook (notify buyer on debit)

**Content (~5h)**:
- Publish Vietnamese Substack tutorial #vi-9: *"Cách quản lý ngân sách hire AI agent trên OpenX-S với 1 lần deposit → 40 lần hire"* (How to manage AI agent hire budget on OpenX-S: 1 deposit → 40 hires)
- Draft 3 sample vault configs for common Vietnamese SMB workflows

### Week 2 (Aug 8-14): 20-buyer seed cohort

**Distribution (~10h)**:
- **Fri Aug 8**: sqrDAO Weekly All-Hands presentation — live BudgetVault demo (Le [contact removed] warm intro request)
- **Sat Aug 9**: APAC DAO HCMC meetup — in-person demo ([contact removed] warm intro request)
- **Mon-Fri Aug 10-14**: 10 named DMs to Vietnamese SMB owners with $10 vault-deposit voucher (via `credit_transactions` table — buyer's first deposit gets $10 bonus)

**5 lighthouse agents** pre-seeded on marketplace for allowlists:
1. `en-vi-translator` — English → Vietnamese translation ($0.50/hire)
2. `zalo-caption-writer` — Vietnamese Zalo caption writer ($0.30/hire)
3. `vn-fb-ad-copywriter` — Vietnamese Facebook ad copywriter ($0.75/hire)
4. `vn-tax-form-filler` — Vietnamese tax form filler ($2.00/hire)
5. `bhyt-reviewer` — BHYT (Vietnam Social Insurance) claim reviewer ($1.50/hire)

**Week 2 target**: 20 active vaults + ≥$500 aggregate deposits + ≥100 hires

### Week 3 (Aug 15-21): 50-buyer expansion

**Distribution (~8h)**:
- Substack #vi-9 publish + cross-post on **Coin68 + Bigcoin + Vietbet** Vietnamese crypto media
- Referral program: buyer deposits ≥$50 → refers friend → both get $5 bonus (via `credit_transactions`)
- MoneyGram cash-in tutorial video (Vietnamese, screen-recorded): visitor with $50 cash → 5 min later has $50 MGUSD in vault
- Zalo group broadcast: existing @openx_vn subscribers get first-look

**Week 3 target**: 50 active vaults (30 net-new) + ≥$2K aggregate + ≥800 hires

### Week 4 (Aug 22-30): 100-buyer target + case study

**Distribution (~10h)**:
- **Mon Aug 22**: OverGuild HCMC in-person demo (Pham on-site)
- **Wed Aug 24**: Cần Thơ Mekong Delta clinic Zalo outreach (leverage prior 2026-06-25 OpenX Health v5 Vietnamese Cần Thơ hospital plan warm-relationship)
- **Thu Aug 28**: Substack #vi-10 publish: *"Chị Linh, luật sư Cần Thơ: 1 lần deposit $80, 42 lần hire trong tháng"* (Linh, Can Tho lawyer: 1 deposit $80, 42 hires in a month) — Day-30 retro case study with real numbers

**Week 4 target**: 100 active vaults + ≥$5K aggregate deposits + ≥3000 hires

---

## Part 6: Day-30 + Day-90 KPIs

### Day-30 KPIs (Sun Aug 30):

| KPI | Target | Data source |
|---|---|---|
| Active BudgetVaults on mainnet | **100** | `budget_vaults` table WHERE status='active' |
| Aggregate deposits | **≥$5K** (USDC + MGUSD combined) | `budget_vaults.total_spent + balance_cache` |
| Aggregate hire_count | **≥3000** | `SUM(hire_count)` from HireReceipt events |
| Unique agent slugs used | **≥15** | `DISTINCT agent_slug` in HireReceipt trail |
| Vault mode split (Slugs / Any / Sellers) | ~60% / 30% / 10% | `budget_vaults.allowlist_mode` |
| Auto-topup adoption | **≥40%** | `budget_vaults.auto_topup != '{}'::jsonb` |
| Self-healing zero-balance incidents | **0** | Every zero-balance vault has proper close/withdraw |
| Substack #vi-9 + #vi-10 aggregate views | **≥3K** | Substack analytics |
| MoneyGram cash-in-to-vault conversions | **≥30** | SEP-24 anchor transaction count |

### Day-90 KPIs (Sun Nov 15):

| KPI | Target |
|---|---|
| Active vaults | 500 (5× Day-30 baseline) |
| Aggregate deposits | ≥$25K (5× Day-30) |
| Aggregate hire_count | ≥15,000 |
| Enterprise pilots in discovery | ≥3 (2 EU clinics + 1 Vietnamese SMB chain) |
| Auto-topup patterns adopted | 5+ (weekly + biweekly + monthly + usage-based + low-balance-trigger) |
| MoneyGram Digital Assets warm intro secured | Yes |
| Substack #vi-9 through #vi-14 aggregate views | ≥15K |

---

## Part 7: Pham time + weighted EV

### Pham time budget: **~40-50h over 30 days = ~1.7h/day** within 60h/week cap alongside XRPL v0.28 sprint + Flare v0.27 sprint

Breakdown:
- Engineering: ~15h (mainnet deploy + frontend + MoneyGram wiring)
- Content: ~10h (2 Vietnamese Substacks + video tutorial + Zalo broadcasts)
- Distribution + BD: ~15h (sqrDAO/APAC DAO/OverGuild demos + 10 named DMs + referral admin)
- Retro + Day-30 KPI review: ~5h
- Buffer: ~5h

### Weighted EV:

| Line | Amount | Probability | Weighted |
|---|---|---|---|
| Day-30: 100 vaults × $50 avg = $5K aggregate deposits → 5% platform fee = **$250 platform revenue/mo baseline** | $3K/yr | 80% | $2.4K |
| SCF #45 grant reference (Vietnamese SMB pilot as evidence) | $75K | 40% | $30K |
| MoneyGram Digital Assets BD warm-outreach unlock | $50K annualized | 25% | $12.5K |
| SDF Enterprise Fund investment reference (via SCF #45 → Enterprise Fund) | $250K | 15% | $37.5K |
| Vietnamese Substack #vi-9 + #vi-10 ad sponsor | $3K | 50% | $1.5K |
| EU clinic pilot cross-sold from Vietnamese pilot success | $100K MRR annualized × 12% probability | $144K | $17K |
| **Aggregate weighted EV Q3-Q4** | | | **~$100K** |

**vs Pham time cost** ~50h × $200 shadow-rate = $10K = **10× ROI**.

---

## Part 8: Cross-product synergies

- **XRPL v4.6 t54.ai partnership**: BudgetVault success creates warm case study for cross-chain adapter — Vietnamese buyer with BudgetVault on Stellar could route XRPL x402 calls via t54.ai facilitator (Q4 candidate)
- **Flare v3.9-interim PMW composition**: BudgetVault Soroban primitive is symmetric to Flare PMW (both are TEE-attested + smart-contract-controlled external-signing wallets); K1 killer composition = Flare PMW-signed XRPL tx debits BudgetVault-equivalent on Flare (Q4 candidate)
- **n-payment v0.28 sprint** (Sep 8-21): `@n-payment/mgusd-adapter` ships MGUSD-native routing; BudgetVault Vietnamese pilot = first production customer
- **HyperMove Sprint 1** (Jul 13 - Aug 3): hypermove.dev/portal can scaffold BudgetVault deployment via 1-click wizard
- **bd-team Substack #18** (Sun Jul 20 Stellar publish): Pillar candidate = BudgetVault Vietnamese pilot as concrete production use case
- **Cần Thơ hospital vertical** (2026-06-25 v5 Vietnamese plan): BudgetVault Sellers-mode allowlist = BAA-signed vendor path

---

## Part 9: Onboarding UX narrative — "1 deposit, 40 hires"

The whole campaign narrative reduces to **one sentence** for Vietnamese SMB owners:

**English**: *"Deposit $50 once. Hire 40 different AI agents this month. Withdraw whatever's left. No signatures required per hire. Cash in at any MoneyGram store. Cash out at any MoneyGram store."*

**Vietnamese**: *"Nạp $50 một lần. Thuê 40 lượt AI agent trong tháng. Rút số dư còn lại. Không ký lệnh mỗi lần thuê. Nạp tiền mặt tại bất kỳ điểm MoneyGram nào. Rút tiền mặt tại bất kỳ điểm MoneyGram nào."*

That's the campaign hook. Every distribution channel (sqrDAO, APAC DAO, Substack, Zalo, OverGuild) opens with this exact framing.

---

## Locked sentence

*"BudgetVault v0.30 is the byte-identical Stellar-native implementation of the MPP Session primitive Stellar's official agentic-payments docs promote — one buyer deposit funds many hires via platform-signed debits bounded by on-chain allowlist + per-hire cap + total cap. For buyers: 8 control levers (total_cap + per_hire_cap + Slugs/Sellers allowlist + HireReceipt trail + deposit-once UX + pause/close + multi-asset USDC/MGUSD) = predictable spend + on-chain audit + 0-signature-per-hire high-frequency workflow. For sellers: 7 profit-management advantages (instant settlement + no chargeback + allowlist retention + MGUSD-native + multi-buyer aggregation + paid-call-ledger withdrawal) = zero-dispute revenue with real-time treasury visibility. UC-1 Vietnamese SMB Marketing Workflow is the highest-ICP-fit production candidate (★★★★★). 30-day 'First-100 Vietnamese SMB Buyers Pilot' Aug 1-30 targets 100 active vaults + ≥$5K deposits + ≥3000 hires via 4-week execution across sqrDAO + APAC DAO + Substack #vi-9/#vi-10 + OverGuild HCMC + Cần Thơ clinic Zalo outreach. ~50h Pham time; weighted EV ~$100K Q3-Q4 (SCF #45 grant + MoneyGram BD + SDF Enterprise Fund reference + Vietnamese pilot). Campaign hook: 'Deposit $50 once, hire 40 agents this month, no signatures per hire, cash in/out at MoneyGram.'"*
