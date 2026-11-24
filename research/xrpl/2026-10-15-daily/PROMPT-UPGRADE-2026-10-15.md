# Daily XRPL Research Prompt — v4.63 → v4.64 (2026-10-15)

**Previous:** [v4.63 (2026-10-14)](../2026-10-14-daily/PROMPT-UPGRADE-2026-10-14.md) · **Canonical:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md)
**Result:** 81 rules, 118 monitoring surfaces

## Why

Two failure modes the v4.63 rules would have missed:

1. **An activated amendment can be partially unsafe.** v4.62/4.63 treated `PermissionDelegationV1_1 enabled: true` as "delegation is live" without checking per-permission hazards. `PaymentBurn` is mint-capable until `fixCleanup3_4_0`. A build following v4.63 could have shipped a delegated key with a minting permission.
2. **Ledger behavior can change without an amendment.** The `3.4.1` overflow fix took effect per server upgrade, with no vote. Rule #65's ladder (draft → voting → countdown → activated) has no slot for this.

## Rule #80 — Delegation Permission Hazard Gate

Before any build move, blueprint or tutorial recommends delegating an XLS-75 granular permission:
- Check that permission against the **known-hazard list**. Currently: `PaymentBurn`, unsafe until `fixCleanup3_4_0` `enabled: true`.
- Gate it on a live `feature` RPC result, never a calendar ETA.
- Record that XLS-75 has **no native amount caps or asset restrictions**. Every delegated-key design must name the policy-layer component that enforces caps (in our stack, n-payment `src/policy/PolicyEngine`).
- Re-check the hazard list whenever a `fixCleanup*` or delegation-related amendment activates.

## Rule #81 — Out-of-band Patch & Vote-Integrity Tracker

- Track **non-amendment protocol changes** (emergency fixes in `xrpld` releases that take effect on upgrade) as their own Rule #65 state, *"Patched out-of-band"*. Record the release version, disclosure date, and whether source was published with the binaries.
- Node-version gates must cite their reason (amendment-blocking vs security fix). Current floor: `xrpld >= 3.4.1` for both reasons.
- Any reported bug affecting **vote counting** (e.g., `3.4.1` key-rotation issue, Oct 8) is an explicit risk on every countdown ETA until a patch is merged. Countdowns are printed as "ETA X, conditional on vote-integrity issue #?".

## Surfaces added (#116–#118)

- **#116:** xrpld release notes / security advisories: `https://xrpl.org/blog` + `github.com/XRPLF/rippled/releases`
- **#117:** RippleX technical articles (collateral framework, Oct 8): `https://dev.to/ripplexdev` / `https://xrpl.org/blog`
- **#118:** Swell 2026 agenda: `https://ripple.com/events/swell` (live until Oct 29)

## Daily queries added

1. Has any granular permission been added to or removed from the delegation hazard list? (`fixCleanup3_4_0` status via `feature` RPC.)
2. Any new `xrpld` point release or security disclosure in the last 48h? Was it amendment-gated or out-of-band?
3. Status of the `3.4.1` validator key-rotation vote-counting issue (open / patch merged).
4. **Metric-denominator lock:** when citing x402/agent volume, name the denominator (facilitator settlements / hub "agentic transactions" / Ripple "agent payments"). Never compare across denominators.

## Preflight (extends v4.63)

*"...and does every delegated-key recommendation pass the Rule #80 hazard list against a live `feature` result and name its cap-enforcing policy component, and is every countdown ETA qualified by any open vote-integrity issue (Rule #81)?"*

---

# v4.64 → v4.65 (evening extension, same day)

Triggered by [`03`](./03-intraday-delta-and-policy-gap.md) and [`04`](./04-oss-contribution-scan.md). Two morning claims were incomplete: "zero code drift" (checked the installed SDK, not `latest`) and "PolicyEngine already exists" (checked that it exists, not *when* it runs).

## Rule #82 — SDK Latest-Tag Drift Gate

A "code drift" verdict must compare the **installed/pinned** version against the npm/PyPI **`latest` dist-tag**, not only check that the installed version exports the needed symbols. Read the changelog between the two and flag any entry tied to a pending amendment (e.g. `xrpl@5.2.0` "fixCleanup3_4_0 signing prefixes") as a gate before that amendment's ETA.

## Rule #83 — Enforcement-Order Verification

Any claim that a product component *enforces* a limit (cap, allow-list, hazard deny-list) must cite the call site and show the check runs **before** the irreversible action (sign/submit/settle). A check that runs after `pay()`/`submit()` is "audit only" and must be labelled that way. For XRPL payments, a cap binds the **debit side** (`SendMax` when present), not `Amount`/`DeliverMax`.

## Rule #84 — OSS Contribution Scan (weekly, Mon or first session of the week)

Scan the 8 XRPLF repos (surfaces #119–#126): releases, merged PRs since the last scan, new open issues, `good first issue`. For each candidate: (1) check the issue timeline for linked PRs and drop claimed ones; (2) map it to plan anchor A/B/C ([Jul 4 plan](../2026-07-04-xrpl-team-contribution-plan/00-tldr.md)); (3) apply the **credibility gate**: if our own product has the same flaw class, fix ours first. Posting any GitHub comment/issue/PR is an external write under `communications.md` and needs Pham's `approved`.

## Surfaces added (#119–#126)

`github.com/XRPLF/{rippled, clio, xrpl.js, xrpl-py, XRPL-Standards, xrpl-dev-portal, xrpl-go, xrpl4j}`

## Daily queries added

1. `npm view xrpl dist-tags`: does `latest` differ in major version from n-payment's pin? Any changelog item gated on a pending amendment?
2. Is n-payment's cap check still post-`pay()` (`src/client.ts`)? (Close once B1 ships.)
3. rippled #8558 (Batch inner `DeliverMax`) merged or released?

## Preflight (extends v4.64)

*"...and is every drift verdict made against the `latest` tag (Rule #82), does every 'enforces' claim cite a pre-sign call site (Rule #83), and has this week's OSS scan run with claimed targets dropped (Rule #84)?"*
