# 04 — PRDs and Tasks

## Master PRD — `PRD-DS` XRPL Treasury Yield-Source Integration (Doppler + SOIL)

**Goal**: extend n-payment's `XrplTreasuryManager` from a single native-vault yield destination into a pluggable multi-source yield engine (native SAV + Doppler + SOIL) with a policy-driven, liquid-buffer-first self-funding loop for agent treasuries.

**Non-goals**: XLS-66 borrowing / just-in-time credit (separate future PRD); EVM-side yield (Aave/Flare already separate); a Doppler/SOIL relationship or partnership (integration only); custody of user funds by n-payment (n-payment orchestrates the agent's own wallet).

**Success criteria (Day-of-ship)**:
1. `agentTreasury.autoYield()` deposits surplus RLUSD into Doppler on testnet/mainnet and `report()` shows the position + accrued + APR.
2. `drawDown()` funds a payment from the liquid buffer without blocking on a pending withdrawal, and correctly reports shortfall + pending tickets.
3. Every source exposes `custody` + liquidity + `permissioned` metadata; the policy engine honors `allowPermissioned` (SOIL skipped by default) and `maxPerSourcePct`.
4. Everything behind `NPAYMENT_XRPL_TREASURY_YIELD` (default off); `yield.enabled=false` reproduces today's behavior byte-for-byte.

**Rollback**: master flag off → manager reverts to shipped native-vault-only path. Per-source sub-flags (`...DOPPLER`, `...SOIL`, `...NATIVE_SAV`) allow disabling any one source independently.

---

## T0 — Discovery gate (P0, ~1-2 dev-days) — MUST run first

**Purpose**: confirm the *programmatic* deposit/withdraw wire path + permissioning for each protocol before building. This resolves the package's dominant risk.

**Tasks**:
- T0.1 Verify Doppler deposit path: is it a direct XRPL Payment to a published vault address (+ destination tag/memo), a REST/SDK call, or wallet-UI-only? Confirm the withdrawal-request mechanism + the 7-day batch. (docs.doppler.finance, contact if needed.)
- T0.2 Verify Doppler account/permissioning: does depositing require a Doppler account / KYC, or is a raw wallet Payment sufficient (CeDeFi custody attribution by sender address)?
- T0.3 Verify SOIL permissioning: confirm whether a non-whitelisted agent wallet can deposit into a SOIL permissioned SAV, or whether KYC/participant approval is mandatory. Confirm the fixed-term + withdrawal mechanics.
- T0.4 Confirm `positions`/accrued read path per protocol (on-ledger balance, read API, or points dashboard).

**Gate decision (documented output)**:
- **GREEN** (programmatic deposit confirmed, ≥ Doppler): proceed T1/T3/T4 full build; T2 SOIL per its permissioning finding.
- **AMBER** (Doppler direct-Payment works, SOIL KYC-only): build Doppler-primary; ship SOIL as `quote()` + operator-assisted deposit-instructions (degraded).
- **RED** (both UI-only, no programmatic path): descope to `quote()`-only advisory + generated deposit instructions; re-scope the build.

**Acceptance**: a written `T0-findings.md` with the confirmed wire path + permissioning + read path per protocol and the GREEN/AMBER/RED decision.

---

## T1 — `YieldSource` interface + Doppler adapter (~3 dev-days)

**Files**: `src/adapters/xrpl-yield.ts` (interface + types + typed errors), `src/adapters/xrpl-doppler.ts`.

**Tasks**:
- T1.1 Define `YieldSource`, `YieldQuote`, `DepositResult`, `WithdrawTicket`, `YieldPosition`, `CustodyModel` + typed errors (per `03`).
- T1.2 `DopplerYieldSource` implements `YieldSource` (`id='doppler'`, `custody='cedefi'`, `supports XRP+RLUSD`).
- T1.3 `deposit()` per T0 path (default: XRPL Payment to resolved vault address via existing `xrpl/payments.ts`); injected `depositAddressResolver(asset)` hook.
- T1.4 `requestWithdraw()` → `WithdrawTicket { instant:false, availableAtIso:+7d }`; `claim()` no-op until batch window (returns pending or the claim tx).
- T1.5 `quote()` returns XRP ~320 bps / RLUSD ~800 bps (from injected/read rates, not hard-coded — `asOfIso` set); `positions()` reads accrued.
- T1.6 Unit tests (mocked XRPL client) — deposit builds correct Payment, withdraw returns +7d ticket, quote freshness, typed errors.

**Acceptance**: `DopplerYieldSource.deposit({asset:'RLUSD', amountUnits:'100'})` submits a valid XRPL Payment on testnet and `positions()` reflects it; withdraw returns a 7-day ticket.

---

## T2 — SOIL adapter (~3 dev-days, gated on T0)

**Files**: `src/adapters/xrpl-soil.ts`.

**Tasks**:
- T2.1 `SoilYieldSource` (`id='soil'`, `custody='regulated-fund'`, `permissioned=true`, `rateType='fixed'`).
- T2.2 `quote()` returns 500-800 bps fixed + `lockupDays` (term) + `permissioned:true` — works without credentials.
- T2.3 `deposit()`: if no `soilParticipant` credential → throw `YIELD_SOURCE_PERMISSIONED`; if credential present and T0=GREEN → execute permissioned-SAV deposit; if T0=AMBER → return generated manual deposit instructions (degraded mode).
- T2.4 `requestWithdraw()` → `YIELD_SOURCE_LOCKED` until `lockedUntilIso`; else fixed-term withdrawal ticket.
- T2.5 Unit tests incl. the permissioned-block + locked-term paths.

**Acceptance**: `quote()` returns fixed APR + lock term without credentials; `deposit()` without credential throws `YIELD_SOURCE_PERMISSIONED`; degraded mode emits deposit instructions.

---

## T3 — `YieldPolicy` engine in `XrplTreasuryManager` (~4 dev-days)

**Files**: extend `src/xrpl/treasury.ts`; `src/adapters/xrpl-native-sav.ts` (wrap `XrplVaultClient`, amendment-guard).

**Tasks**:
- T3.1 Add `YieldPolicy` type + `yield` config block; register a `Map<sourceId, YieldSource>`.
- T3.2 `autoYield()`: surplus = `liquid − buffer` (buffer from `liquidBufferUnits` or `liquidBufferDays × spendRate`); if `≥ minDeposit`, select best allowed source (highest APR satisfying liquidity + `allowPermissioned` + `maxPerSourcePct`); `quote()` → `deposit()`; persist multi-position via extended `VaultIdStore`.
- T3.3 `drawDown(amount)`: buffer-first; if short, `requestWithdraw` from shortest-lockup source; return `{ fundedUnits, shortfallUnits, pendingTickets[] }` — never block.
- T3.4 `positions()` / blended `apr()` / `rebalance()` / `report()`.
- T3.5 `xrpl-native-sav.ts` guarded by `isAmendmentActive('fixCleanup3_2_0'/XLS-65)` → `YIELD_SOURCE_UNAVAILABLE` if not active.
- T3.6 Tests: buffer respected, source selection by policy, permissioned skipped by default, cap enforced, drawDown shortfall reporting, native-SAV amendment guard.

**Acceptance**: with `sources:['doppler','native-sav']`, buffer=14d, `autoYield()` deposits only the surplus into Doppler (native-SAV skipped as unavailable), `report()` shows blended APR, `drawDown()` returns correct shortfall.

---

## T4 — Self-funding loop wiring + example (~3 dev-days)

**Files**: wire in `src/agent/` (paid-tool earnings → treasury hook), `examples/xrpl-self-funding-agent.ts`, config surface in `src/types.ts`.

**Tasks**:
- T4.1 Optional post-settlement hook: when a `paidTool()` payment settles into the agent wallet, trigger a debounced `autoYield()` (respecting existing `sweepDebounceMs`).
- T4.2 Example: an agent exposes a paid tool (RLUSD on XRPL x402), earns, `autoYield()` sweeps surplus into Doppler @ ~8%, `report()` prints treasury, `drawDown()` funds an outbound paid API call from the buffer.
- T4.3 Config plumbing + docs for `yield` block; `report()` formatting.
- T4.4 Integration test: earn → autoYield → report → drawDown end-to-end (mocked Doppler + real testnet XRPL).

**Acceptance**: the example runs end-to-end on testnet: agent earns, surplus goes to Doppler, buffer funds an outbound payment, `report()` shows the self-funding position.

---

## T5 — Tests, docs, flag, release (~2 dev-days)

**Tasks**:
- T5.1 `NPAYMENT_XRPL_TREASURY_YIELD` master flag + 3 sub-flags; `yield.enabled=false` regression test proves byte-identical legacy behavior.
- T5.2 Full unit + integration suite green; coverage on adapters + policy engine.
- T5.3 Docs: treasury-yield guide (sources table + custody/liquidity/permission caveats + the "earn-on-surplus not instant-liquidity" note), API reference, migration note.
- T5.4 SKILL.md update for `agent-payment` / `payment-skill` (new treasury-yield tool) + release notes (v0.27 or v0.28).
- T5.5 `xrpl-rlusd-merchant` skill cross-reference (merchants earning RLUSD → treasury yield).

**Acceptance**: suite green, flag toggles cleanly, docs published, release notes drafted.

---

## Effort + sequencing summary

| Sub-PRD | Effort | Depends on | Ships |
|---|---|---|---|
| T0 discovery gate | 1-2d | — | findings + GREEN/AMBER/RED |
| T1 interface + Doppler | 3d | T0 | Doppler yield source |
| T2 SOIL | 3d | T0 (permissioning) | SOIL source (or degraded) |
| T3 policy engine | 4d | T1 | multi-source autoYield/drawDown |
| T4 self-funding loop | 3d | T3 | example + earn→yield wiring |
| T5 tests/docs/flag | 2d | T1-T4 | v0.27/v0.28 release |

**Total ~18 dev-days.** T0 is the gate — do not build T1+ until T0's decision is documented.
