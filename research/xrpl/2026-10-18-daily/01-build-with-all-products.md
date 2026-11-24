# 01 — Build With All Products: XRPL Signals → 13-Product Brainstorm (2026-10-18)

Grounded against `_brain/product-state.md` (regenerated this session, 2026-10-18 06:25Z). Every "build move" below cites the exact repo path and confirms, via this session's own grep (§3 of `00-tldr.md`), what already exists vs. what is genuinely new work — per Rule #77/#85.

---

## A. n-payment (`/Users/phamdat/payment/n-payment`, v0.31.0, CORE)

### A1 — `PermissionDelegationPolicy` module (closes the Rule #80 hazard gap, correctly this time)

**The real gap, precisely stated after this session's correction**: n-payment has a `PolicyEngine` (`src/policy/index.ts`) with `allowlist`/`blocklist` rule types, scoped to **addresses**. It does not have a rule type scoped to **XRPL granular permission names** (e.g. deny-delegating `PaymentBurn` specifically, independent of which address holds the delegation). It also has `agent/delegation.ts`, a generic multi-hop budget splitter with zero XRPL awareness.

**Build move**: add a new `PolicyRuleType = 'xrpl_permission_denylist'` to the existing engine (not a new engine — reuses the existing `PolicyRule` interface, `rules.push(...)` pattern, and evaluation pipeline already proven in production). Seed its default deny-list with `['PaymentBurn']`, gated to flip empty automatically once a live `feature` RPC call confirms `fixCleanup3_4_0.enabled === true` (the exact mechanism Rule #80 already specifies — this session just corrects *where* it should live). Separately, add a thin `src/xrpl/delegate.ts` wrapping `DelegateSet` transaction construction, consuming the new policy rule type before signing — this is new code, genuinely 0% built per §3's repo grep, not a wrapper around existing-but-misattributed logic.

**Why now**: the `fixCleanup3_4_0` ETA (2026-10-23 09:34:30 UTC, independently re-verified this session) is 5 days out. Shipping the denylist-with-auto-flip *before* that date means the moment the amendment activates, n-payment's hazard gate self-updates with zero manual intervention — a genuinely demonstrable "ships ahead of the ledger" story for Swell (Oct 27–29, 9 days out).

### A2 — `xrpl/batch.ts` — native Batch transaction wrapper with mandatory `tfAllOrNothing`

Confirmed 0% built (§3). `BatchV1_1`/`fixBatchV1_2` are live (`enabled: true`, re-verified this session). Core Execution Invariant #7 already mandates `tfAllOrNothing` as default for financial settlements — but there is no code path that could enforce it, because there's no Batch transaction builder at all yet.

**Build move**: a `buildBatchTransaction(legs: Transaction[], flags: BatchFlags)` helper in `src/xrpl/`, defaulting `flags` to `BatchFlags.tfAllOrNothing` (65536) unless the caller explicitly opts into `UNTILFAILURE`/`INDEPENDENT` for a non-financial use case (logged via an explicit `financial: boolean` parameter so the mandatory-default can be unit-tested). Directly unblocks A1's `DelegateSet` + a payment leg as one atomic 2-leg batch — the canonical "delegated scoped-key payment that can't partially execute" pattern Rule #76 describes.

### A3 — xrpl peer-dependency ceiling bump: `4.6.0` (locked) → `5.3.0` (latest)

Confirmed drift via `npm view xrpl version` this session: `latest` is now `5.3.0`, two minor versions ahead of the locked `4.6.0`. The `5.1.0`–`5.4.0-smartescrow.0` releases bundle MPT-crypto and smart-escrow primitives tied to still-voting amendments — no breaking-change risk confirmed yet (not checked this session; flagged as the next verification step before bumping), but the drift itself is worth closing before Oct 23 so any `fixCleanup3_4_0`-related signing-prefix changes land before the amendment does.

---

## B. OpenX (`/Users/phamdat/openx/fhe-ai-context`, CORE)

### B1 — Privy × XRPL compositional opportunity (direct response to Signal #1)

OpenX already uses Privy for embedded-wallet buyer onboarding (confirmed in `_brain/product-state.md`'s commit history — `b4a163b refactor UI/UX to simplify for new user`, `5d512a9 refactor(bedrock): route model through BEDROCK_MODEL`, and earlier sessions confirming Privy integration). Privy's new native XRPL wallet support (Signal #1, secondary-sourced, primary unreachable this session) means **zero new vendor integration work** is needed to let OpenX buyers transact on XRPL via the same SDK call OpenX already makes for its existing chains.

**Build move**: once Privy's XRPL docs are reachable (retry primary fetch next session — blocked this session by HTTP 525), scope a `chains: ['xrpl']` addition to OpenX's existing Privy config object. This is explicitly a **scoping task, not a build task**, until the primary doc is confirmed readable — flagged honestly rather than estimated blind.

### B2 — Veria Labs-style "paid security-audit agent" marketplace listing

The $250K Veria Labs bounty (confirmed paid, ZachXBT controversy notwithstanding) is the strongest public proof yet that **autonomous agents finding real, bounty-worthy vulnerabilities** is a monetizable category, not speculative.

**Build move**: an OpenX marketplace listing template for "XRPL/XRP Ledger bug-bounty research agent," priced per-finding or per-audit-hour via x402, positioned explicitly against this exact case study. Zero code dependency on XRPL itself — purely a marketplace-listing content/positioning task, cheap to ship, directly tied to a dated, verifiable public event.

---

## C. openx-rollover (`/Users/phamdat/openx/openx-rollover`, v0.1.0, LIGHTHOUSE)

### C1 — Batch DvP rollover simulator (confirmed still fully unbuilt, §3)

RippleX's institutional collateral framework worked example (bank pledges tokenized MMF shares for RLUSD, atomically) maps directly onto this product's domain — deterministic rollover simulation — but this session's grep confirms **zero existing code** toward it (no batch/dvp/xls-75/delegation matches anywhere in `src/`).

**Build move, scoped honestly as net-new**: a new simulation module that takes (a) a collateral leg built via A2's `buildBatchTransaction` helper and (b) a payment leg, and deterministically simulates the all-or-nothing outcome — reusing the *n-payment* Batch primitive once A2 ships, not reinventing XRPL transaction construction inside openx-rollover itself. This is explicitly sequenced **after** A2, not parallel to it.

---

## D. payment-skill (`/Users/phamdat/payment/payment-skill`, v2.1.0, SDK)

### D1 — Correction-driven: no build move this session, documentation gap flagged instead

§3's finding that payment-skill has no PolicyEngine means there's nothing to extend here directly. The only action item is a **documentation correction**: if any payment-skill README or SKILL.md currently implies it owns amount-cap/allow-list logic (not checked this session — a follow-up grep, not assumed), that claim should be corrected to point at n-payment's real `src/policy/index.ts`, since payment-skill wraps n-payment as its underlying SDK per `_brain/product-state.md`'s own blurb ("One-line install web3 payment skill wrapping n-payment SDK").

---

## E. Kinetic / signal (MISSING at `/Users/phamdat/initia/signal` — LIGHTHOUSE, per product-state)

No build move possible this session — repo absent from this device, confirmed again via `_brain/product-state.md`'s fresh regeneration. Flagged per Rule #77: cannot claim any Kinetic-side integration with today's signals without the repo present to grep.

---

## F. Cross-cutting: Swell 2026 (Oct 27–29, The Shed NYC) — 9-day BD/DevRel deadline

Confirmed real and dated (multiple sources, consistent agenda details: 75+ speakers, 1,500+ attendees, "AI agents that move money" track per Oct 15 prior-session finding, re-confirmed stable this session). The two most Swell-presentable artifacts from this session's build moves are **A1+A2 combined** (a live, auto-updating XLS-75 hazard gate + a native Batch wrapper, demoed as "the ledger ships `DelegateSet`+`Batch`, our SDK ships the safety layer the ledger doesn't provide, same day the amendment goes live") and **B2** (the Veria Labs-adjacent marketplace listing, a zero-engineering-cost narrative hook). Both are achievable inside the 9-day window if A1/A2 start immediately; C1 is explicitly sequenced after and will not make the Swell deadline — logged honestly rather than over-committed.

---

## Summary table

| Product | Move | Net-new vs. existing | Blocking dependency |
|---|---|---|---|
| n-payment | A1 `xrpl_permission_denylist` policy rule + `delegate.ts` | Policy rule type: extends existing engine. `delegate.ts`: 100% net-new. | None — can start now |
| n-payment | A2 `batch.ts` native Batch wrapper, `tfAllOrNothing` default | 100% net-new | None — can start now |
| n-payment | A3 xrpl peer-dep bump `4.6.0` → `5.3.0` | Version bump + breaking-change check | Breaking-change audit (not done this session) |
| OpenX | B1 Privy XRPL chain config | Config addition, pending doc access | Privy primary docs unreachable this session (HTTP 525) — retry next session |
| OpenX | B2 Veria Labs-style marketplace listing template | 100% net-new, content-only | None — can start now |
| openx-rollover | C1 Batch DvP rollover simulator | 100% net-new | A2 must ship first |
| payment-skill | D1 Documentation correction only | N/A | Follow-up grep of payment-skill's own docs needed |
| Kinetic | — | N/A | Repo missing on device |
