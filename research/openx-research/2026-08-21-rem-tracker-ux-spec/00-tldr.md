# REM tracker UI/UX — TL;DR

> Session: [README.md](README.md)

## Product decision

Build a read-mostly **REM Tracker** for an operator who owns or has explicitly registered a HyperMove Dream Cycle agent. Its job is to answer four questions in one place:

1. What did this agent’s most recent Dream Cycle accomplish?
2. What rules, error patterns, and preferences should it carry forward?
3. Which generated SOPs have evidence, and where are they in validation?
4. Is a promoted, hash-bound SOP ready for human review as an OpenX supplier candidate?

## V1 experience

`My agents → Agent overview → REM run evidence → Learn queue → Skillify board → Review queue`

The overview uses `get_wake_context` as its canonical read model, then augments it with `dream.session`, `get_dream_stats`, `get_dream_skills`, and `get_dream_episode_diagnostics`. It is deliberately one-agent-first and read-only.

## Non-negotiable truth labels

- **Activity is aggregate.** There is no itemized episode-list API; never label the digest as a timeline.
- **Scores can be placeholders.** Flat `0.50 / 0.50` confidence and importance must display an uncertainty badge and cannot drive a “best” recommendation.
- **Partial or failed extraction is not success.** Surface failed cluster count, failure reasons, and safe error detail from `stage_summaries.extraction`.
- **Promoted means validated SOP, not published agent.** Marketplace onboarding requires an explicit operator approval and a configured destination.

## The visual thesis

Use three semantic lanes that mirror the agent learning loop: **Did** (blue), **Learn** (violet), and **Skillify** (green). A persistent amber/red reliability strip sits above them only when the evidence is incomplete, stale, blocked, or failed. This keeps a successful-looking dashboard from hiding the parts an operator must investigate.
