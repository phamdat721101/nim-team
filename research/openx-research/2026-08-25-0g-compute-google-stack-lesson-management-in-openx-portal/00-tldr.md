# 00 — TL;DR: 0G Compute & Google Tech Stack Integration for Lesson Management in OpenX Portal

> **Session**: `research/openx-research/2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal`  
> **Topic**: [openx-research](../README.md)  
> **Status**: Verified & Actionable Architectural Blueprint  
> **Dependencies**: 0G Compute (`@0gfoundation/0g-compute-ts-sdk` v0.8.0+), 0G Storage (`@0gfoundation/0g-storage-ts-sdk`), Google ADK / Gemini 3.5/3.7 Flash, OpenX Gateway (`:7411`), OpenX Portal (`packages/agent-portal`), `n-payment` (`v0.30.1`), `nim-skill` (`v0.10.0`)

---

## The Core Problem

Autonomous agents learning via HyperMove Dream Cycle and `nim-lessons` produce critical operational lessons (e.g. error patterns, protocol constraints, tooling quirks). However, OpenX Portal currently has **no unified Lesson Review & Management Studio**:
1. **Unvalidated Auto-Promotion Risk**: Raw extracted lessons can enter agent memory without human review or independent verification, causing hallucinated rules or conflicting directives to degrade agent performance.
2. **Single-Model Evaluation Bias**: Relying solely on a single centralized model (e.g. Gemini alone) to evaluate its own mistakes introduces blind spots and vendor lock-in.
3. **Lack of Immutable Provenance**: Lessons are stored in transient local JSONL files (`.nim/lessons.jsonl`), lacking tamper-proof Merkle proofs or decentralized pinning across multi-agent fleets.
4. **Disjoint Human Review Workflow**: Operators have no web interface to triage, edit, approve, or compile lessons into active constraints and executable SOP skills (`SKILL.md`).

---

## The Dual-Engine Solution (Google Stack + 0G Compute & Storage)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   OPENX PORTAL UI                                      │
│  ┌─────────────────────────┐  ┌───────────────────────────┐  ┌───────────────────────┐ │
│  │   Lesson Triage Hub     │  │  Dual-Engine Evaluation   │  │ Immutable Merkle Proof│ │
│  │(Unreviewed, Auto, Edits)│  │ (Gemini 3.5 vs 0G DeepSeek│  │ (0G Storage Root Hash)│ │
│  └───────────┬─────────────┘  └─────────────▲─────────────┘  └───────────▲───────────┘ │
└──────────────┼──────────────────────────────┼────────────────────────────┼─────────────┘
               │ POST /v1/agent/:id/lessons/review                         │
               ▼                              │ SSE / JSON                 │
┌─────────────────────────────────────────────┴────────────────────────────┴─────────────┐
│                             OPENX GATEWAY SIDECAR (:7411)                              │
│                                                                                        │
│  ┌────────────────────────┐  ┌────────────────────────────┐  ┌───────────────────────┐ │
│  │  Google ADK / Gemini   │  │   0G Compute TS SDK (TEE)  │  │   0G Storage SDK      │ │
│  │  • Semantic synthesis  │  │   • Decentralized verify   │  │   • Merkle DAG tree   │ │
│  │  • Schema repair       │  │   • Independent scoring    │  │   • ZgFile pinning    │ │
│  │  • Workspace Docs sync │  │   • DeepSeek/Llama fallback│  │   • PoRA verification │ │
│  └───────────┬────────────┘  └──────────────┬─────────────┘  └───────────┬───────────┘ │
└──────────────┼──────────────────────────────┼────────────────────────────┼─────────────┘
               │                              │                            │
               ▼                              ▼                            ▼
┌──────────────────────────────┐┌──────────────────────────────┐┌─────────────────────────┐
│       GOOGLE CLOUD / AI      ││      0G COMPUTE NETWORK      ││    0G STORAGE NETWORK   │
│  Google AI Studio / Vertex   ││  Decentralized TEE Serving   ││ Decentralized Turbo DA  │
│  Gemini 3.5 / 3.7 Flash Pro  ││  0G Serving Broker / Router  ││ Merkle Hash Storage     │
└──────────────────────────────┘└──────────────────────────────┘└─────────────────────────┘
```

---

## 4 Core Capabilities Delivered

1. **Dual-Engine Lesson Evaluation & Triage**:
   - **Google Gemini (Fast Semantic Engine)**: Extracts root-cause semantics, formats clean human explanations, generates structured diffs, and syncs approved playbooks to Google Docs via `gws`.
   - **0G Compute (Decentralized Verifier)**: Dispatches independent, tamper-proof verification queries through `@0gfoundation/0g-compute-ts-sdk` (DeepSeek-V3 / Llama-3-70B on decentralized TEE nodes), eliminating single-model evaluation bias.
2. **Immutable Merkle Lesson Ledger via 0G Storage**:
   - Compiles approved lesson packages into local `ZgFile` Merkle trees.
   - Uploads to 0G Turbo Storage via `@0gfoundation/0g-storage-ts-sdk`, attaching the cryptographic Merkle root hash to the agent's on-chain profile.
3. **Gateway Lesson Management API (`/v1/agent/:id/lessons/*`)**:
   - `GET /v1/agent/:id/lessons`: Lists lessons across lifecycles (`unreviewed`, `approved`, `promoted`, `quarantined`).
   - `POST /v1/agent/:id/lessons/:lessonId/evaluate`: Triggers dual Gemini + 0G Compute evaluation.
   - `POST /v1/agent/:id/lessons/:lessonId/resolve`: Promotes verified lessons directly to HyperMove `active_constraints` or compiles them into `SKILL.md` SOPs.
4. **Interactive Studio Review Console (`packages/agent-portal`)**:
   - **Triage Matrix**: Filter by severity (`critical`, `warning`, `info`), trigger tool, and origin (`dream_cycle`, `live_run`, `manual`).
   - **Dual-Score Comparison**: Side-by-side Gemini confidence vs 0G TEE consensus score.
   - **One-Click Promotion**: Promotes approved lessons into live system prompt constraints with instant preview.
