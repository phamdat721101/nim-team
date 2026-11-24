# 01 — Build with all products: XLS-75's missing policy layer is our first build

> **⚠ PM correction:** the `PolicyEngine` caps this file relies on are currently checked *after* `adapter.pay()`, and `xrpl` `latest` is 5.3.0, not 4.6.0. Read [`03-intraday-delta-and-policy-gap.md`](./03-intraday-delta-and-policy-gap.md) §3–4 (B1, B2) before acting on §3 here.

> **Session:** [2026-10-15 XRPL daily](./README.md) · **Grounding:** [`_brain/product-state.md`](../../../_brain/product-state.md) (regenerated 2026-10-15 06:53Z) + repo grep of 7 products (zero drift)
> **Prior blueprints:** [2026-10-14](../2026-10-14-daily/01-build-with-all-products.md) (Privy relationship check) · [2026-10-12](../2026-10-12-daily/01-build-with-all-products.md) (original K1–K6 matrix)

---

## 1. Starting point (Rule #77: grep-verified, not claimed)

| Product | Last commit | Batch/Delegate code | Relevant existing symbols (grep-verified today) |
|---|---|---|---|
| **n-payment** 0.31.0 | `03021c0` 2026-09-19 | **0** | `src/xrpl/{client,connection,payments,swap,treasury,vault,wallet,x402-scheme}.ts`; `XrplConnection`; **`PolicyEngine`/`SpendingGuard`/`AuditLog` in `src/policy/`** (used by `client.ts:88`); `xrpl@4.6.0` installed and **exports `Batch`, `BatchFlags`, `BatchSigner`, `DelegateSet`, `Permission`** |
| **HyperMove** 0.1.0 | `75264e7` 2026-09-02 | 0 | `wrapAgentEndpoint` |
| **OpenX** | `21ae8f7` 2026-07-25 | 0 | `@privy-io/*` (EVM only) |
| **openx-rollover** 0.1.0 | `57b69a8` 2026-09-26 | 0 | `src/lib/{flash-strategy,executor-proposal,testnet-execution,n-payment,request-guard}.ts` |
| **payment-skill** 2.1.0 | `270b322` 2026-09-23 | 0 | consumes n-payment `PolicyEngine` (`src/handlers.ts:880–890`) |
| **agent-payment** 3.0.0 | `db82dbe` 2026-05-11 | 0 | GOAT-only |
| **test-payment** 1.0.0 | `6dbee8e` 2026-05-16 | 0 | Base Sepolia + Tempo demo |

**Correction to Oct 12/14 sessions:** those sessions called it "payment-skill's PolicyEngine". The engine is **defined in n-payment** (`src/policy/`, exported from `src/index.ts:259`), and payment-skill only wraps it. This matters because the XLS-75 policy work belongs in n-payment, not payment-skill.

---

## 2. What today's signals change

| Signal | Old assumption (Oct 12–14) | New reality (Oct 15) | Design change |
|---|---|---|---|
| `PaymentBurn` hazard | All granular permissions are safe to grant | `PaymentBurn` delegation can mint issued tokens until `fixCleanup3_4_0` (≥ Oct 23 09:34Z) | `delegate.ts` hard-denies `PaymentBurn` (and reviews `PaymentMint`) unless `feature` RPC shows `fixCleanup3_4_0` enabled |
| No native spend limits | The policy layer is a differentiator vs Privy | The policy layer is a **protocol gap** (Ripple says XLS-75 has no spend limits or asset restrictions) | Bind each `DelegateSet` grant to a `PolicyEngine` rule: per-tx cap, daily cap, asset allow-list (`XRP`, `RLUSD` issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`) |
| Out-of-band patch | Node gate exists for amendment-blocking only | `3.4.1` also carries a critical minting-bug fix | `XrplConnection` preflight: refuse mainnet send if `server_info.build_version < 3.4.1` |
| Collateral framework | Batch is for agent micro-settlement | Ripple's flagship Batch case is collateral-vs-cash DvP | Add an `openx-rollover` XRPL DvP simulator |

---

## 3. Build matrix (updated)

| # | Product | Role | Move | Effort | Depends on |
|---|---|---|---|---|---|
| 1 | **n-payment** | RAIL | `src/xrpl/delegate.ts`: `grant()`/`revoke()`/`list()` over `DelegateSet`; `FORBIDDEN_PERMISSIONS` gated on `feature` RPC; every grant registers a `PolicyEngine` rule (per-tx + daily cap + asset allow-list) | 1d | none (uses `xrpl@4.6.0` types) |
| 2 | **n-payment** | RAIL | `src/xrpl/batch.ts`: `tfAllOrNothing` default; non-financial-only escape hatch for other modes; ≤8 legs | 0.5d | none |
| 3 | **n-payment** | RAIL | `XrplConnection` preflight: `feature` check per amendment + `build_version >= 3.4.1`; fail closed → simulation path (Rule #74) | 2h | none |
| 4 | **openx-rollover** | LIGHTHOUSE | "XRPL atomic collateral rollover" simulation: tokenized-MMF collateral leg + RLUSD cash leg as one `ALLORNOTHING` Batch; **simulate only** (read-only engine, no signing) | 1d | #2 types |
| 5 | **HyperMove** | CORE | `wrapAgentEndpoint` option `xrplDelegate`: agent sub-key + policy caps, owner signs one `DelegateSet` in browser | 1d | #1 |
| 6 | **OpenX** | CORE | "Security-audit agent" marketplace category draft (Veria Labs proof point); XRPL rail per-hire = one `ALLORNOTHING` Batch | 0.5d + 0.5d | #2 |
| 7 | **payment-skill** | SDK | Expose `xrpl_delegate_grant/revoke/list` + `xrpl_batch_pay` tools (thin wrappers over #1/#2) | 0.5d | #1, #2 |
| 8 | **test-payment** | EXAMPLE | Testnet tab "delegated key + capped spend + atomic batch"; shows the `PaymentBurn` refusal message | 0.5d | #1, #2 |
| 9 | **agent-payment** | SDK | no move (GOAT-oriented, no XRPL surface) | — | — |

### Sketch: #1 permission gate (n-payment)

```ts
// src/xrpl/delegate.ts (proposed, not written)
import type { DelegateSet } from 'xrpl';
import { XrplConnection } from './connection.js';

const GATED: Record<string, string> = { PaymentBurn: 'fixCleanup3_4_0' };

export async function assertGrantable(conn: XrplConnection, permissions: string[]) {
  const client = await conn.getClient();
  const { result } = await client.request({ command: 'feature' });
  const enabled = (name: string) =>
    Object.values<any>(result.features).some(f => f.name === name && f.enabled);
  for (const p of permissions) {
    const fix = GATED[p];
    if (fix && !enabled(fix)) throw new Error(`${p} delegation unsafe until ${fix} is enabled`);
  }
}
```

---

## 4. Swell-timed sequence (Oct 15 → Oct 27)

| Day | Deliverable |
|---|---|
| Oct 16 (Fri primary) | #3 preflight + #1 `delegate.ts` with gate; unit tests vs Testnet |
| Oct 19–20 | #2 `batch.ts`; #8 test-payment demo tab |
| Oct 21–22 | #4 openx-rollover DvP simulation |
| Oct 23 | Re-verify `fixCleanup3_4_0` via `feature` RPC; if enabled, lift `PaymentBurn` gate behind a flag (not by default) |
| Oct 24–26 | Vietnamese DevRel explainer + Swell demo script (approval-gated) |

**Pipeline note:** no dollar uplift is claimed. Nothing in §3 has shipped (Rule #77), and every row is a build move, not a status.
