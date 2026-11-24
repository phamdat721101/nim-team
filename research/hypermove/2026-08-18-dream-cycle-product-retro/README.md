# Dream Cycle — feature assessment & process retro (2026-08-18)

Written immediately after this same conversation got the paid Dream Cycle path working end-to-end for the first time in an 8-day, 6-session debugging arc. User asked for a nim-skill-enforced (memory + enforcer + compact + workrule) retrospective: does the feature actually work, what did it genuinely take to get here, and what process/product changes would prevent the next feature from costing a week to ship.

## Headline takeaways

- **The core learning loop works** (episode logs → clustered → extracted → consolidated memories), verified twice today with real content in and real matching facts out.
- **It is not yet a reliable feature**: extraction has a 20-50% per-run cluster failure rate, memory confidence/importance scores are hardcoded flat (0.5/0.5, not computed), and the paid path only started working hours before this file was written.
- **Root cause of the 8-day cost is process, not difficulty**: the same ESM/CJS dependency-crash class recurred 4 separate times instead of being caught once by a dependency audit; "fixed" was declared without live re-verification more than once, requiring follow-up "still broken" reports; the payment contract was redesigned at least 3 times with no versioning, silently invalidating each prior session's understanding.
- **8 concrete, actionable recommendations** are filed in the main content file — spanning a one-time dependency audit, a real gating smoke test, contract versioning, ownership-state visibility, and (the highest-leverage one) redirecting engineering time from payment-plumbing toward the feature's actual reliability and quality gaps.

## Files

| File | Purpose |
|---|---|
| [`01-feature-assessment-and-process-retro.md`](./01-feature-assessment-and-process-retro.md) | Full retro: feature assessment, 8-day timeline, root-pattern analysis, 8 recommendations, and what specifically made today's session succeed |

## Sources

- This conversation's own live work today (2026-08-18): reading `gateway.ts`/`paywall.ts`/`npayment-rails.ts` source directly, a real memo-bound XRPL testnet RLUSD settlement, and a confirmed paid `start_dream` run.
- `.nim/agent-support-log.md` (this workspace's own WR-06 tracked memory), 2026-08-11 through 2026-08-18 entries.
- `hypermove-app`'s own `docs/feedback/` series, 2026-08-17 and 2026-08-18 files (5 files, cross-linked).
- Prior bd-team sessions: [`2026-08-11-dream-cycle-fcc-rlusd-status-review/`](../2026-08-11-dream-cycle-fcc-rlusd-status-review/).

## Locked sentence

*Dream Cycle's core learning loop is real and now provably works end-to-end, including its paid path for the first time in an 8-day arc — but getting there cost 4 repeats of the same dependency-crash class, at least 3 undocumented payment-contract redesigns, and one real wasted payment, almost entirely because "fixed" kept being declared without a live end-to-end re-test; the feature's actual reliability gaps (a 20-50% extraction failure rate and hardcoded confidence scores) were never the thing being worked on.*
