# Flare Daily Research Prompt v3.12 — Patch (2026-07-10)

> **What changed vs v3.11-interim (Thu Jul 9)**: Fri Jul 10's first in-cadence run under v3.11-interim surfaced zero fresh Flare-native killer signals (STP.13 Day-5, mid-window, no vote result — this is expected, not a gap). Two small, honest additions came out of the session instead of a headline signal: (1) a direct re-fetch of `flare-ai-kit`'s GitHub releases page surfaced a genuine numeric discrepancy that prior sessions have been citing inconsistently — the Firelight FXRP vault cap has been reported as both 65M FXRP (DefiLlama Spotlight + Medium + Bitcoin.com) and 60.17M FXRP (Janus Dispatch podcast via iheart.com) across different sessions, without either being reconciled against the canonical `dev.flare.network/fxrp/firelight/status` page; (2) Cloudflare announced a Jul 8 research pilot with OpenAI (crawling/indexing signal-sharing) that isn't Confidential-Compute-specific but is a fresh data point in the existing Rule #4 Cloudflare-vs-flare-ai-kit partnership-velocity comparison.
>
> v3.12 ships **NEW Rule #21** (metric-source disambiguation flag — when two sessions cite conflicting numeric figures for the same tracked metric from different secondary sources, flag it explicitly and route to the canonical primary source rather than silently picking one) + **Rule #4 minor addition** (Cloudflare non-CC-specific partnership announcements now count as light-touch data points in the release/partnership-velocity comparison, without triggering a full escalation) + **1 canonical surface promoted** (`dev.flare.network/fxrp/firelight/status` — the Flare-native canonical vault-status endpoint, which should have been the primary source for Firelight cap tracking from the start, not secondary podcast/aggregator citations).
>
> **Adoption**: Effective **immediately** (this session). Next scheduled application: **Sun Jul 13** weekly catch-up (also the session expected to report the STP.13 vote result).

---

## Summary of changes vs v3.11-interim

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #21 NEW — metric-source disambiguation flag.** When a tracked metric (price, TVL, vault cap, adoption %, etc.) is cited from two different secondary sources across sessions with materially different values, and a canonical primary source exists for that metric, the daily briefing must (a) explicitly flag the discrepancy rather than silently pick one number, (b) cite both figures with their sources, and (c) route to the canonical primary source (official dev-hub/protocol status page) for reconciliation in the next session rather than resolving it via inference or averaging. | Today's session found two Firelight FXRP cap figures cited across prior sessions (65M vs 60.17M) that were never reconciled — likely either a genuine cap-raise event that some sources captured and others didn't, or two distinct vault instances. This is exactly the kind of untracked inconsistency that compounds over many sessions if not caught explicitly. This rule is general-purpose across all tracked Flare metrics, not Firelight-specific — it should catch the next instance of this pattern too (e.g., the FLR price variance between $0.0066-$0.0071 mainstream sources vs the occasional $0.02094 figure that has appeared in at least one prior session, which is very likely a different, similarly-named token or pool-share unit and should be explicitly excluded going forward unless a source explains the discrepancy). |
| **REFINE calibration rule** | **Rule #4 minor addition — Cloudflare non-CC-specific partnership announcements as light-touch tracking.** Rule #4 already tracks flare-ai-kit's release-tag cadence against Cloudflare Agents SDK's release cadence (currently 0:6 for Q2 2026). v3.12 extends this lightly: Cloudflare partnership announcements that are NOT Confidential-Compute-specific (e.g., the Jul 8 OpenAI research pilot on crawling/indexing) still count as qualitative data points in the broader "Cloudflare ecosystem velocity vs flare-ai-kit inactivity" narrative, without triggering their own escalation or requiring a dedicated new rule. This keeps Rule #12 (the CC-cohort-specific rule) focused on genuinely Confidential-Compute-relevant signals, while giving Rule #4 room to note adjacent Cloudflare momentum without inflating Rule #12's signal count artificially. | Cloudflare's Jul 8 OpenAI research pilot is a real signal of Cloudflare's partnership velocity, but it is not a Confidential Compute signal and should not be miscounted toward Rule #12's ALIGNED cohort escalation logic (which requires CC-specific integrations). Distinguishing "Cloudflare is generally fast-moving" (Rule #4) from "Cloudflare is specifically active in Confidential Compute" (Rule #12) prevents the two rules' signal counts from blurring together. |
| **PROMOTE canonical surface** | **`https://dev.flare.network/fxrp/firelight/status`** — promoted from an occasionally-cited secondary reference to the explicit canonical primary source for Firelight vault-cap and utilization tracking, per Rule #21. | This URL already existed in the surface list (referenced in at least one prior session) but was not consistently used as the primary source ahead of podcast/aggregator citations. Rule #21 requires routing disambiguation to the canonical primary source — this surface IS that source for Firelight-specific metrics and should be checked directly before repeating either the 65M or 60.17M figure externally. |

---

## v3.12 prompt (delta only — full text mirrors v3.11-interim + additions below)

```
## ★ CALIBRATION RULES (UPDATED v3.12 — now 21 rules; #4 minor addition, #21 NEW)

Rules #1-#20 sustained from v3.11-interim unchanged except the Rule #4 addition below.

★ v3.12 Rule #21 NEW — Metric-source disambiguation flag (general-purpose):

  Applies to ANY tracked numeric metric in the daily briefing (price, TVL, vault cap,
  adoption %, staked amount, utilization rate, etc.), not Firelight-specific.

  Trigger condition:
    - A metric has been cited with materially different values (>10% relative
      difference, or a qualitatively different order-of-magnitude/unit) across two
      or more sessions, sourced from different secondary outlets
    - A canonical primary source exists (official protocol dev-hub, GitHub repo,
      Foundation blog, on-chain explorer) that could resolve the discrepancy

  Required response:
    1. Flag the discrepancy explicitly in the daily briefing — do not silently
       adopt one figure or average the two
    2. Cite BOTH figures with their respective sources and publish dates
    3. Route to the canonical primary source for reconciliation; if reachable in
       the current session, fetch it directly and report the resolved figure;
       if not reachable or ambiguous, explicitly defer resolution to the next
       session and note it as an open item
    4. Do NOT treat "cited by more sources" as equivalent to "correct" — secondary
       sources often re-syndicate the same original number, so source count is not
       evidence of accuracy independent of primary-source verification

  Rationale: this mirrors the discipline the XRPL research cadence adopted the same
  day (its own Rule #32, recurring-narrative skepticism) — precision matters more
  than narrative momentum, and a workspace research cadence that silently resolves
  discrepancies by picking whichever number "sounds more current" will accumulate
  compounding errors across dozens of sessions.

  EXAMPLE FROM JUL 10: Firelight FXRP vault cap cited as 65M (DefiLlama Spotlight +
  Medium + Bitcoin.com, referencing a cap-raise event) vs 60.17M (Janus Dispatch
  podcast via iheart.com, with a precise $86.04M / 59.91M-staked breakdown). Neither
  was checked against dev.flare.network/fxrp/firelight/status directly in this
  session (time-boxed); flagged explicitly as an open item for the next session
  rather than silently resolved.

★ v3.12 Rule #4 MINOR ADDITION — Cloudflare non-CC partnership announcements as
    light-touch data points:

  Existing Rule #4 tracks flare-ai-kit release-tag cadence vs Cloudflare Agents SDK
  release cadence (0:6 for Q2 2026, sustained). v3.12 adds: Cloudflare partnership
  or product announcements that are NOT Confidential-Compute-specific still count
  as qualitative "ecosystem velocity" data points under Rule #4, distinct from
  Rule #12's CC-specific cohort tracking.

  Distinction:
    - Rule #4 = general Cloudflare ecosystem/release/partnership velocity (broad)
    - Rule #12 = specifically Confidential-Compute-relevant cohort activity (narrow)
    - A Cloudflare announcement can trigger Rule #4 tracking without triggering
      Rule #12 escalation if it isn't CC-specific

  EXAMPLE FROM JUL 10: Cloudflare + OpenAI research pilot (crawling/indexing signal-
  sharing, announced Jul 8) is a genuine Cloudflare partnership-velocity signal but
  is not Confidential-Compute-relevant — tracked under Rule #4, does not count
  toward Rule #12's ALIGNED-cohort escalation threshold.
```

## Success criteria (updated v3.12)

Briefing is valid if v3.11-interim criteria + the following:
1. ★ NEW v3.12: Rule #21 NEW — any metric-source discrepancy encountered is explicitly flagged, not silently resolved, per this session's Firelight cap example
2. ★ NEW v3.12: Rule #4 minor addition — Cloudflare non-CC partnership signals are tracked distinctly from Rule #12's CC-specific cohort
3. ★ NEW v3.12: 1 canonical surface promoted (`dev.flare.network/fxrp/firelight/status`) as the explicit primary source for Firelight metrics going forward

---

## Why these fixes

### Fix 1 — Rule #21 NEW: metric-source disambiguation

**Today's catch**: the Firelight FXRP cap discrepancy (65M vs 60.17M) had been silently present across at least two prior sessions without anyone flagging it. This is a low-stakes example, but the failure mode — citing a number because it's the one most recently seen, rather than because it's been verified against a primary source — is exactly the kind of drift that erodes research-cadence credibility over time, especially if a discrepancy of this type ever occurs on a higher-stakes metric (e.g., a grant amount, a partnership dollar figure, or a security-relevant parameter).

**Cost**: +1 new rule, 0 new canonical surfaces (surface already existed, just wasn't prioritized), applies to every future session.

### Fix 2 — Rule #4 minor addition: Cloudflare non-CC signal distinction

**Today's catch**: the Jul 8 Cloudflare-OpenAI pilot is real and worth noting, but conflating it with Rule #12's CC-specific cohort tracking would have inflated that rule's signal count without justification. Keeping the two rules cleanly separated (general ecosystem velocity vs CC-specific cohort) preserves the integrity of Rule #12's escalation thresholds.

**Cost**: 0 new rules (addition to existing #4), 0 new canonical surfaces.

---

## What v3.12 does NOT change

- Rules #1-#20 unchanged in substance (only #4 gets a minor scope-clarifying addition)
- Rule #12's CC-cohort escalation logic and counts unchanged (ALIGNED=3, COMPETING=1)
- Rule #13's STP.13 tracking cadence unchanged — still monitoring toward the Sat Jul 12 close with no premature escalation
- Rule #19's XRPL adoption-vs-amendment gap tracking (mirroring the XRPL workspace's Rule #28) unchanged — no new data on that front today
- Rule #17's Stellar Protocol 27 / governance-cadence-comparison tracking unchanged
- FLR price tracking methodology unchanged, though the disambiguation habit from Rule #21 should also apply if the $0.02094 figure recurs in a future session without explanation

Total rule count: 21 (was 20 in v3.11-interim; +1 new: #21)

---

## Adoption plan

- **Immediate** (this session, Fri Jul 10): v3.12 active for the remainder of today's build-synthesis work
- **Sun Jul 13** (weekly Sunday catch-up): first scheduled v3.12 application. This is also the session expected to report the STP.13 vote result (window closes Sat Jul 12) — a genuinely fresh Flare-native signal is likely here after two sessions (Jul 9, Jul 10) with none.
- **Mon Jul 14** (weekly Monday): Rule #4 flare-ai-kit release-tag check + Rule #13 STP.13 turnout retro
- **Fri Jul 17**: in-cadence primary — v3.12 stabilized; check whether the Firelight cap disambiguation (Rule #21) was resolved

## Surface count after this session

- Canonical surfaces: **53** (up from 52 in v3.11-interim; +1: `dev.flare.network/fxrp/firelight/status` promoted from occasional-reference to explicit primary source; net figure stays close since no brand-new URL was discovered, just re-prioritized)
- Total rules: **21** (was 20 in v3.11-interim; +1 new: #21)
- Mandatory daily queries: unchanged structurally, but Rule #21's disambiguation check is now an implicit check applied whenever a numeric metric is reported, similar to how the XRPL cadence's Rule #32 skepticism check works
- Q3-Q4 metric baselines: unchanged in count; Firelight cap flagged as pending-reconciliation rather than resolved with a new baseline

## Cross-references

- Previous prompt version: [`./PROMPT-UPGRADE-2026-07-09.md`](./PROMPT-UPGRADE-2026-07-09.md)
- Session that authored v3.12: [`./2026-07-10-flare-briefing.md`](./2026-07-10-flare-briefing.md)
- Build brainstorm session: [`./01-2026-07-10-build-with-all-products.md`](./01-2026-07-10-build-with-all-products.md)
- Cross-workspace parallel: today's XRPL research (same day) independently added a general-purpose skepticism/precision rule (Rule #32) for a different reason (recirculating unverified narrative vs. this session's metric-source discrepancy) — both point to the same underlying discipline: verify before repeating, across every daily-research cadence in this workspace.
