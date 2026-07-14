# Flare Daily Research Prompt v3.13 — Patch (2026-07-11)

> **What changed vs v3.12 (Fri Jul 10)**: Sat Jul 11's off-cadence run (user invocation, STP.13 Day-6) surfaced no fresh Flare-native killer signal (expected mid-window), but produced two things worth encoding: (1) it **resolved** the standing Rule #21 open item — the Firelight FXRP vault-cap discrepancy (65M vs 60.17M) is closed in favor of **65M FXRP** as canonical, with primary-issuer + canonical-aggregator evidence; (2) today's sister XRPL session found XRPL agents rotating settlement toward native XRP (+77% in 24h), which is a genuinely new dimension for Flare because FXRP is 1:1 XRP and PMW's first target chain is XRPL — native-XRP agentic demand maps directly onto FXRP mint-demand and the PMW thesis, a cross-workspace link no v3.12 rule tracked.
>
> v3.13 ships **NEW Rule #22** (cross-workspace XRPL agentic-settlement composability tracker) + **Rule #21 open item RESOLVED** (Firelight 65M FXRP canonical; 60.17M deprioritized as a stale single-podcast snapshot) + **1 canonical surface added** (DefiLlama Firelight Spotlight as the primary reference for the cap figure) + a **complementary-trust-layer framing note** for Rule #12 (Flare FCC's sealed box vs Mastercard Verifiable Intent are complementary trust primitives, not competitors).
>
> **Adoption**: Effective **immediately** (this session). Next scheduled application: **Sun Jul 13** weekly catch-up — the session expected to report the STP.13 vote result (window closes Sat Jul 12) + Songbird canary Jul 13-14 status.

---

## Summary of changes vs v3.12

| Action | Item | Rationale |
|---|---|---|
| **RESOLVE open item** | **Rule #21 — Firelight FXRP vault-cap discrepancy CLOSED → 65M FXRP canonical.** v3.12 flagged 65M vs 60.17M as unreconciled and deferred to the canonical source. Resolution this session: the **65M FXRP cap** is canonical, evidenced by DefiLlama Spotlight ("Sentora raises Firelight deposit cap to 65 million FXRP," Mar 2026) + **Firelight's own Medium** (primary issuer) + Bitcoin.com ("newly expanded deposit cap of 65 million FXRP") + KuCoin ("raised to 65 million FXRP, nearly full within hours"). The lone 60.17M/$86.04M figure is from a single iheart "Janus Dispatch" podcast episode dated to a "June 4 Crossroads" event — an un-corroborated, stale/launch-vault-era snapshot. Going forward, cite 65M as the Firelight cap; do not repeat 60.17M. | Rule #21 worked exactly as designed: it flagged the discrepancy rather than silently averaging, and this session routed to better sources for resolution. The resolution also validates Rule #21's core principle — a primary-issuer (Firelight Medium) + canonical-aggregator (DefiLlama Spotlight) cluster outranks a single un-corroborated secondary podcast, regardless of which was "seen most recently." |
| **ADD calibration rule** | **Rule #22 NEW — Cross-workspace XRPL agentic-settlement composability tracker.** Because Flare is structurally XRPL-anchored (FXRP = 1:1 XRP; PMW's first target chain is XRPL), XRPL-side agentic-settlement signals are load-bearing inputs for Flare's FXRP/PMW positioning. Track: (a) XRPL native-XRP vs RLUSD agentic-settlement rotation (mirrors the XRPL workspace's Rule #33) as a **FXRP mint-demand tailwind indicator** — more active native-XRP usage → larger addressable pool of XRP to bring on-chain as FXRP for yield/DeFi; (b) whether the rotation validates or challenges the PMW XRPL-native-execution thesis. Escalation logic: escalate Critical if XRPL native-XRP agentic settlement sustains a >20pp share shift over a rolling 7-day window AND FXRP mint volume or Firelight vault utilization moves materially in the same window (a confirmed demand-transmission link); note as light-touch otherwise. **Discipline note**: this is a *relevance* tracker, not a claim that XRPL activity mechanically drives FXRP demand — report the correlation honestly, flag it as a hypothesis until a demand-transmission link is observed. | Today's sister XRPL session surfaced the native-XRP rotation (+77%/−32% in 24h). No v3.12 rule connected XRPL-side settlement-asset behavior to Flare's FXRP/PMW value prop, yet it's one of the most direct cross-workspace links in the entire workspace (FXRP literally IS XRP on Flare). This rule formalizes the link without overclaiming a mechanical causation. |
| **REFINE calibration rule** | **Rule #12 — complementary-trust-layer framing note.** Add to the CC-cohort rule an explicit framing distinction surfaced by today's XRPL finding that Mastercard's Verifiable Intent is a portable Mastercard+Google standard (not XRPL-exclusive): **Flare FCC's "sealed box" confidential compute and Mastercard's Verifiable Intent are complementary trust primitives, not competitors.** Verifiable Intent binds *who authorized* an agent payment (consent-binding). FCC keeps the *business logic and proprietary data* confidential while proving correct execution. When positioning FCC in BD/Substack material, frame it as composing beside/above consent-binding trust layers, not as a rival to any single trust standard. | Prevents a positioning error: FCC is not "Flare's answer to Verifiable Intent." They solve different halves of the agentic-trust problem. This framing is more defensible and opens a partnership narrative rather than a competitive one. |
| **ADD canonical surface** | [DefiLlama Firelight Spotlight](https://defillama.com/research/spotlight/sentora-raises-firelight-deposit-cap-to-65-million-fxrp) as the canonical reference for the Firelight cap figure (complements the already-promoted `dev.flare.network/fxrp/firelight/status`) | Rule #21 resolution anchor. |

---

## v3.13 prompt (delta only — full text mirrors v3.12 + additions below)

```
## ★ CALIBRATION RULES (UPDATED v3.13 — now 22 rules; #21 open item resolved, #22 NEW, #12 framing note)

Rules #1-#20 sustained from v3.12. Rule #21 remains in force as a general-purpose
metric-source disambiguation rule; its Firelight-specific open item is now RESOLVED
(65M FXRP canonical). Rule #12 gains a complementary-trust-layer framing note.
One new rule (#22) added.

★ v3.13 Rule #22 NEW — Cross-workspace XRPL agentic-settlement composability tracker:

  Rationale: Flare is structurally XRPL-anchored — FXRP is a 1:1 on-chain
  representation of XRP, and PMW's first target chain is XRPL. XRPL-side agentic
  signals are therefore load-bearing inputs for Flare's FXRP/PMW positioning, not
  just neighboring-chain noise.

  Track:
    (a) XRPL native-XRP vs RLUSD agentic-settlement rotation (mirrors the XRPL
        workspace's Rule #33) as a FXRP mint-demand TAILWIND INDICATOR — more active
        native-XRP usage implies a larger addressable pool of XRP to bring on-chain
        as FXRP for yield/DeFi
    (b) whether the rotation validates or challenges the PMW XRPL-native-execution
        thesis (agents transacting natively in XRP, not a stablecoin wrapper, fits
        PMW's cross-chain-execution design)

  Baseline Jul 11 (from sister XRPL session):
    - XRPL agent XRP payments +77% / RLUSD turnover -32% in 24h (7-source cluster;
      ClawBank-attributed but flagged needs-verification in the XRPL cadence)

  Escalation logic:
    IF XRPL native-XRP agentic settlement sustains a >20pp share shift over a rolling
    7-day window AND FXRP mint volume OR Firelight vault utilization moves materially
    in the same window: escalate Critical (confirmed demand-transmission link)
    Otherwise: track as a light-touch tailwind indicator

  Discipline note: this is a RELEVANCE tracker, not a claim that XRPL activity
  mechanically drives FXRP demand. Report the correlation honestly and flag it as
  a hypothesis until a demand-transmission link (FXRP mint / vault utilization
  moving with the rotation) is actually observed. Do not overclaim causation.

  Cross-product implication:
    - n-payment v0.27 FCC/PMW/FDC-V2 adapter sprint (Sep 1-7) gains a demand-side
      narrative: native-XRP agentic demand on XRPL → FXRP mint demand on Flare
    - AgenticFAssets hackathon submission (this weekend's Flare sprint) can cite the
      rotation as live evidence its FXRP treasury-automation thesis is timely

  EXAMPLE FROM JUL 11: XRPL agents rotating toward native XRP is a tailwind indicator
  for FXRP mint demand — report it as such, but do not yet claim it has moved FXRP
  mint volume (no such data observed today); revisit at Sun Jul 13 with Firelight
  utilization + FXRP supply figures.

★ v3.13 Rule #21 — Firelight open item RESOLVED:

  The Firelight FXRP vault cap is 65M FXRP (canonical). Evidence: DefiLlama Spotlight
  + Firelight's own Medium (primary issuer) + Bitcoin.com + KuCoin, all March 2026.
  The 60.17M/$86.04M figure (single iheart Janus Dispatch podcast, "June 4 Crossroads")
  is a stale/launch-vault-era snapshot and is deprioritized. Cite 65M going forward.

  Rule #21 itself remains in force as the general-purpose metric-source
  disambiguation rule for any future numeric discrepancy.

★ v3.13 Rule #12 — complementary-trust-layer framing note:

  Flare FCC's "sealed box" confidential compute and Mastercard's Verifiable Intent
  (confirmed this week via the XRPL cadence to be a portable Mastercard+Google
  standard, not XRPL-exclusive) are COMPLEMENTARY trust primitives, not competitors:
    - Verifiable Intent = binds WHO authorized an agent payment (consent-binding)
    - FCC sealed box = keeps the BUSINESS LOGIC / proprietary data confidential
      while proving correct execution
  Position FCC as composing beside/above consent-binding trust layers in BD material,
  not as a rival to any single trust standard.
```

## Success criteria (updated v3.13)

Briefing is valid if v3.12 criteria + the following:
1. ★ NEW v3.13: Rule #22 NEW — cross-workspace XRPL agentic-settlement composability tracked as a FXRP mint-demand tailwind indicator, with the honest "relevance not causation" discipline note applied
2. ★ NEW v3.13: Rule #21 Firelight open item RESOLVED (65M FXRP canonical; 60.17M deprioritized), demonstrating the disambiguation rule works end-to-end (flag → route to primary source → resolve)
3. ★ NEW v3.13: Rule #12 complementary-trust-layer framing note applied (FCC + Verifiable Intent = complementary, not competing)
4. ★ NEW v3.13: 1 NEW canonical surface (DefiLlama Firelight Spotlight)

---

## Why these changes

### Change 1 — Rule #22 NEW: cross-workspace XRPL composability

**Today's catch**: the XRPL native-XRP agentic rotation is one of the most direct cross-workspace links in the whole workspace — FXRP literally is XRP on Flare — yet no rule connected XRPL settlement behavior to Flare's FXRP/PMW demand. Formalizing it (with an honest "relevance not causation" guardrail) turns a one-off observation into a tracked demand-side indicator.

**Cost**: +1 new rule, 0 new surfaces (uses the XRPL cadence's Rule #33 as its cross-reference).

### Change 2 — Rule #21 resolution: Firelight 65M

**Today's catch**: the disambiguation rule did its job — it flagged the 65M-vs-60.17M discrepancy last session, and this session routed to primary-issuer + canonical-aggregator sources to resolve it. The resolution (65M) validates the rule's principle that source *quality* beats source *recency* or *count*.

**Cost**: 0 new rules (resolution of an existing open item) + 1 new canonical surface (DefiLlama Spotlight).

### Change 3 — Rule #12 complementary-trust-layer framing

**Today's catch**: the XRPL cadence's finding that Verifiable Intent is a portable Mastercard+Google standard removes the temptation to position FCC as "Flare's answer to Verifiable Intent." They solve different halves of the agentic-trust problem — a complementary framing is more defensible and opens partnership rather than competition.

**Cost**: 0 new rules (framing note on existing #12), 0 new surfaces.

---

## What v3.13 does NOT change

- Rules #1-#20 unchanged in substance
- Rule #21 remains in force as the general-purpose metric-source disambiguation rule (only its Firelight-specific open item is resolved)
- Rule #12's CC-cohort escalation logic and counts unchanged (ALIGNED=3, COMPETING=1) — only a framing note added
- Rule #13's STP.13 tracking cadence unchanged — still monitoring toward the Sat Jul 12 close with no premature escalation
- Rule #4 flare-ai-kit release-tag tracking unchanged (0 releases sustained)
- FLR price tracking + $0.02094-anomaly exclusion unchanged

Total rule count: 22 (was 21 in v3.12; +1 new: #22)

---

## Adoption plan

- **Immediate** (this session, Sat Jul 11): v3.13 active
- **Sun Jul 13** (weekly Sunday catch-up): first scheduled v3.13 application + the session expected to report the STP.13 vote result (window closes Sat Jul 12) + Songbird canary Jul 13-14 status + first Rule #22 weekly check (does the XRPL native-XRP rotation persist past its 24h spike, and did FXRP mint/Firelight utilization move with it?)
- **Mon Jul 14**: Rule #4 flare-ai-kit release-tag check + Rule #13 STP.13 turnout retro
- **Fri Jul 17**: in-cadence primary — v3.13 stabilized; look for v3.14 candidates

## Surface count after this session

- Canonical surfaces: **55** (up from 54 in v3.12; +1: DefiLlama Firelight Spotlight as the canonical cap reference)
- Total rules: **22** (was 21 in v3.12; +1 new: #22)
- Q3-Q4 metric baselines: Firelight cap resolved to 65M FXRP (no longer pending); XRPL native-XRP agentic rotation added as a FXRP mint-demand tailwind indicator

## Cross-references

- Previous prompt version: [`./PROMPT-UPGRADE-2026-07-10.md`](./PROMPT-UPGRADE-2026-07-10.md)
- Session that authored v3.13: [`./2026-07-11-flare-briefing.md`](./2026-07-11-flare-briefing.md)
- Build brainstorm session: [`./01-2026-07-11-build-with-all-products.md`](./01-2026-07-11-build-with-all-products.md)
- Cross-workspace source: today's XRPL session ([`../../xrpl/2026-07-11-daily/`](../../xrpl/2026-07-11-daily/)) — Rule #33 (settlement-asset rotation) is the direct input to this session's Rule #22, and Rule #31 (portable Verifiable Intent) is the input to the Rule #12 framing note
