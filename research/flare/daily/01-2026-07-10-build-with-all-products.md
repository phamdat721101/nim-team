# Build with all products — Fri Jul 10 2026 Flare signals

> **Source signals**: [`2026-07-10-flare-briefing.md`](./2026-07-10-flare-briefing.md) — zero fresh Flare-native killer signals; STP.13 Day-5 mid-window; 1 light-touch adjacent signal (Cloudflare-OpenAI research pilot); 1 disambiguation catch (Firelight FXRP cap discrepancy)
> **Prompt version**: v3.12 ([`PROMPT-UPGRADE-2026-07-10.md`](./PROMPT-UPGRADE-2026-07-10.md))
> **Q3-Q4 delta**: +$1-2K (narrow; verification-strengthening, not new pipeline)

---

## Why this session's build synthesis is narrow

Today is a genuinely thin signal day for Flare specifically — STP.13 is mid-vote with no result, and there's been no Flare Foundation press activity since Wednesday. The honest move here is not to manufacture cross-product compositions from a thin news day, but to (a) confirm the existing plan (n-payment v0.27 FCC/PMW/FDC-V2 sprint, Sep 1-7) is still correctly scoped given STP.13's still-pending status, and (b) flag the dependency this sprint has on STP.13 actually passing — a risk that hasn't been explicitly stated in prior sessions' sprint-confidence framing.

---

## The one substantive cross-product point: n-payment v0.27 sprint depends on STP.13 passing

**Observation**: prior sessions (Jul 6-9) have progressively built confidence in the n-payment v0.27 FCC + PMW + FDC V2 adapter sprint (Sep 1-7) as if its Flare-side prerequisites were settled. They are not yet settled — STP.13 is the governance vote that determines whether FCC deploys to Songbird canary at all. If STP.13 fails (or passes with modifications that delay the Songbird timeline), the Sep 1-7 sprint's FCC-adapter component has no live target to compose against on Flare's mainnet timeline.

**This is not a new risk being introduced today** — it's a dependency that has been implicit in every session since Jul 1 but was never stated as a conditional. Flagging it explicitly here doesn't change the sprint plan; it makes the plan's risk surface more honest.

**Recommended framing going forward**: n-payment v0.27's FCC adapter work should be described as "contingent on STP.13 approval (result expected Sat Jul 12) and successful Songbird canary (Jul 13-14 if approved) ahead of the Sep 1 mainnet target" rather than as an unconditional sprint commitment. The PMW and FDC V2 components of the same sprint are less directly gated by STP.13 specifically (PMW dev docs are already live regardless of the vote outcome), so a partial-sprint fallback (ship PMW + FDC V2 adapter work even if FCC-specific work slips) is worth having as an explicit contingency rather than an implicit one.

**Effort**: 0h new work — this is a framing/risk-disclosure correction to the existing sprint plan doc, not a new build task. ~15min to update the sprint plan document's risk section if/when next touched.

---

## 10-product build matrix (abbreviated — no new signals to compose against most products today)

### RAIL (1)

**n-payment SDK** — chain-agnostic payment rail
- **Today's relevance**: the STP.13-dependency framing above. No new Flare-specific code work triggered today.
- **Marginal effort**: 0h build; ~15min risk-disclosure update to the existing v0.27 sprint plan doc.

---

### CORE, SDK, LIGHTHOUSE, VARIANT, EXAMPLE, Vietnamese DevRel (all products)

- **No new Flare-specific signal to compose against any of these today.** Unlike yesterday's XRPL session (which had 3 genuinely new signals to synthesize against the 10-product portfolio), today's Flare session has zero fresh Flare-native signals — the honest output is "nothing changes for these products today," not a manufactured composition.
- This is consistent with how the daily-research cadence is supposed to work: some days produce KILLER signals worth building against; other days produce verification and precision work. Today is the latter for Flare.

---

## What we deliberately do NOT do today

- **Do NOT** invent a cross-product composition to fill space — yesterday's XRPL session had 3 genuinely new signals; today's Flare session has 0. Padding this document with speculative compositions would misrepresent the actual state of the research.
- **Do NOT** treat the Firelight FXRP cap discrepancy as resolved — it's explicitly flagged as an open item in the daily briefing and the v3.12 prompt patch; resolving it requires checking `dev.flare.network/fxrp/firelight/status` directly, which wasn't done in this time-boxed session.
- **Do NOT** escalate the Cloudflare-OpenAI research pilot to a Confidential-Compute-cohort signal (Rule #12) — it's explicitly a Rule #4 (general ecosystem velocity) signal, not a CC-specific one, per today's Rule #4 addition.
- **Do NOT** treat n-payment v0.27's FCC adapter component as an unconditional sprint commitment — it is contingent on STP.13 passing, which won't be known until Sat Jul 12.

---

## Day-1 execution list (Fri Jul 10 remaining hours + weekend)

Priority-ranked:

1. **Fri Jul 10 today (~30min remaining)**:
   - Ship v3.12 patch [DONE this session]
   - Update n-payment v0.27 sprint plan doc's risk section with the STP.13-contingency framing (~15min)

2. **Sat Jul 12** (0h dedicated task, just awareness):
   - STP.13 voting window closes — no action needed today, but this is the date the result becomes checkable

3. **Sun Jul 13 (weekly catch-up, ~1h)**:
   - Report the STP.13 vote result (pass/fail/modified)
   - If passed: confirm Songbird canary Jul 13-14 timeline is on track
   - If failed or delayed: revise the n-payment v0.27 FCC-adapter contingency framing from "contingent, likely" to "contingent, blocked" and consider whether the partial-sprint fallback (PMW + FDC V2 only) should become the primary plan
   - Resolve the Firelight FXRP cap discrepancy by checking `dev.flare.network/fxrp/firelight/status` directly

4. **Mon Jul 14 (~30min)**:
   - Rule #4 flare-ai-kit release-tag weekly Monday explicit check (has flare-ai-kit shipped anything by now? still expecting 0, but check)
   - Rule #13 STP.13 turnout retro (how many validators voted, what was the margin)

---

## Cross-references

- Full briefing: [`2026-07-10-flare-briefing.md`](./2026-07-10-flare-briefing.md)
- Prompt patch: [`PROMPT-UPGRADE-2026-07-10.md`](./PROMPT-UPGRADE-2026-07-10.md)
- Prior day: [`2026-07-09-flare-briefing.md`](./2026-07-09-flare-briefing.md) + [`01-2026-07-09-build-with-all-products.md`](./01-2026-07-09-build-with-all-products.md)
- Cross-workspace parallel: today's XRPL daily research session (same day) surfaced 3 substantive signals + its own general-purpose skepticism rule (Rule #32); this Flare session's honest output is thinner by comparison — both are correct reflections of what each network actually produced today, not an artifact of inconsistent research effort.
