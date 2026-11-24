# 00 TL;DR — SOP-03 E2E Delivery Protocol Synthesis

**Goal**: Transform AI agent behavior during feature development from an unthinking "instant coding generator" into a disciplined "Senior Staff Software Engineer" that maps systems, uncovers fatal edge cases beforehand, and verifies complete lifecycle completion.

---

## The 3-Tier Protocol Breakdown

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                             SOP-03 End-to-End Delivery Pipeline                          │
├──────────────────────────┬────────────────────────────┬──────────────────────────────────┤
│ Tier 1: System Mapping   │ Tier 2: Reverse Prompting  │ Tier 3: The 'Done' Definition    │
│  • 15-Minute Code Pause  │  • Pre-Code Threat Model   │  • Chaos Monkey Self-QA          │
│  • Input-Process-Output  │  • 5 Fatal Failure Vectors │  • Failure Seam Observability    │
│  • State Machine Diagram │  • Defensive Code Layers   │  • 3-Line Handover Note          │
│  [Code Generation Locked]│  [Threat Model Approved]   │  [Production Gating Verified]    │
└──────────────────────────┴────────────────────────────┴──────────────────────────────────┘
```

---

## 1. What SOP-03 Solves

| Problem in Current Agent Workflows | SOP-03 Remedy |
|---|---|
| **Premature Coding**: Agent writes code immediately upon reading prompt, missing underlying database seams and auth gates. | **Tier 1 (System Map)**: Strict code pause until State Machine (Inputs, API hops, DB tables, UI state changes) is drafted on a single page. |
| **Fragile Happy-Path Code**: Agent writes code that only works when all servers are green and inputs are clean. | **Tier 2 (Reverse QA)**: Forces the agent to identify 5 fatal failure vectors (network drop, timeout, desync, boundary payloads, partial rollbacks) and engineer defensive layers *first*. |
| **"Code Shipped = Task Done" Fallacy**: Agent stops when code compiles, leaving broken edge cases, zero logs, and silent failures. | **Tier 3 (Done Definition)**: Requires Chaos testing against failure paths, intentional observability at failure seams, and a standardized 3-line handover note. |

---

## 2. Integration into `nim-skill`

We package this protocol as **`nim-delivery`** in `nim-skill v0.15.0`:

1. **CLI Commands**:
   - `nim-skill delivery map`: Scaffolds / validates a single-page State Machine document (`docs/features/<feature>-map.md`).
   - `nim-skill delivery chaos`: Runs adversarial edge-case generator producing a 5-vector threat matrix.
   - `nim-skill delivery verify`: Validates self-QA proof, seam logs, and generates the standardized 3-line handover block.
2. **Harness & Enforcer Integration**:
   - Extends `nim-enforcer` with `strategy: 'delivery-contract'`, verifying that new feature PRs include mapped state transitions and failure-path tests before shipping.
3. **Workspace Discipline**:
   - Updates `nim-workrule` checklist (WR-01..WR-06) with explicit E2E delivery rules.
