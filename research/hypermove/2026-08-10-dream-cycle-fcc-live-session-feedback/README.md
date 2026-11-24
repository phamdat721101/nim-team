# HyperMove Dream Cycle + FCC confidential mode — live session feedback + 4 PRDs (2026-08-10)

**Trigger:** Direct instruction to use HyperMove MCP's Dream Cycle to consolidate
learning from all connected-project tasks (`hypermove-app` + `nim-skill`) via
`nim-skill`'s enforce/memory/workrule discipline, and to also exercise Dream Cycle's FCC
(Flare Confidential Compute) mode. This is a follow-up to
[`../2026-07-27-dream-cycle-practical-readiness-feedback/`](../2026-07-27-dream-cycle-practical-readiness-feedback/)
— that package's cost-attribution fix is re-confirmed working here via an independent
live test; this package documents 3 new findings from actually running the tools this
session, not from reading source.

## What was verified live, this session (not assumed)

1. **Pre-flight, before attempting confidential mode**: `flare.confidential.status` on
   Songbird → structured refusal (FCC not live). `payments.status({tier:"confidential"})`
   → `{active:false}`. Both independently confirm the documented boundary in
   `hypermove-app`'s own README (`SIMULATED_TEE=true`, no real attestation available).
2. **Ownership guard fired correctly**: `submit_episode_log(agent_id:"hypermove-app")`
   was rejected — already claimed by a different session. Resolved by using
   `hypermove-app-project` instead; 9/9 episodes ingested.
3. **Dream cycle ran 4 times total** across the two agent identities (3x
   `hypermove-app-project`, 1x `nim-skill`), varying preset and the `confidential` flag.

## The 3 new findings (full evidence in `01-live-session-findings.md`)

| # | Finding | Severity | PRD |
|---|---|---|---|
| A | `hypermove-app-project`'s 3 dream-cycle runs all reported `episodes_in: 0` despite `submit_episode_log` confirming `ingested_count: 9` moments before each. `nim-skill`, run the same way in the same session, correctly showed `episodes_in: 4`. Reproducible, not a one-off. | High | `02-prd-episodes-in-zero-bug.md` |
| B | `start_dream({confidential: true})` against the (confirmed-unsatisfied) confidential gate does not refuse or warn — it silently starts a plaintext run. The only way to discover this is a separate `get_dream_config` call after the fact. | High | `03-prd-confidential-mode-explicit-refusal.md` |
| C | `nim-skill`'s run correctly failed all 3 extraction clusters and charged $0 (07-27 fix confirmed still working) — but `get_dream_stats` gives no reason code for *why* extraction failed, same opacity the 07-27 package already flagged for pruning, now confirmed to also apply to extraction. | Medium | `04-prd-extraction-failure-reason-surfacing.md` |

A smaller UX fix (`05-prd-agent-ownership-ux.md`, Low severity) covers the ownership-
rejection message this session also hit — working as designed, just not actionable copy.

## Doc map

| # | File | Covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary |
| 01 | [`01-live-session-findings.md`](./01-live-session-findings.md) | Full evidence trail — every raw tool call/response this session made, cited verbatim |
| 02 | [`02-prd-episodes-in-zero-bug.md`](./02-prd-episodes-in-zero-bug.md) | PRD — Finding A, with 3 ranked root-cause hypotheses |
| 03 | [`03-prd-confidential-mode-explicit-refusal.md`](./03-prd-confidential-mode-explicit-refusal.md) | PRD — Finding B |
| 04 | [`04-prd-extraction-failure-reason-surfacing.md`](./04-prd-extraction-failure-reason-surfacing.md) | PRD — Finding C |
| 05 | [`05-prd-agent-ownership-ux.md`](./05-prd-agent-ownership-ux.md) | PRD — ownership-rejection message copy (Low severity, message-only) |

## What this session deliberately does not claim

- Does not claim Finding A is root-caused — 3 hypotheses are offered, ranked by how
  cheaply each can be checked with server-side log access this session did not have.
- Does not claim the confidential-mode success path (Finding B's acceptance criteria,
  second bullet) is broken — only the always-unsatisfied-gate path was testable this
  session, since FCC is confirmed not live on Songbird and no confidential payment was
  settled. The success path needs separate verification once both are available.
- Does not re-litigate the 07-27 package's 4 PRDs — this session did not check whether
  those shipped; it only independently re-confirmed the cost-attribution fix (Finding C's
  `$0` charged for failed clusters) still holds via a fresh, unrelated live test.

## Locked sentence

*The 07-27 cost-attribution fix is holding up under a second, independent live test run
today — but this session surfaced a new, reproducible bug shaped exactly like silent
data loss (episodes ingested successfully, then invisible to the run meant to consolidate
them) and confirmed that confidential mode fails silently-downgraded rather than loudly
refused, which is the riskier of the two failure shapes for any caller relying on Dream
Cycle for a genuine privacy guarantee rather than a best-effort one.*
