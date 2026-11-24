# HyperMove — TEE-Proxy (Flare FCC Extension) + Token Profile

**Date:** 2026-07-20
**Trigger:** User asked to (1) analyze HyperMove source + update product context, (2) use
Gstack (Garry Tan) + AutoResearch to investigate and finalize a from-scratch PRD for a
"TEE-proxy" that watches "instruct events" from Flare and dispatches to a "TEE extension" for
confidential task execution (financial actions with real on-chain settlement, and generic
agent tasks), bridged back to end-users through MCP, plus a `flare.token.profile` tool
implementing a supplied Token Profile schema.
**Clarified architecture (from this session's Q&A):** on-chain Flare contract events AND
MCP-submitted instructions both trigger the same flow; the TEE-extension's actual confidential
task logic is deferred ("do it later"); output for financial tasks is a real on-chain
settlement transaction; everything ships as a new, isolated service so the existing Next.js
gateway is untouched.

## Doc map

| # | File | What it covers |
|---|------|-----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary — what "TEE-proxy" actually means (verified against Flare's real docs), what's buildable today, what's explicitly deferred |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | What already exists in `hypermove-app` (the 2026-07-19 confidential-MCP ship) and what doesn't yet |
| 02 | [`02-autoresearch-findings.md`](./02-autoresearch-findings.md) | 5 scored findings: FCC's real "instruction event"/"TEE Proxy" terminology, the live scaffold repos, PMW's unpublished third-party interface, Phala DeRoT grounding, STP.13 vote status |
| 03 | [`03-architecture-and-design.md`](./03-architecture-and-design.md) | System diagram, design principles, new feature flags, rollback contract |
| 04 | [`04-prd-master.md`](./04-prd-master.md) | Master PRD — problem, scope, 3 sub-PRDs, success criteria |
| 05 | [`05-gstack-review.md`](./05-gstack-review.md) | Garry-Tan-shaped review of the finalized plan — concreteness check, rejected alternatives, named frames |
| 06 | [`06-prd-sub-tee-extension-service.md`](./06-prd-sub-tee-extension-service.md) | Sub-PRD A — the Go `services/tee-extension/` triad (InstructionSender.sol + ext-proxy + extension-tee) |
| 07 | [`07-prd-sub-mcp-instruct-bridge.md`](./07-prd-sub-mcp-instruct-bridge.md) | Sub-PRD B — `flare.instruct.dispatch`, the MCP bridge tool |
| 08 | [`08-prd-sub-token-profile.md`](./08-prd-sub-token-profile.md) | Sub-PRD C — `flare.token.save`/`flare.token.profile` |
| 09 | [`09-implementation-tasks.md`](./09-implementation-tasks.md) | File-by-file task list, ship order A → B → C |
| 10 | [`10-pre-mortem.md`](./10-pre-mortem.md) | Tigers / Paper Tigers / Elephants |

## Locked sentence

*"'TEE-proxy' turned out not to be a term this PRD needed to invent — it's Flare's own name
for the public-facing half of a Flare Compute Extension, and 'instruct event' is Flare's own
name for the on-chain trigger that reaches it. This PRD stands up HyperMove's first real,
Coston2-testable Flare Compute Extension — a Solidity `InstructionSender`, a Go `ext-proxy`
that watches the chain and queues instructions, and a Go `extension-tee` that would execute
them, cloned from Flare's own published scaffold rather than reverse-engineered — as a new,
fully isolated Go service the existing Next.js gateway never touches. Financial-action
settlement and generic-agent computation are both real, tested OPTypes at the routing layer;
their actual task logic is honestly stubbed, the same discipline this codebase already applies
to Flare Confidential Compute elsewhere, because Protocol Managed Wallets' third-party signing
interface isn't published yet — guessing it would risk exactly the wrong-on-chain-call failure
mode this codebase's own conventions exist to prevent. One new MCP tool bridges a user's
instruction to this service and polls for the result; a second, independent tool gives any
Flare-aware tool a durable, schema-shaped, honestly-sourced profile of what a token actually
is before acting on it."*
