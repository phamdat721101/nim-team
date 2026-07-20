# HyperMove — Confidential MCP + Tool Calling on Flare, Settled on XRPL

**Date:** 2026-07-19
**Trigger:** User asked to (1) analyze HyperMove source code + update product context, (2) use nim-skill to enforce Notion-MCP-sourced requirements gathering from the "Flare MCP Proposal" doc (main page + "User Flow" sub-page), (3) apply Gstack (Garry Tan framework) to review/finalize a massive-upgrade PRD package implementing confidential MCP + tool calling on Flare with XRPL settlement.
**Gstack score:** 43/45 (13 of 15 frames at 3/3) — workspace top-tier, see [`04-gstack-review.md`](./04-gstack-review.md).

## Doc map

| # | File | What it covers |
|---|------|-----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary — the gap, the fix, the ship plan |
| 01 | [`01-notion-source-and-gap.md`](./01-notion-source-and-gap.md) | Full extraction of the Notion "Flare MCP Proposal" PRD + User Flow, and exactly what it's missing (XRPL, monetization, production integration) |
| 02 | [`02-autoresearch-findings.md`](./02-autoresearch-findings.md) | Verified 2026 facts: XRPL x402/RLUSD scale, Flare FCC/PMW governance timeline, "Confidential MCP" as an industry term (OPAQUE 3.0, arXiv attested-tool-admission) |
| 03 | [`03-architecture-and-design.md`](./03-architecture-and-design.md) | The target architecture — confidential tool tier, attestation gate, FCC-aware Flare tools, XRPL settlement wiring — diagrammed against the existing production gateway |
| 04 | [`04-gstack-review.md`](./04-gstack-review.md) | 15-frame Gstack scoring of the proposed direction, with the 2 weak frames named |
| 05 | [`05-prd-master.md`](./05-prd-master.md) | Master PRD — problem, scope, feature flags, rollback contract, 3 sub-PRDs |
| 06 | [`06-prd-sub-attestation.md`](./06-prd-sub-attestation.md) | Sub-PRD A — real TEE attestation as an MCP tool + enforcement gate |
| 07 | [`07-prd-sub-flare-confidential.md`](./07-prd-sub-flare-confidential.md) | Sub-PRD B — FCC/PMW-aware confidential execution tools on Flare |
| 08 | [`08-prd-sub-xrpl-settlement.md`](./08-prd-sub-xrpl-settlement.md) | Sub-PRD C — XRPL as the settlement rail for the confidential tier |
| 09 | [`09-implementation-tasks.md`](./09-implementation-tasks.md) | Bite-sized task list, file-by-file, in ship order |
| 10 | [`10-pre-mortem.md`](./10-pre-mortem.md) | Tigers / Paper Tigers / Elephants — what could actually go wrong |

## Locked sentence

*"HyperMove's Flare hackathon PRD asked for a Docker-simulated TEE that hides an agent's strategy while it trades on Coston2 — a good 48-hour demo with zero mention of XRPL, zero monetization, and zero connection to the production MCP gateway that already ships 23+ tools, a real x402/RLUSD paywall, and an honest amendment-gate pattern for not-yet-live Flare/XRPL primitives. The massive upgrade takes the same three ingredients (MCP + TEE + Flare verifiable data) the hackathon PRD names, replaces the toy Docker attestation with a real remote-attestation tool gated by nim-enforcer (mirroring the industry's own 2026 answer to this problem — OPAQUE 3.0's 'Confidential MCP' and the arXiv Attested Tool-Server Admission spec), wires Flare's real FCC/PMW rollout (governance vote July 6-13, XRPL-only PMW scope) into the existing honest `softEmpty` stubs behind a new feature flag, and settles every confidential tool call over XRPL — the same rail Flare itself is building PMW around, and the same rail HyperMove's `settleXrplRlusd` already knows how to talk to. Nothing new is invented; three already-shipped patterns (feature-flag cascade, amendment gate, `runHarnessed()` builder-brief) get reused for a fourth capability."*
