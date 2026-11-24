# Tech Pulse cadence — weekly (not daily)

> **Cadence:** weekly, not daily — deliberately lighter than the XRPL/Flare/Stellar
> Mon-Wed-Fri primary cadence, sized to the ~1% token-credit budget this agent was built
> under (see `06-gstack-scoring-design.md`'s pre-mortem T3, weighted 0.7/15: a daily cadence
> would likely blow the cap once compounded over a quarter).
>
> **Source:** [`.kiro/skills/tech-pulse/SKILL.md`](../../../.kiro/skills/tech-pulse/SKILL.md) +
> [`research/tech-pulse/`](../../research/tech-pulse/) (first session: 2026-08-17-daily/).

## Checklist (run once per week, ~15-20 min)

```
[ ] 1 — Invoke tech-pulse skill: research Beat A (web3) + Beat B (AI harness/models)
[ ] 2 — Run node ~/pqd/nim-skill/dist/cli.js workrule check before starting
[ ] 3 — Score each finding (Recency/Reliability/Actionability, ≥9/15 to include)
[ ] 4 — F2 convergence score printed per gstack-review Section 6
[ ] 5 — Any caught gap -> node ~/pqd/nim-skill/dist/cli.js lessons capture
[ ] 6 — New session folder: research/tech-pulse/<YYYY-MM-DD>-daily/
[ ] 7 — Update research/tech-pulse/README.md's Sessions table + hypotheses
```

**Honest-skip allowed.** If a week is skipped, log why in the next session's README rather
than silently lapsing — same convention the XRPL daily-cadence sessions already use for
off-cadence/skipped days (see `research/xrpl/daily/` for precedent).

## When to escalate cadence

If a single week surfaces a genuinely urgent signal (e.g. a direct competitive threat to
a shipped product, like Finding 2 in `2026-08-17-daily/01-beat-a-web3.md`), an ad-hoc
session can run outside the weekly slot — same "off-cadence ad-hoc trigger" pattern the
XRPL/Flare sessions use. Document the trigger source in that session's README.

## Review cadence

- **Monthly:** re-score the topic's aggregate F2/F4/F14 trend (are the two beats
  converging more over time? are external adopters/channels appearing?) — feed into a
  Task-6-style re-score if the picture has genuinely shifted.
- **Quarterly:** decide whether to escalate to bi-weekly if the token-budget picture allows,
  per this cadence file's own Gstack-reframed bar.
