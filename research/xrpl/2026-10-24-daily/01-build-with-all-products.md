# 01 — Build With All Products (2026-10-24)

> Cross-examines today's signals (§2 of `00-tldr.md`) against the 13-product portfolio in [`_brain/product-state.md`](../../../_brain/product-state.md) (regenerated this session). All items below are **build-move proposals**, not shipped code — scheduling and implementation remain Pham's call.

---

## Product grounding snapshot (as of this session's regen)

| Product | Status | Version | Last commit | Relevance to today's signals |
|---|---|---|---|---|
| **n-payment** | ✅ live | `0.31.0` | Sep 19 (`03021c0`) | **Primary target** — §2.1's x402 SDK vulnerability class directly maps onto its own Rule #83 enforcement-order gap, plus a concrete outdated-dependency finding |
| **HyperMove** | ✅ live | `0.1.0` | Sep 2 | No direct hit this session |
| **OpenX** | ✅ live | — | Jul 25 | Relevant to §2.4's institutional-tokenization narrative (DTCC/BlackRock/JPMorgan) as a discovery/trust-signal idea |
| **openx-rollover** | ✅ live | `0.1.0` | Sep 26 | Relevant to §2.3's Arf RLUSD-lending pattern as a cross-chain comparison idea |
| **payment-skill** | ✅ live | `2.1.0` | Sep 23 | Confirmed again: zero policy files — wraps n-payment, inherits whatever n-payment ships |
| **agent-payment** | ✅ live | `3.0.0` | May 11 | GOAT-focused, not XRPL-specific; no direct hit |
| **test-payment** | ✅ live | `1.0.0` | May 16 | Reference dApp — candidate to demonstrate the fix from Build move 1 once shipped |
| **OverGuild Page** | ✅ live | `0.0.0` | Aug 24 | Candidate channel for a Vietnamese-language writeup of the V12 disclosure (community education angle) |
| OpenX-S, Kinetic, brain-skill, openx-builder-skill, openx-deep-research-analyst | ❌ missing on this box | — | — | Cannot be scored this session (unchanged from Oct 21) |

---

## Build move 1 (URGENT) — n-payment: pin `@x402/*` to the post-fix line and add a pre-sign spend cap, closing the exact flaw class V12 just disclosed

This is the highest-priority item this session. Two concrete, separable fixes:

1. **Dependency hygiene (low effort, do first):** `package.json`'s `peerDependencies` currently read `"@x402/core": ">=0.1.0"`, `"@x402/evm": ">=0.1.0"`, `"@x402/fetch": ">=0.1.0"`, `"@x402/stellar": ">=0.1.0"` — open-ended ranges that silently accept the pre-August-18 vulnerable releases. The installed `node_modules` copy is pinned at `2.11.0`. Tighten every `@x402/*` peerDependency to `">=2.23.0"` (the TypeScript spend-limit fix line) or `">=2.28.0"` (current latest, which also includes the September `@x402/core` 2.27.0 payment-bypass fix) and bump the installed copies to match. This alone does not require any logic change — it is a version-pin correction.
2. **Pre-sign spend cap (the actual Rule #83 fix):** `src/client.ts` line 497 calls `adapter.pay(url, init, response, opts)` — which signs and submits the payment — **before** line 503's `maxCap` check ever runs. V12's disclosure proves this exact ordering (sign-then-check instead of check-then-sign) is a critical-severity flaw class in the reference implementation. The fix is to move the `maxCap`/`PolicyEngine` evaluation to **before** `adapter.pay()` is called, using the parsed `402` response's advertised amount/token (the same data the official SDK's August 18 fix uses to cap at $1-by-default) rather than checking after settlement has already occurred.
- **Why now:** this is no longer an internally-flagged design concern (Rule #80, Oct 15) — it is externally, publicly, critically rated by a named security firm, with the reference implementation's own maintainers treating it as a documented-but-unadvisorized fix. Every day n-payment ships with the current ordering is a day it carries the same class of exposure the industry's own reference tooling needed a critical patch for.
- **Scope:** both changes are contained to `n-payment/src/client.ts` + `package.json`; no XLS-75/Batch dependency, ships independently of the `fixCleanup3_4_0` Nov 4 ETA tracked in §2.2.
- **Not today's task:** this is a build-move proposal; implementation is a separate, schedulable PR for Pham.

## Build move 2 — payment-skill: inherits whatever n-payment ships for Build move 1, no separate code needed

Confirmed again this session: `payment-skill` has zero policy files of its own (wraps n-payment entirely). Once Build move 1 ships in n-payment, `payment-skill` consumers get the fix for free on their next `n-payment` version bump — no action item here beyond re-verifying `payment-skill`'s own `n-payment` dependency range isn't *also* pinned to a stale pre-fix n-payment release (not checked this session — flagged for next session).

## Build move 3 — openx-rollover: cross-chain comparison card for Arf-style RLUSD working-capital lending vs. Arbitrum Pendle PT carry

openx-rollover's stated blurb is "read-only DeFi position intelligence & deterministic rollover simulation on Arbitrum." Arf's RLUSD-on-XRPL settlement-liquidity product (§2.3) is a structurally comparable short-duration, stablecoin-denominated working-capital product — a comparison card ("XRPL application-layer RLUSD financing vs. Arbitrum Pendle PT carry: tenor, counterparty-risk profile, yield") would extend openx-rollover's existing cross-chain-carry-radar concept (first proposed Sep 26–30 sessions) with a concrete, named, dated comparator instead of a generic "institutional vaults" placeholder. **Speculative, not yet scoped as a PRD** — openx-rollover's `src/` remains at its Sep 26 "first commit" state (confirmed zero drift this session), so this would be new-build work on an otherwise-dormant product.

## Build move 4 — OpenX: cite the DTCC/BlackRock/JPMorgan tokenization consortium as ecosystem-credibility context for XRPL-settled listings

Mirrors the Oct 21 session's `xrpl-ai.org` discovery-signal idea (still unactioned). If OpenX's marketplace carries XRPL/RLUSD-settled agent listings, a short "why XRPL" context block citing Ripple Prime's DTCC tokenization partnership could function as institutional-credibility signal for buyers — same caveat as before: **this news item is single-source this session (247wallst.com) and not yet primary-confirmed**, so any such reference should be framed as "reported partnership," not a confirmed fact, until a primary DTCC/Ripple source is found.

## Build move 5 — OverGuild Page: Vietnamese-language writeup of the V12 x402 disclosure

OverGuild's existing content pattern (x402, EIP-3009, OWS deep-dives) is a direct fit for a native-language explainer of the V12 disclosure: what the 3 critical flaws were, why "no advisory + npm audit silence" matters for any team building agent payments regardless of chain, and a plain-language version of the "check before you sign, not after" lesson. **Not yet scoped or drafted** — logged as a content idea, matching the existing publishing cadence.

---

## What did NOT change today (explicitly logged to avoid phantom re-discovery)

- No new amendment activated on XRPL mainnet. `PermissionDelegationV1_1` and `BatchV1_1`/`fixBatchV1_2` remain exactly as activated Oct 8–9; all three lending-framework amendments remain at `majority: None`.
- No code shipped in n-payment, payment-skill, or openx-rollover touching XRPL/Batch/DelegateSet/XLS-75 in the 3-day gap (`_brain/product-state.md` confirms n-payment's last commit is still `03021c0`, Sep 19).
- The "10M x402 payments Oct 1" vs "13.49M agentic transactions through Oct 11" figure-reconciliation flagged open since Oct 18/21 remains unresolved — not re-attempted this session (lower priority than §2.1's new finding).
