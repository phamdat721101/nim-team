# 02 `nim-delivery` Architectural Specification

This document details the engineering specification for the **`nim-delivery`** primitive in `nim-skill v0.15.0`, operationalizing SOP-03 into executable code, types, CLI commands, and verification strategies.

---

## 1. Core Architecture & Phase Lifecycle

`nim-delivery` enforces a 3-phase deterministic state machine before any feature code is allowed to ship:

```
                  ┌──────────────────────────────────────────────┐
                  │                 FEATURE TASK                 │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │          PHASE 1: SYSTEM MAPPING             │
                  │   • Pause code editing                       │
                  │   • Generate State Machine (<feature>-map.md)│
                  │   • Enforce Input / Processing / Output      │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │          PHASE 2: REVERSE PROMPTING          │
                  │   • Senior QA Threat Modeling                │
                  │   • Generate 5 Fatal Edge Cases              │
                  │   • Map Defensive Code Layers                │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │           PHASE 3: IMPLEMENTATION            │
                  │   • Write code with declared defenses        │
                  │   • Inject failure seam observability logs   │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │          PHASE 4: THE DONE DEFINITION        │
                  │   • Chaos Monkey self-QA failure testing     │
                  │   • Seam log verification                    │
                  │   • Standard 3-Line Handover generation      │
                  └──────────────────────────────────────────────┘
```

---

## 2. Type Definitions (`src/delivery/types.ts`)

```typescript
export interface SystemMap {
  featureId: string;
  title: string;
  input: {
    entrypointUI: string;
    schema: Record<string, string>;
  };
  processing: {
    apiRoutes: string[];
    dbTables: string[];
    externalServices: string[];
  };
  output: {
    uiMutations: string[];
    returnShape: Record<string, string>;
  };
  stateTransitions: Array<{
    from: string;
    to: string;
    trigger: string;
    failureState?: string;
  }>;
}

export interface ThreatVector {
  id: string; // e.g. "EDGE-01"
  category: 'network_drop' | 'timeout' | 'state_desync' | 'boundary_input' | 'rollback_failure';
  description: string;
  targetSeam: string; // e.g. "POST /api/mcp/device/poll"
  defenseStrategy: 'try_catch_classified' | 'idempotency_key' | 'exponential_backoff' | 'atomic_rollback';
  testAssertion: string;
}

export interface DoneContract {
  chaosMonkeyPassed: boolean;
  seamLogsInjected: string[]; // List of structured log signatures
  handoverNote: {
    featureName: string;
    flowSummary: string;
    coveredEdgeCases: string[];
  };
}
```

---

## 3. CLI Command Suite

```bash
# 1. Generate & validate single-page system map
nim-skill delivery map --feature "hypermove-device-auth" --template standard

# 2. Generate 5-vector reverse QA threat matrix
nim-skill delivery chaos --map docs/features/hypermove-device-auth-map.md

# 3. Verify complete delivery contract before final commit / PR
nim-skill delivery verify --feature "hypermove-device-auth"
```

---

## 4. Standard 3-Line Handover Format

Every feature session concludes by appending a standardized 3-line block to `docs/state/active_session.md` or PR description:

```markdown
### 🚀 Feature Handover: [Feature Name]
1. **Scope & Flow**: Completed [Feature Name]. Flow: [Input UI] → [APIs/DB] → [Output State].
2. **Defensive Edge Cases Covered**: Tested & verified 5 failure vectors ([Network drop], [Timeout], [Desync], [Boundary input], [Rollback]).
3. **Observability & Verification**: Structured seam logs active; Chaos Monkey tests 100% green.
```
