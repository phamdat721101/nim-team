# 04 — End-to-End Delivery & Verification Matrix

> **Session**: `research/openx-research/2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Gateway Sidecar (`:7411`), `portal/`, 0G SDKs, Google ADK

---

## 1. Phased Delivery Roadmap

```mermaid
gantt
    title 0G Compute & Google Stack Lesson Management Delivery Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Dual-Engine Services
    Integrate Google Gemini ADK evaluator             :active, 2026-08-26, 2d
    Wire @0gfoundation/0g-compute-ts-sdk (TEE)        :2026-08-27, 2d
    Wire @0gfoundation/0g-storage-ts-sdk (Merkle)     :2026-08-28, 2d
    section Phase 2: Gateway Routes
    Implement /v1/agent/:id/lessons API endpoints     :2026-08-29, 2d
    Implement /pin-to-0g & /export-gws routes         :2026-08-30, 1d
    section Phase 3: Portal UI Studio
    Build LessonManagementStudio & DualEngineReviewCard:2026-08-31, 2d
    Build StorageMerkleProvenanceBanner & Actions     :2026-09-01, 1d
    section Phase 4: Verification
    Execute E2E Smoke Suites (0G + Gemini + gws)      :2026-09-02, 2d
```

---

## 2. Step-by-Step Task Breakdown

### Phase 1: Dual-Engine Evaluators & Storage Services
| Task ID | Component | Target File | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **ENG-01** | Gemini ADK | `gateway/src/services/GoogleGeminiEvaluator.ts` | Dispatches structured root-cause & remediation analysis via Gemini 3.5/3.7 Flash. | 3h |
| **ENG-02** | 0G Compute | `gateway/src/services/ZeroGComputeService.ts` | Integrates `@0gfoundation/0g-compute-ts-sdk` for decentralized TEE consensus verification. | 3.5h |
| **ENG-03** | 0G Storage | `gateway/src/services/ZeroGStorageService.ts` | Integrates `@0gfoundation/0g-storage-ts-sdk` for local Merkle tree computation and Turbo DA upload. | 3h |
| **ENG-04** | GWS Exporter | `gateway/src/services/GoogleWorkspaceExporter.ts` | Wraps `@googleworkspace/cli` (`gws`) to append verified lessons to Google Docs team playbook. | 2h |

---

### Phase 2: Gateway Lesson Routes & Schemas
| Task ID | Component | Target File | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **API-01** | Lesson Routes | `gateway/src/routes/lessonRoutes.ts` | Mounts `GET /lessons`, `POST /lessons/:id/evaluate`, and `POST /lessons/:id/resolve`. | 2.5h |
| **API-02** | Pin & Export | `gateway/src/routes/lessonRoutes.ts` | Mounts `POST /lessons/pin-to-0g` and `POST /lessons/export-gws`. | 2h |

---

### Phase 3: Portal UI Components
| Task ID | Component | Target File | Description | Estimate |
| :--- | :--- | :--- | :--- | :--- |
| **UI-01** | Review Hub | `portal/src/components/lessons/LessonManagementStudio.tsx` | Main studio container with unreviewed queue, active constraints, and provenance banner. | 3h |
| **UI-02** | Dual Engine | `portal/src/components/lessons/DualEngineReviewCard.tsx` | Side-by-side comparative display of Gemini vs 0G DeepSeek scores. | 2.5h |
| **UI-03** | Merkle Banner | `portal/src/components/lessons/StorageMerkleProvenanceBanner.tsx`| Displays 0G Merkle root hash, explorer link, and Google Docs export action. | 2h |

---

## 3. Pre-Mortem: Failure Modes & Structural Mitigations

| Failure Mode | Risk Level | Root Cause | Structural Mitigation |
| :--- | :---: | :--- | :--- |
| **1. 0G Compute Provider Timeout** | Medium | High latency on decentralized inference provider or insufficient credit balance. | Gateway automatically falls back to Gemini single-engine mode, tagging the result as `UNVERIFIED_SINGLE_ENGINE` without blocking the review flow. |
| **2. Contradictory Lessons Promoted** | High | Agent extracts conflicting rules across separate runs. | Dual-engine evaluation runs contradiction detection against existing `active_constraints` and flags conflicting candidates for mandatory human arbitration. |
| **3. 0G Turbo Storage Indexer Downtime** | Low | RPC endpoint unreachable during batch upload. | Gateway retains local Merkle tree hash in `.nim/` state and queues the upload for asynchronous retry upon reconnection. |
| **4. Google Workspace OAuth Scope Expiry** | Low | Local `gws` token expired or credentials revoked. | Gracefully falls back to direct Markdown file download and prompts the operator to run `gws auth login`. |

---

## 4. Verification Suite & Acceptance Gates

### Automated Smoke Tests (`gateway/tests/`)
1. `smoke-gemini-evaluator.ts`: Verifies Gemini structured evaluation JSON conforming to Zod schema.
2. `smoke-0g-compute-tee.ts`: Verifies decentralized inference and TEE hardware attestation via 0G Compute SDK.
3. `smoke-0g-storage-merkle.ts`: Verifies `ZgFile` Merkle tree generation, root hash computation, and Turbo DA upload.
4. `smoke-gws-export.ts`: Verifies Google Docs creation and formatting via `@googleworkspace/cli`.

### Acceptance Criteria
- [ ] Operators can inspect and filter all agent lessons by lifecycle state and severity.
- [ ] Dual-engine scores (Gemini + 0G TEE) render with clear consensus indicators.
- [ ] One-click action promotes approved lessons directly to HyperMove `active_constraints`.
- [ ] Pinned lesson packages generate verifiable 0G Merkle root hashes.
- [ ] 100% of test suites pass with zero unhandled exceptions.
