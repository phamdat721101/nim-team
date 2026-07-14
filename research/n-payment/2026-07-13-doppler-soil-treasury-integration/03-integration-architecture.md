# 03 — Integration Architecture

## Design principle

Generalize the *single hard-wired* yield destination in `XrplTreasuryManager` (native XLS-65 vault) into a **pluggable set of `YieldSource`s** governed by a `YieldPolicy`. Reuse the shipped liquid/supplied state machine, `VaultIdStore` persistence, and sweep-debounce. Follow the shipped adapter conventions (SOLID, injected hooks, typed errors).

## New interface — `src/adapters/xrpl-yield.ts`

```ts
export type YieldAsset = 'XRP' | 'RLUSD';
export type CustodyModel = 'self' | 'cedefi' | 'regulated-fund';

export interface YieldQuote {
  sourceId: 'native-sav' | 'doppler' | 'soil';
  asset: YieldAsset;
  aprBps: number;                 // 320 = 3.2%, 800 = 8%
  rateType: 'variable' | 'fixed';
  lockupDays: number;             // 0 = none; SOIL = term
  withdrawalWindowDays: number;   // 0 = instant; Doppler = 7
  permissioned: boolean;          // SOIL = true; Doppler = per T0; native = false
  custody: CustodyModel;
  minDepositUnits: string;        // decimal
  asOfIso: string;                // quote freshness
}

export interface DepositResult { txHash: string; positionId: string; }
export interface WithdrawTicket { ticketId: string; instant: boolean; availableAtIso?: string; }
export interface YieldPosition {
  sourceId: string; asset: YieldAsset;
  principalUnits: string; accruedUnits: string; lockedUntilIso?: string;
}

export interface YieldSource {
  readonly id: 'native-sav' | 'doppler' | 'soil';
  readonly custody: CustodyModel;
  supports(asset: YieldAsset): boolean;
  quote(asset: YieldAsset, amountUnits: string): Promise<YieldQuote>;
  deposit(p: { asset: YieldAsset; amountUnits: string }): Promise<DepositResult>;
  requestWithdraw(p: { positionId: string; amountUnits?: string }): Promise<WithdrawTicket>;
  claim(ticketId: string): Promise<{ txHash: string }>;
  positions(): Promise<YieldPosition[]>;
}
```

Typed errors (mirroring `INITIA_IUSD_INSUFFICIENT`): `YIELD_SOURCE_PERMISSIONED` (SOIL needs KYC), `YIELD_SOURCE_LOCKED` (SOIL term not elapsed), `YIELD_WITHDRAW_PENDING` (Doppler 7-day window), `YIELD_SOURCE_UNAVAILABLE` (native SAV amendment not active).

## Adapters

- **`adapters/xrpl-doppler.ts`** — `custody: 'cedefi'`. `deposit` = XRPL Payment to the Doppler vault address (per T0-confirmed path) with the required destination tag/memo; `requestWithdraw` returns a `WithdrawTicket { instant: false, availableAtIso: +7d }`; `positions` reads accrued via Doppler's read endpoint (or on-ledger balance of the position). Injected hook `dopplerDepositAddress(asset)` + optional `dopplerReadClient` so the wire path is swappable per T0 findings.
- **`adapters/xrpl-soil.ts`** — `custody: 'regulated-fund'`, `permissioned: true`. `quote` works without permission (public rates); `deposit` throws `YIELD_SOURCE_PERMISSIONED` unless an injected `soilParticipant` credential is present; `requestWithdraw` respects the fixed term (`YIELD_SOURCE_LOCKED` until `lockedUntilIso`). Degraded mode (if T0 finds no programmatic deposit): `deposit` returns generated **manual deposit instructions** instead of executing.
- **`adapters/xrpl-native-sav.ts`** — `custody: 'self'`. Wraps the existing `XrplVaultClient`. Guarded by amendment-active check → throws `YIELD_SOURCE_UNAVAILABLE` if XLS-65 not activated on the network.

## Policy engine — extend `src/xrpl/treasury.ts`

```ts
export interface YieldPolicy {
  liquidBufferUnits?: string;       // absolute floor to keep liquid
  liquidBufferDays?: number;        // OR N days of projected spend (needs spend-rate hint)
  sources: Array<'native-sav' | 'doppler' | 'soil'>; // allowed, in preference order
  maxPerSourcePct?: number;         // diversification cap (default 60)
  minDepositUnits?: string;
  rebalanceThresholdUnits?: string;
  allowPermissioned?: boolean;      // default false → skips SOIL unless operator opts in
}
```

`XrplTreasuryManager` gains (composing its existing liquid/supplied machinery):
- `autoYield()` — compute surplus = `liquid − buffer`; if `≥ minDeposit`, pick the best allowed source by policy (highest APR that satisfies liquidity + permission + caps), `quote()` then `deposit()`; persist positionId via `VaultIdStore` (now multi-position).
- `drawDown(amountUnits)` — spend from `liquid` buffer first; if short, `requestWithdraw` from the shortest-lockup source and return `{ funded, shortfallUnits, pendingTickets[] }` — **never blocks a payment waiting on a 7-day withdrawal**.
- `positions()` / `apr()` (blended) / `rebalance()` / `report()` (human-readable treasury snapshot: liquid, per-source principal+accrued+APR+lock status).

## The self-funding loop (revised, honest)

```
paidTool() earnings (RLUSD/XRP on XRPL x402)
        │  land in agent wallet → liquid
        ▼
XrplTreasuryManager.autoYield()   (debounced, policy-driven)
        │  keep liquidBuffer (N days of spend); deposit SURPLUS only
        ├──► Doppler   (flexible, 7-day exit, ~8% RLUSD)   ← default agent source
        ├──► SOIL      (locked term, 5-8% fixed)           ← operator-opt-in, longer-horizon surplus
        └──► native SAV (self-custodial)                   ← when XLS-65 active
        ▼
yield accrues (auto-compound)  →  periodically rebalance / top up buffer
        ▲
payments drawDown() from liquid buffer first (NOT from locked yield)
```

**Key correction vs a naive "just-in-time draw from yield" design**: Doppler/SOIL are *earn-on-surplus*, not liquidity-on-demand. The buffer funds payments; yield is only the surplus tranche; withdrawals are pre-initiated (Doppler 7-day) or unavailable until term (SOIL). Instant just-in-time liquidity is an XLS-66 *borrow* primitive — explicitly out of scope here (separate future PRD).

## Public API surface (caller-facing)

```ts
const treasury = createXrplTreasury({
  wallet, network,
  yield: {
    enabled: true,                       // NPAYMENT_XRPL_TREASURY_YIELD
    policy: {
      liquidBufferDays: 14,
      sources: ['doppler', 'native-sav'],// SOIL opt-in via allowPermissioned + credential
      maxPerSourcePct: 60,
      allowPermissioned: false,
    },
    doppler: { depositAddressResolver, readClient },
    soil:    { participant /* KYC cred, optional */ },
  },
});
await treasury.autoYield();               // deposit surplus
const snap = await treasury.report();     // liquid + positions + blended APR
const r = await treasury.drawDown('25');  // buffer-first; returns shortfall + pending tickets
```

Backward-compatible: with `yield.enabled=false` (default) the manager behaves exactly as today (native-vault-only autoYield or off).
