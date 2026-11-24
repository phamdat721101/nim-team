# 01 — Build With All Products (2026-10-21)

> Cross-examines today's 3 KILLER signals + live RPC state against the 13-product portfolio in [`_brain/product-state.md`](../../../_brain/product-state.md) (regenerated this session).

---

## Product grounding snapshot (as of this session's regen)

| Product | Status | Version | Last commit | Relevance to today's signals |
|---|---|---|---|---|
| **n-payment** | ✅ live | `0.31.0` | Sep 19 (`03021c0`) | Primary target for signal #3 (gate pattern) and the RLUSD trend; already has T54 x402 facilitator surface exported (`3da4f73`) |
| **HyperMove** | ✅ live | `0.1.0` | Sep 2 | DeepSeek V4 Flash REM extraction work — not directly touched by today's signals |
| **OpenX** | ✅ live | — | Jul 25 | Marketplace — relevant to signal #1's "agents as primary finance interface" framing |
| **openx-rollover** | ✅ live | `0.1.0` | Sep 26 | Still zero batch/XLS-75 code (confirmed again this session) — no change |
| **payment-skill** | ✅ live | `2.1.0` | Sep 23 | Confirmed again: zero policy files — the PolicyEngine lives entirely in n-payment |
| **agent-payment** | ✅ live | `3.0.0` | May 11 | GOAT-focused, not XRPL-specific |
| **test-payment** | ✅ live | `1.0.0` | May 16 | Reference dApp, dual-protocol demo |
| **OverGuild Page** | ✅ live | `0.0.0` | Aug 24 | Community/education surface |
| OpenX-S, Kinetic, brain-skill, openx-builder-skill, openx-deep-research-analyst | ❌ missing on this box | — | — | Cannot be scored this session (unchanged from Oct 18) |

---

## Build move 1 — n-payment: a per-payment judgment scorer, not just the hazard deny-list (ties signal #3 directly)

The Oct 15/18 sessions already scoped `delegate.ts` as a **permission-type** hazard gate (deny `PaymentBurn` until `fixCleanup3_4_0` activates). Today's signal #3 (the independent T54 critique) sharpens what "the cap-enforcing policy component" should actually do: a hazard deny-list answers "is this permission type ever allowed," an amount cap answers "can we afford it" — **neither answers "should this specific payment happen right now."**

Concretely, this suggests `n-payment/src/policy/index.ts` needs a third rule type beyond its existing `allowlist`/`blocklist` (address-scoped): a **per-payment scored rule** that takes (amount, counterparty reputation/verification status, permission type, time-of-day/velocity) and returns a 0–1 confidence score with band-based routing (auto-approve / escalate-for-confirmation / block-and-log) — structurally identical to what the independent dev.to author built as a standalone prototype against T54's wallet.

- **Why now**: `fixCleanup3_4_0`'s Oct 23 ETA means the permission-type hazard list (Rule #80) becomes meaningfully load-bearing in 2 days. Shipping the scored-gate layer alongside it — rather than as a follow-up — closes the exact criticism leveled at T54 before our own equivalent primitive ships with the same gap.
- **Scope**: net-new module, `n-payment/src/policy/judgment-gate.ts`. Does NOT require XLS-75 to be live for XRP/non-delegated payments — applicable to any chain n-payment already supports, with XRPL as the first integration given today's signal.
- **Not today's task**: this is a build-move proposal, not shipped code. Logged here per the prompt's Step 4 (13-product build brainstorming); actual implementation is a separate PRD-sized effort for Pham to schedule.

## Build move 2 — payment-skill: surface the n-payment PolicyEngine's actual location in its own docs

Confirmed again this session (zero drift): `payment-skill` wraps `n-payment` but has no policy files of its own. If `payment-skill`'s README or SKILL.md currently implies it owns amount-cap/policy enforcement (the exact misattribution Rule #85 was created to catch on Oct 18), that documentation should be corrected to point explicitly at `n-payment/src/policy/index.ts` as the real owner. **Not verified this session** whether `payment-skill`'s docs currently contain this misattribution — flagged as a next-session check, not claimed as a confirmed gap.

## Build move 3 — n-payment: track RLUSD chain=xrpl supply as a monitored metric, not just a daily snapshot

Three sessions now show a declining XRPL-chain-scoped RLUSD balance (−$30.4M Oct 15→18, −$107.6M Oct 18→21). If n-payment's existing RLUSD-on-XRPL trustline/settlement surface (shipped per `0cd5cd6`, "v0.29.0 — XRPL RLUSD unified trustline") has any treasury-sizing or liquidity-assumption logic, this trend is worth surfacing to whoever operates that surface — a contracting chain-scoped supply could affect settlement liquidity assumptions over time if the trend continues. **This is a monitoring/alerting suggestion, not evidence of an active problem** — three data points is a trend worth watching, not yet a crisis.

## Build move 4 — OpenX: cite the `xrpl-ai.org` live index as a discovery/trust signal for XRPL-settled agent listings

Now that `xrpl-ai.org` is confirmed to be a standing, branded product (not a one-off announcement), OpenX's marketplace listings that settle via XRPL/RLUSD could optionally cross-reference the Hub's merchant-count/concentration data as a trust/context signal for buyers evaluating XRPL-settled agents — similar in spirit to how a buyer might check a payment processor's uptime page. **Speculative, low-priority** — flagged as an idea, not scoped as a near-term build.

---

## What did NOT change today (explicitly logged to avoid phantom re-discovery)

- No new amendment activated. `fixCleanup3_4_0` remains in its 14-day countdown, unchanged state from Oct 18 other than the elapsed days.
- No code shipped in n-payment, payment-skill, or openx-rollover touching XRPL/Batch/DelegateSet/XLS-75 in the 3-day gap (`_brain/product-state.md` confirms n-payment's last commit is still Sep 19 — no new commits since Oct 18's grep).
- No resolution yet on the "10M x402 payments Oct 1" vs "13.49M agentic transactions through Oct 11" figure reconciliation flagged in `00-tldr.md` §2.3 — carried to next session.
