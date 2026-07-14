# 03 · PRD-M2 — MGUSD Deposit-to-Trustless-Escrow + Budget Management

**Full PRD for adding a Soroban BudgetVault contract enabling buyers to deposit MGUSD once and hire many agents from that pooled budget.**

**Sprint window**: Mon Aug 18 – Fri Sep 5 (3 weeks, ~50h engineering + ~6h BD).
**Feature flag**: cascading `FEATURE_M2_BUDGET_VAULT` + `FEATURE_M2_HIRE_FROM_BUDGET` + `FEATURE_M2_AUTO_TOPUP` sub-flags under `FEATURE_OPENX_S_MGUSD` master.
**Depends on**: PRD-M1 shipped (MGUSD as first-class asset + x402 v2 compliance) — M2 assumes MGUSD paywall is live.

---

## 🎯 Objective

Enable buyers to deposit **MGUSD once into a Soroban BudgetVault** contract they own, then hire **many agents** with **server-side deductions** (no per-hire wallet signature). Buyer can set per-agent caps + auto-topup rules + withdraw remainder anytime. Trustless: only the buyer's wallet can sign withdraw; server has read-only access to trigger hires against the buyer-authorized allowlist.

**Compare to PRD-T (existing single-release TW escrow)**: PRD-T = 1 hire = 1 escrow contract = 4 buyer signatures per hire (deploy + fund + approve + release). PRD-M2 = 1 vault contract = many hires = 1 deposit signature + N server-side deductions + 1 withdraw signature. **Two escrow patterns coexist**: PRD-T for high-value single hires with full lifecycle control; PRD-M2 for multi-hire budget flow where per-hire UX friction dominates.

---

## 📐 6 Sub-modules

### M2.1 · BudgetVault Soroban contract

**Purpose**: new Soroban smart contract that holds a buyer's MGUSD balance + allowlist of authorized agent slugs (or "any agent") + per-agent caps + total-budget cap. Only buyer can deposit + withdraw + modify allowlist. Server (OpenX-S platform) can call `debit_for_hire()` bounded by allowlist rules.

**Files**:
- `packages/soroban-contracts/budget-vault/Cargo.toml` (NEW)
- `packages/soroban-contracts/budget-vault/src/lib.rs` (NEW; ~450 Rust LOC + ~200 test LOC)

**Contract interface**:

```rust
#[contract]
pub struct BudgetVault;

#[contracttype]
#[derive(Clone)]
pub struct VaultConfig {
    pub buyer: Address,
    pub asset: Address,              // MGUSD SAC contract address
    pub platform: Address,           // OpenX-S platform address (debit authority)
    pub total_cap: i128,             // total budget cap (0 = unlimited)
    pub per_hire_cap: i128,          // per-hire max spend (0 = no per-hire cap)
    pub allowlist_mode: AllowlistMode,
    pub created_at: u64,
}

#[contracttype]
#[derive(Clone)]
pub enum AllowlistMode {
    Any,                             // any agent can be hired
    Slugs(Vec<Symbol>),              // only specific agent slugs
    Sellers(Vec<Address>),           // only specific seller addresses
}

#[contractimpl]
impl BudgetVault {
    /// Deploy + initialize. Only callable once.
    pub fn init(env: Env, config: VaultConfig) { /* ... */ }
    
    /// Buyer deposits MGUSD into the vault. Requires buyer's SEP-41 auth.
    pub fn deposit(env: Env, amount: i128) { /* transfer amount from buyer to contract */ }
    
    /// Server debits vault for a hire. Requires platform's Soroban auth
    /// (platform signature + allowlist + per-hire cap enforced by contract).
    pub fn debit_for_hire(env: Env, seller: Address, amount: i128, agent_slug: Symbol) 
        -> HireReceipt { 
        // 1. Verify caller is `config.platform` (via require_auth)
        // 2. Enforce allowlist rules (Any / Slugs / Sellers)
        // 3. Enforce per_hire_cap
        // 4. Enforce total_cap (deduct from balance)
        // 5. Split 95/5: 95% → seller, 5% → platform
        // 6. Emit HireEvent(buyer, seller, agent_slug, amount, tx_id)
        // 7. Return HireReceipt with tx_id
    }
    
    /// Buyer withdraws remaining balance to their wallet. Requires buyer's auth.
    pub fn withdraw(env: Env, amount: i128) { /* transfer amount to buyer */ }
    
    /// Buyer modifies allowlist. Requires buyer's auth.
    pub fn set_allowlist(env: Env, mode: AllowlistMode) { /* ... */ }
    
    /// Public view: current balance in the vault (self-healing check).
    pub fn balance(env: Env) -> i128 { /* query MGUSD SAC balance of vault contract */ }
    
    /// Public view: total lifetime spend from this vault.
    pub fn total_spent(env: Env) -> i128 { /* sum from storage counter */ }
    
    /// Public view: cumulative hire count.
    pub fn hire_count(env: Env) -> u64 { /* storage counter */ }
    
    /// Public view: last N hires (for audit trail).
    pub fn recent_hires(env: Env, n: u32) -> Vec<HireEvent> { /* ... */ }
}

#[contracttype]
pub struct HireReceipt {
    pub tx_id: BytesN<32>,
    pub seller: Address,
    pub agent_slug: Symbol,
    pub amount_gross: i128,
    pub amount_to_seller: i128,   // 95%
    pub amount_to_platform: i128, // 5%
    pub timestamp: u64,
}
```

**Security invariants** (enforced by Soroban `require_auth` + explicit checks):
- Only buyer can deposit, withdraw, modify allowlist
- Only platform address can `debit_for_hire`
- `debit_for_hire` enforces `amount ≤ per_hire_cap` (if set)
- `debit_for_hire` enforces `balance - amount ≥ 0` (revert otherwise)
- `debit_for_hire` enforces allowlist match (revert if agent_slug not in allowlist)
- `withdraw` cannot exceed current vault balance
- `set_allowlist` is atomic (no partial-update inconsistency)

**Acceptance criteria** (8):
- [ ] `cargo build --workspace` compiles budget-vault contract
- [ ] `cargo test` unit tests pass for all 4 entrypoints + all 3 allowlist modes + all edge cases (empty allowlist / max per-hire cap / balance underflow / caller not authorized)
- [ ] Testnet deploy: contract instantiated with valid config, address written to `.env.local` as `STELLAR_BUDGET_VAULT_WASM_HASH`
- [ ] Optimizer produces WASM ≤32KB
- [ ] Gas budget: `deposit`/`withdraw` ≤120 ops; `debit_for_hire` ≤200 ops
- [ ] `balance()` returns 0 for freshly-deployed contract
- [ ] Deploying with `AllowlistMode::Sellers(vec![addr1, addr2])` then attempting hire against unrelated seller reverts
- [ ] Attempting `withdraw` more than balance reverts with clear error

---

### M2.2 · Budget deposit flow (API + frontend)

**Purpose**: buyer signs one Soroban tx that (a) deploys a fresh BudgetVault contract instance for them, (b) initializes it with their config (allowlist + caps), (c) deposits initial MGUSD amount.

**Files**:
- `packages/api/src/services/stellar/budgetVault.ts` (NEW; ~280 LOC)
- `packages/api/src/routes/v3-marketplace.ts` (MODIFIED; ~100 LOC delta — adds `/v3/marketplace/budget/*` sub-routes)
- `packages/shared/migrations/042_budget_vaults.sql` (NEW; ~50 SQL lines)
- `packages/frontend/src/app/studio/budget/page.tsx` (NEW; ~350 LOC TSX) — budget dashboard
- `packages/frontend/src/components/BudgetDepositWizard.tsx` (NEW; ~280 LOC TSX)

**Schema (mig 042)**:

```sql
CREATE TABLE IF NOT EXISTS budget_vaults (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_address   TEXT NOT NULL,
  contract_address TEXT UNIQUE NOT NULL,          -- Soroban contract address after deploy
  asset_code      TEXT NOT NULL DEFAULT 'MGUSD',  -- extensible; today MGUSD/USDC
  sac_contract    TEXT NOT NULL,                  -- SEP-41 SAC address
  network         TEXT NOT NULL CHECK (network IN ('testnet', 'mainnet')),
  total_cap       NUMERIC(20,7),                  -- NULL = unlimited
  per_hire_cap    NUMERIC(20,7),                  -- NULL = no cap
  allowlist_mode  TEXT NOT NULL CHECK (allowlist_mode IN ('any', 'slugs', 'sellers')),
  allowlist       JSONB DEFAULT '[]',
  balance_cache   NUMERIC(20,7),                  -- last-known balance (self-healing)
  balance_cached_at TIMESTAMPTZ,
  total_spent     NUMERIC(20,7) NOT NULL DEFAULT 0,
  hire_count      INT NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'paused')),
  auto_topup      JSONB DEFAULT '{"enabled":false}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS budget_vaults_buyer_idx ON budget_vaults (buyer_address);
CREATE INDEX IF NOT EXISTS budget_vaults_status_idx ON budget_vaults (status);

-- Link paid_calls to vaults (nullable — direct-x402 hires have NULL vault_id)
ALTER TABLE paid_calls ADD COLUMN IF NOT EXISTS vault_id UUID REFERENCES budget_vaults(id);
CREATE INDEX IF NOT EXISTS paid_calls_vault_idx ON paid_calls (vault_id);
```

**API endpoints**:

```
POST /v3/marketplace/budget/deploy
  Body: { asset_code, total_cap, per_hire_cap, allowlist_mode, allowlist, initial_deposit }
  Returns: { xdr, vault_id, contract_address_placeholder }
  Behavior: builds unsigned XDR bundle (deploy_wasm + init + deposit); buyer signs client-side.

POST /v3/marketplace/budget/confirm-deploy
  Body: { vault_id, signed_xdr, submitted_tx_hash }
  Behavior: submits tx to Stellar Horizon; on success writes budget_vaults row with resolved contract_address; returns updated row.

GET /v3/marketplace/budget/me
  Returns: [{ vault_id, contract_address, asset_code, balance, total_spent, hire_count, status, allowlist_mode, allowlist, auto_topup }]
  Behavior: lists all vaults owned by req.buyer_address; queries on-chain balance for each (with 60s cache in balance_cache column).

POST /v3/marketplace/budget/:vault_id/topup
  Body: { amount }
  Behavior: builds XDR for buyer to deposit additional MGUSD into existing vault.

POST /v3/marketplace/budget/:vault_id/withdraw
  Body: { amount }
  Behavior: builds XDR for buyer to withdraw MGUSD back to their wallet.

POST /v3/marketplace/budget/:vault_id/allowlist
  Body: { mode, slugs?, sellers? }
  Behavior: builds XDR for buyer to update on-chain allowlist.

POST /v3/marketplace/budget/:vault_id/close
  Body: {}
  Behavior: builds XDR for buyer to withdraw ALL remaining balance + mark vault status=closed.
```

**Deploy wizard UX** (`BudgetDepositWizard.tsx` — 4-step flow):

```
Step 1 — Deposit amount + asset (default MGUSD; USDC toggle)
Step 2 — Configure limits (total budget cap + per-hire cap; optional)
Step 3 — Configure allowlist:
  ◉ Any agent (open budget for any hire)
  ◯ Specific agents (multi-select from concierge)
  ◯ Specific sellers (multi-select from marketplace)
Step 4 — Review + sign
  - Shows XDR summary + tx fee estimate
  - Freighter/Albedo/Hana signs
  - On success: redirect to /studio/budget with new vault card
```

**Acceptance criteria** (7):
- [ ] Migration 042 applies cleanly
- [ ] `POST /v3/marketplace/budget/deploy` returns valid XDR that clients can sign
- [ ] Signed XDR submitted via `/confirm-deploy` results in on-chain vault contract deployed + initialized + funded in single atomic tx bundle
- [ ] `budget_vaults` row inserted with correct `contract_address` (from resolved Soroban ID)
- [ ] `GET /v3/marketplace/budget/me` returns vault with `balance` matching on-chain query
- [ ] Deploy wizard end-to-end on testnet: buyer completes 4 steps → vault visible in dashboard in <30s
- [ ] Freighter + Albedo + Hana wallets all sign the deploy bundle successfully

---

### M2.3 · Hire-from-budget flow

**Purpose**: when buyer has an active vault, hitting `POST /api/v1/<slug>` uses the vault to pay (server calls `debit_for_hire()`) instead of requiring a fresh x402 signature.

**Files**:
- `packages/api/src/middleware/stellarPaymentGate.ts` (MODIFIED; ~100 LOC delta — add vault path branching)
- `packages/api/src/services/stellar/budgetVault.ts` (add `debitForHire` method)

**Flow**:

```typescript
// packages/api/src/middleware/stellarPaymentGate.ts (extended)
export const stellarPaymentGate = async (req, res, next) => {
  const agent = await resolveAgent(req.params.slug);
  const asset = await getAssetByCode(agent.pricing.asset_code || 'USDC', network);
  const amount = agent.pricing[asset.code.toLowerCase()];

  // NEW M2 branch: check for X-BUDGET-VAULT header — buyer opts to pay from vault
  const vaultHeader = req.header('X-BUDGET-VAULT');
  if (vaultHeader) {
    const vault = await budgetVaultService.getByContractAddress(vaultHeader);
    if (!vault) return res.status(400).json({ error: 'vault_not_found' });
    if (vault.buyer_address !== req.header('X-BUYER-ADDRESS')) {
      return res.status(403).json({ error: 'vault_ownership_mismatch' });
    }
    if (vault.asset_code !== asset.code) {
      return res.status(400).json({ error: 'vault_asset_mismatch', vault_asset: vault.asset_code, required: asset.code });
    }
    // Enforce allowlist server-side (matches on-chain enforcement)
    if (!isAllowedByVault(vault, agent.slug, agent.owner_address)) {
      return res.status(403).json({ error: 'agent_not_in_allowlist' });
    }
    // Enforce per-hire cap
    if (vault.per_hire_cap && Number(amount) > Number(vault.per_hire_cap)) {
      return res.status(402).json({ error: 'per_hire_cap_exceeded' });
    }
    // Enforce balance sufficient
    const currentBalance = await budgetVaultService.getOnChainBalance(vault.contract_address);
    if (Number(currentBalance) < Number(amount)) {
      return res.status(402).json({ error: 'insufficient_vault_balance', balance: currentBalance, required: amount });
    }
    // Execute on-chain debit (platform signs; contract enforces buyer-authorized rules)
    const receipt = await budgetVaultService.debitForHire({
      vault_contract: vault.contract_address,
      seller: agent.owner_address,
      amount,
      agent_slug: agent.slug,
    });
    // Update DB counters
    await pool.query(`
      UPDATE budget_vaults 
      SET total_spent = total_spent + $1, hire_count = hire_count + 1, updated_at = NOW()
      WHERE id = $2
    `, [amount, vault.id]);
    await paidCallLedger.record({
      agent_id: agent.id,
      buyer_address: vault.buyer_address,
      amount,
      asset_code: asset.code,
      method: 'budget_vault',
      tx_hash: receipt.tx_id,
      vault_id: vault.id,
    });
    // Trigger auto-topup if balance below threshold (M2.6)
    await budgetVaultService.checkAutoTopup(vault.id);
    
    req.pricedAgent = agent;
    req.receipt = { payment_mode: 'budget_vault', tx_hash: receipt.tx_id, vault_id: vault.id };
    return next();
  }

  // ... rest of x402 flow from M1.3 (fallback if no vault header)
};
```

**Update `paid_calls` method enum** in mig 042:

```sql
ALTER TABLE paid_calls DROP CONSTRAINT IF EXISTS paid_calls_method_check;
ALTER TABLE paid_calls
  ADD CONSTRAINT paid_calls_method_check
  CHECK (method IN ('stellar_x402', 'privacy_pool', 'escrow', 'budget_vault', 'credit', 'free', 'demo'));
```

**Acceptance criteria** (7):
- [ ] Hire against active vault with allowlist=Any succeeds without wallet signature (0 buyer confirmations)
- [ ] Hire against vault whose allowlist excludes agent returns 403 with `agent_not_in_allowlist`
- [ ] Hire exceeding per-hire cap returns 402 with `per_hire_cap_exceeded`
- [ ] Hire against vault with insufficient balance returns 402 with `insufficient_vault_balance` + current balance
- [ ] `paid_calls` row has method='budget_vault' + non-null `vault_id`
- [ ] `budget_vaults.total_spent` + `hire_count` correctly incremented after each hire
- [ ] On-chain vault balance decreases by exact hire amount (verify via `budgetVaultService.getOnChainBalance`)

---

### M2.4 · Refund + withdraw

**Purpose**: buyer can withdraw remaining vault balance anytime (partial or full). Full withdraw closes the vault.

**Files**:
- `packages/api/src/services/stellar/budgetVault.ts` (add `buildWithdrawXdr` + `confirmWithdraw`)
- `packages/api/src/routes/v3-marketplace.ts` (add `/withdraw` sub-route)

**Acceptance criteria** (5):
- [ ] Partial withdraw: buyer signs 1 tx, balance decreases on-chain + DB cache updates
- [ ] Full withdraw: buyer signs 1 tx, on-chain balance = 0, DB row status transitions to `closed`
- [ ] Withdraw exceeding balance reverts on-chain (contract enforces)
- [ ] Closed vault cannot receive new hires (M2.3 middleware returns 400)
- [ ] Closed vault can be re-opened by owner (call `set_allowlist` again to reactivate)

---

### M2.5 · Budget dashboard UI

**Purpose**: unified `/studio/budget` route showing all vaults + balances + spend history + allowlist config + auto-topup rules.

**Files**:
- `packages/frontend/src/app/studio/budget/page.tsx` (NEW; ~350 TSX LOC)
- `packages/frontend/src/components/VaultCard.tsx` (NEW; ~180 TSX LOC)
- `packages/frontend/src/components/VaultSpendHistory.tsx` (NEW; ~140 TSX LOC)
- `packages/frontend/src/hooks/useBudgetVaults.ts` (NEW; ~90 TSX LOC)

**UX**:

```
/studio/budget
  ┌──────────────────────────────────────────┐
  │ + Deposit MGUSD to new budget            │  ← M2.2 wizard trigger
  └──────────────────────────────────────────┘

  ┌──────────────────────────────────────────┐
  │ 🟢 Vault #1  [Active] · Any agent        │
  │ Balance: 82.50 MGUSD                     │
  │ Total spent: 17.50 MGUSD · 8 hires       │
  │ Auto-topup: OFF                          │
  │ [Topup]  [Modify allowlist]  [Withdraw]  │
  │ ▼ Recent hires (last 5)                  │
  │   • en-vi-translator · 3.00 MGUSD · 5m   │
  │   • legal-review     · 5.00 MGUSD · 1h   │
  │   • ...                                  │
  └──────────────────────────────────────────┘

  ┌──────────────────────────────────────────┐
  │ 🟢 Vault #2  [Active] · Specific agents  │
  │ Balance: 12.30 USDC                      │
  │ ...                                      │
  └──────────────────────────────────────────┘
```

**Acceptance criteria** (5):
- [ ] Page loads with all user's vaults; balances match on-chain query within 60s cache
- [ ] Vault card shows correct status badge + asset icon
- [ ] Spend history shows last 20 hires with agent slug + amount + timestamp
- [ ] "Modify allowlist" opens modal → buyer signs → on-chain update completes
- [ ] "Withdraw" opens modal with amount slider → buyer signs → balance updates

---

### M2.6 · Auto-topup rules

**Purpose**: buyer sets *"when vault balance drops below X, auto-deposit Y from my Stellar wallet"* — enables set-and-forget UX for recurring agent workflows.

**Files**:
- `packages/api/src/services/stellar/autoTopupService.ts` (NEW; ~200 LOC)
- Cron job (added to existing `worker` process): every 15 minutes, check all vaults with `auto_topup.enabled=true` and trigger topup if `balance < threshold`

**Config shape** (stored in `budget_vaults.auto_topup` JSONB):

```json
{
  "enabled": true,
  "threshold_amount": "10.0",     // when balance drops below 10 MGUSD
  "topup_amount": "50.0",         // deposit 50 MGUSD
  "max_daily_topups": 3,          // safety limit
  "buyer_signed_authorization": "<Soroban auth entry XDR pre-signed for topup delegation>"
}
```

**Security model**: buyer pre-signs a **delegation authorization** (Soroban auth entry with limited scope: `deposit(vault, amount) ≤ topup_amount × max_daily_topups`). Server holds this delegation and can execute topup transfers within scope. Buyer can revoke anytime.

**Acceptance criteria** (6):
- [ ] Buyer configures auto-topup via `POST /v3/marketplace/budget/:vault_id/auto-topup` with rule + delegated signature
- [ ] Cron scans every 15min; when balance < threshold, executes topup via server-side auth
- [ ] Daily topup counter enforced (>max_daily_topups → skip + notify)
- [ ] Buyer can disable via `POST /v3/marketplace/budget/:vault_id/auto-topup/disable`
- [ ] `budget_vaults` row logs each auto-topup event
- [ ] Delegated signature has explicit expiry (default 30 days; buyer refreshes on-demand)

---

## 🧪 Testing

**New smoke test**: `scripts/smoke-budget-vault-e2e.ts` (~200 LOC).

Flow:
1. Buyer wallet holds 100 TMGUSD (seed from M0 testnet faucet)
2. Deploy new BudgetVault via `POST /v3/marketplace/budget/deploy` with `total_cap=50, per_hire_cap=5, allowlist=Any, initial_deposit=50`
3. Verify vault contract deployed + balance = 50 TMGUSD + `budget_vaults` row created with status=active
4. Hire en-vi-translator ($3) via `POST /api/v1/en-vi-translator` with `X-BUDGET-VAULT: <contract_address>` header → expect 200 + no wallet signature required
5. Verify vault balance = 47 TMGUSD on-chain + `paid_calls.vault_id` non-null + `budget_vaults.total_spent=3` + `hire_count=1`
6. Hire agent-B ($5) → same success path → balance = 42 TMGUSD
7. Attempt hire exceeding per_hire_cap ($6 agent-C) → expect 402 with `per_hire_cap_exceeded`
8. Buyer signs withdrawal for 20 TMGUSD → balance = 22 TMGUSD + `budget_vaults.updated_at` refreshed
9. Buyer signs full close → balance = 0 + status=closed
10. Attempt new hire against closed vault → expect 400 `vault_closed`

---

## 🚦 Ship gate (end of Week 5 — Fri Sep 5)

Proceed to production flip if ALL 5 criteria pass:

1. `smoke-budget-vault-e2e.ts` passes on testnet
2. `smoke-mgusd-x402-e2e.ts` (PRD-M1) still passes (backward compat)
3. `smoke-trustless-escrow-e2e.ts` (PRD-T single-release) still passes (backward compat with PRD-T model)
4. Frontend `/studio/budget` renders correctly on both Freighter + Albedo
5. Master flag `FEATURE_OPENX_S_MGUSD=true` in staging for 48h with zero P0 incidents

If 4/5: proceed with defer on failing item + hotfix within 7 days. If ≤3/5: freeze; retro; extend Week 5 by 5 days.

---

## 📊 Sub-module effort summary

| Sub-module | Files | LOC | Hours |
|---|---|---|---|
| M2.1 BudgetVault Soroban | 2 new (contract + tests) | ~650 Rust | 16h (biggest sub-module — contract security matters) |
| M2.2 Deposit flow (API + wizard) | 5 new/modified | ~950 | 14h |
| M2.3 Hire-from-budget flow | 2 modified | ~120 | 5h |
| M2.4 Refund + withdraw | 2 modified | ~80 | 3h |
| M2.5 Budget dashboard UI | 4 new TSX | ~760 | 8h |
| M2.6 Auto-topup rules | 1 new + cron | ~220 | 4h |
| **Total PRD-M2** | **16 files** | **~2 780 LOC** | **~50h engineering + ~6h BD** |

---

## 🎯 Combined PRD-M1 + PRD-M2 totals

| Metric | PRD-M1 | PRD-M2 | Combined |
|---|---|---|---|
| Files | 13 | 16 | 29 |
| LOC | ~1 310 | ~2 780 | ~4 090 |
| Engineering hours | 40h | 50h | 90h |
| BD hours | 4h | 6h | 10h |
| Migrations | 1 (041) | 1 (042) | 2 |
| New Soroban contracts | 0 (modified 1) | 1 (budget-vault) | 1 + modifications |
| Feature flags | 4 | 3 | 7 |
| Smoke tests | 1 (mgusd-x402) | 1 (budget-vault) | 2 |
| **Total effort** | 44h | 56h | **100h Pham over 5 weeks = ~20h/week** |

---

**Next:** [`04-implementation-tasks.md`](./04-implementation-tasks.md) — 72 bite-sized tasks with day-by-day calendar.
