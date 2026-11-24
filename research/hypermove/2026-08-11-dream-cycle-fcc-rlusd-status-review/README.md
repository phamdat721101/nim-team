# HyperMove status review — Dream Cycle, FCC/Flare, RLUSD/XRPL/T54 (2026-08-11)

nim-skill-enforced (enforce mode + memory + compact mode + workrule) review of hands-on
experience with HyperMove's MCP tooling, requested as: *"detailed info on how Dream Cycle
currently works, how FCC & Flare network integration currently works, and whether RLUSD
payment settlement via XRPL testnet + T54 facilitator is actually complete."*

## What's new in this session vs. the corpus

Seven prior sessions (2026-07-19 through 2026-08-10) already accumulated deep, correct
findings on all three areas — see the memory-check summary in `00-tldr.md`. **This session's
distinct contribution is direct source verification**: it re-read `dream/pipeline.ts`,
`dream/extract.ts`, `npayment-rails.ts`, `providers/flare.ts`, `registry.ts`, and
`payment-router.ts` line-by-line and **confirmed that all 8 PRDs proposed across the two
2026-08-10 sessions are already implemented in source**, with doc comments dated 2026-08-10
matching the fix descriptions exactly. No prior session had confirmed a fix actually landed —
each proposed a fix and stopped. This session closes that loop for the *source tree*, while
being explicit about what remains unverified for the *live deployment*.

## Documents

| # | File | What it covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | Two-paragraph answer to the three target questions + one locked sentence |
| 01 | [`01-dream-cycle-status.md`](./01-dream-cycle-status.md) | Full Dream Cycle mechanics — pipeline stages, presets, cost gating, confidential mode, what's fixed vs. open |
| 02 | [`02-fcc-flare-status.md`](./02-fcc-flare-status.md) | Full FCC/Flare architecture — Songbird vs. Coston2, PMW, attestation binding, why the confidential path is unreachable today |
| 03 | [`03-rlusd-xrpl-t54-status.md`](./03-rlusd-xrpl-t54-status.md) | Full RLUSD/XRPL settlement mechanics — the 3 gates a caller must clear, what's code vs. deployment-config |
| 04 | [`04-prds-hypermove-upgrades.md`](./04-prds-hypermove-upgrades.md) | 5 PRDs for hypermove-app: version-hash endpoint, episodes_in root-cause instrumentation, PMW-readiness stub, live-deployment smoke test, docs consolidation |

## The locked sentence

> Dream Cycle's pipeline (preprocess→cluster→extract→consolidate→prune) and its Aug-10 bug
> fixes are real and confirmed shipped in source, but one root cause (`episodes_in: 0`)
> remains unsolved and the confidential-extraction path is 100% unreachable in production
> because Flare hasn't shipped FCC to Songbird yet. RLUSD/XRPL/T54 settlement is code-complete
> — including the `{txHash}` self-submitted-payment path from the Aug-10-PM PRD — but is
> operationally gated behind two env vars (`MCP_FACILITATOR_PRIVATE_KEY`, `PAY_TO_ADDRESS`)
> that were unset on every deployment tested to date. Every "is X live" question in this
> domain currently has the same two-part answer: **the code is real; the production
> switch is off.**

## nim-skill discipline applied

- **Memory check**: found 7 highly relevant prior sessions before starting; built on them
  instead of re-deriving.
- **Enforcer**: every claim below traces to (a) a source-code read in this session, (b) a
  cited prior-session finding, or (c) is explicitly marked unverified.
- **Compact mode**: 6 source files totaling ~2,200 lines were read in full; only the load-bearing
  ~15% is quoted in the docs below.
- **Workrule**: WR-06 tracked-memory entry logged to `.nim/agent-support-log.md`.
