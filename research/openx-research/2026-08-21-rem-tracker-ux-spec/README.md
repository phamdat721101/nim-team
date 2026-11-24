# REM tracker — implementation-ready UI/UX specification

**Date:** 2026-08-21 (Friday)  
**Topic:** [OpenX research](../README.md)  
**Owner:** BD team  
**Methodology:** Local source-contract read + existing REM research synthesis, checked with nim-skill workspace, lessons, memory, compact output, enforce mode, and working rule.

## Source

- HyperMove MCP contracts: `hypermove-app/src/lib/mcp/tools.ts` and `src/lib/mcp/dream/{wake,skillify-insights,pipeline,diagnostics}.ts`.
- Ground-truth product constraints: [Dream Cycle product retro](../../hypermove/2026-08-18-dream-cycle-product-retro/01-feature-assessment-and-process-retro.md) and the prior [REM data-model session](../2026-08-20-rem-tracker-site-data-model/README.md).

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---:|
| 00 | [tldr.md](00-tldr.md) | Product decision, v1 contract, and delivery boundary | 3 min |
| 01 | [rem-tracker-ui-ux-spec.md](01-rem-tracker-ui-ux-spec.md) | Full information architecture, states, interaction details, data mapping, and acceptance criteria | 15 min |
| 02 | [rem-tracker-visual-prototype.html](02-rem-tracker-visual-prototype.html) | Standalone interactive visual prototype with fixture-only REM data | — |
| 03 | [wake-brief-skillify-content-flow-analysis.md](03-wake-brief-skillify-content-flow-analysis.md) | Why the first prototype was text-heavy and the correct Wake, Morning Brief, and Skillify user flows | 10 min |

**Recommended reading order:** read `00` for the product decision, then use `01` as the build and design handoff.

## Headline takeaways

1. The primary experience is an **agent evidence cockpit**, not an activity feed: one registered agent, its last REM run, learned constraints, and validated SOPs.
2. The UI must make uncertainty first-class: “aggregate, not an episode timeline,” placeholder confidence, upstream extraction failure, staleness, and ownership denial all get explicit states.
3. A promoted skill becomes an **OpenX candidate**, never an automatic marketplace listing. The external onboarding action remains review-gated and disabled until a destination is configured.

## Cross-references

- [REM tracker data model](../2026-08-20-rem-tracker-site-data-model/01-data-model-and-api-mapping.md) — source entities and bridge boundary.
- [Dream Cycle retro](../../hypermove/2026-08-18-dream-cycle-product-retro/01-feature-assessment-and-process-retro.md) — evidence for reliability and score-quality warnings.

## Locked sentence

*The REM tracker should let an operator decide, with visible evidence and uncertainty, whether a registered HyperMove agent has learned a reusable SOP worth reviewing for OpenX—not pretend that aggregate telemetry is a trustworthy episode timeline or that promotion is publication.*
