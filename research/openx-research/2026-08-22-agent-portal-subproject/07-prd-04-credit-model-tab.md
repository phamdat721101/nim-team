# Sub-PRD 4 — Credit Model tab

**Functional design source of truth**: the prior session's PRD §4 —
endpoint shape, the `agents.pricing` JSONB merge-not-replace logic,
migration `044`, and the explicit enforcement-is-out-of-scope non-goal
are all **reused verbatim**.

## 1. File

```
packages/agent-portal/src/app/[agentId]/credit-model/page.tsx   (~210 LOC)
```

## 2. Endpoints + migration (unchanged)

```
GET/PATCH /v3/studio/agents/:id/credit-model
```
Migration `044_agent_credit_model_config.sql` — same 2 additive columns
on `agents`, applied once to the one shared database regardless of which
frontend package reads/writes them.

## 3. What's different from the prior session's design

- **The "operating rules card" visual metaphor** (Crossmint-derived, per
  the prior session's competitor report) is rendered using the
  `agent-portal`'s denser spacing scale — the 3 fields (price / free
  trial / rate limit) sit in one tight card rather than 3 spaced-out form
  rows, reinforcing the "this is a rules object, not a scattered settings
  form" reading the design intent called for.

## 4. Acceptance criteria

Identical to the prior session's PRD §8 credit-model criterion (PATCH
preserves unrelated `pricing` keys) — re-verified against this package.
