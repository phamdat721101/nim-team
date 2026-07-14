# 04 — Jul 10 cash plan (ranked by real revenue proximity, not research quality)

Every item below is scored on **days-to-cash** and **counterparty already identified**, not on Gstack score or narrative quality. The rule for tomorrow: no new research session opens until one of Rank 1-3 has moved.

## Rank 1 — AgenticFAssets hackathon sprint (start today, per its own calendar)

**Why it's Rank 1**: it's the only item in the entire pipeline with (a) a hard external deadline (FAssets Incentive Program closes **Jul 31**), (b) a real prize pool attached (DoraHacks hackathon prize + grant), and (c) a fully-scoped sprint plan already written (`research/flare/2026-07-09-hackathon-agentic-fassets/05-15h-sprint-plan-and-submission-checklist.md`) that starts **today, Fri Jul 10**.

**What to do**: execute the ~5h Fri block exactly as scoped — repo scaffold + `treasuryPoller` + `mintExecutor` + `vaultDepositor`. This is code, not research. It directly produces the submission that competes for real money.

**Days to cash**: Sun Jul 12 (demo + submission) → hackathon judging window → **realistic cash date late Jul / early Aug** if it places. FAssets Incentive Program grant application (separate ask, same underlying work) has its own timeline against the Jul 31 program close.

**What "done" looks like tomorrow**: repo exists, `enterTournament`... no — this is AgenticFAssets, not Gladium. Correct done-criteria: repo scaffolded, testnet XRPL treasury poll working, first FXRP mint executed on testnet, committed to git.

## Rank 2 — Follow up on the 3 sent DMs (check + respond, don't re-draft)

**Why it's Rank 2**: these are the only 3 items today that put a specific claim in front of a specific external human who can say yes/no. If any reply lands overnight or tomorrow morning, that's the highest-leverage 10 minutes of the day.

**What to do**:
1. Check for replies from Kevin Pat (PolyStation), Joey Lau (Virtuals), GOAT Foundation team
2. If any reply — respond same-day. Per `communications.md`, any NEW outbound message still needs approval, but responding to an inbound reply in an already-approved thread is lower-friction (confirm exact policy interpretation with Pham before sending, since the rule is strict about explicit approval per message)
3. If no reply by midday, **do not re-send or escalate today** — the post-send playbooks already documented (e.g., `06-post-send-playbook.md` for Virtuals) specify a Day-3/Day-7 follow-up cadence; respect it rather than appearing pushy

**Days to cash**: unknown, entirely dependent on counterparty. GOAT Foundation partnership (if it lands) is the most likely to have near-term dollar attached (grant/co-marketing budget). Virtuals and PolyStation are more relationship-building than immediate-cash.

## Rank 3 — Any pending grant application that's actually ready to submit (not drafted, submitted)

**Check today**: scan for any grant application across all sessions marked "target" or "draft" that has all required materials already written and just needs the submit button pressed. Candidates to check first thing Jul 10:
- SCF (Stellar Community Fund) rounds — multiple prior sessions reference SCF #44/#45 targets
- XRPL Grants Wave 9/10 — referenced across multiple XRPL sessions
- Flare Grants AI track
- FAssets Incentive Program (ties to Rank 1)

**Action**: for each, check the actual submission portal deadline and required-fields checklist against what's already written. If 100% of required material exists, submit today — a submitted grant application, even before an award decision, is a real external-facing action (satisfies F7 burden-of-proof) that a research document is not.

## What NOT to do tomorrow

- **Do not start a new research/PRD session** unless Rank 1-3 are all either done or blocked-on-external-party by midday
- **Do not write another Gstack-scored proposal document** for a product that doesn't have a counterparty attached yet
- **Do not re-run daily XRPL/Flare/GOAT/Stellar briefings out-of-cadence** unless something materially new breaks (today's AutoResearch check found nothing that wasn't already captured) — tomorrow, Fri Jul 10, IS the in-cadence day for all 4, so they'll naturally run; that's fine, but keep them to their normal scope and don't let them consume hours that should go to Rank 1

## Kinetic — explicit decision needed, not another research session

Kinetic has had zero commits in 29 days and isn't on any active sprint's critical path. This retro is not recommending action on Kinetic tomorrow, but it is recommending Pham make an **explicit** decision this week (not via another research session, via a 1-line note in this file or the workspace log) on one of three options:
1. **Deprioritize explicitly** — write the 1-line note, move on, stop letting it silently drift
2. **Re-activate with a specific near-term milestone** — e.g., resume the Somnia v2/LiFi cross-chain work with a dated target
3. **Sunset** — if it's genuinely not worth further investment, say so and archive

Any of the three is fine. Silent drift for another 29 days is the only bad outcome, because it means hours aren't being allocated by decision, they're being allocated by whatever got researched most recently.

## Success criteria for Jul 10 (check against this list Fri evening)

- [ ] AgenticFAssets sprint Day-1 (~5h) executed — repo scaffolded + treasuryPoller + mintExecutor + vaultDepositor on testnet
- [ ] All 3 pending DM threads checked for replies at least once
- [ ] At least 1 grant application actually submitted (not just drafted) if materials are ready
- [ ] Kinetic decision made explicit (1-line note is sufficient)
- [ ] Zero new research/PRD sessions started unless Rank 1-3 are done or externally blocked

If 4 of 5 boxes check, Jul 10 was a materially different day than Jul 9. If fewer than 3 check, the retro should be re-run Jul 10 evening with the same bluntness applied.

## Cross-references

- TL;DR — [`./00-tldr.md`](./00-tldr.md)
- Source-code state — [`./01-source-code-state.md`](./01-source-code-state.md)
- Full activity ledger — [`./02-full-activity-inventory.md`](./02-full-activity-inventory.md)
- Gstack review of today — [`./03-gstack-review-of-today.md`](./03-gstack-review-of-today.md)
