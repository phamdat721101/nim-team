# Sub-PRD 2 — Wallet tab

**Functional design source of truth**: the prior session's PRD §2
(`../2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md`)
— endpoint shape, breakdown fields, and the OKX-AI-inspired
"one-total-then-breakdown" design decision are all **reused verbatim,
not restated in full here**. This sub-PRD covers only what's different
because it now lives in `packages/agent-portal`.

## 1. File

```
packages/agent-portal/src/app/[agentId]/wallet/page.tsx   (~200 LOC)
```

## 2. Endpoint (unchanged)

```
GET /v3/studio/agents/:id/wallet
```

Same 3-way breakdown (credit share / x402 direct / sub-agent earnings),
same withdraw-threshold read, same `POST /v3/marketplace/seller/withdraw`
call on the Withdraw button — all in `packages/api`, untouched by this
sub-project.

## 3. What's different from the prior session's design

- **Visual density**: the ledger table uses the `table-cell` spacing
  token (design file 01 §4) — more rows visible per screen than the
  marketplace app's typical card spacing would allow, matching the
  operator-tool register decision.
- **Component source**: imports `SetupChecklist` from the new shared
  location `@openx/ui/studio` (architecture file 02 §3), not a local copy.
- **Landing tab**: per shell sub-PRD 1 §3, Wallet is this sub-project's
  default tab when a seller clicks into an agent from the fleet picker —
  reflecting that "how much have I earned" is the most likely first
  question an owner has, distinct from the marketplace app's Overview-
  first default.

## 4. Acceptance criteria

Identical to the prior session's PRD §8 wallet-specific criterion
("breakdown sums to total") — re-run against `packages/agent-portal`'s
build, not duplicated as new logic to test.
