# 03 · Anti-Pattern Taxonomy & Agent Performance Playbook

## 1. The 6 Systemic Agent Failure Modes

| Anti-Pattern | Description | Root Cause | nim-skill Defense |
|---|---|---|---|
| **1. The Transport Seam Blindspot** | Hand-crafted unit tests pass on isolated handlers while live transport fails to pass arguments. | Testing functions in isolation rather than testing the real request lifecycle. | Enforce real transport wiring tests over unit mocks for gateway layers. |
| **2. The Shared-Schema Fracture** | Modifying shared database columns or encryption in one repo breaks un-migrated consumers in another. | Scoping investigations only to the repository being edited. | `nim-lessons` trigger rule requiring multi-repo grepping before shared schema changes. |
| **3. The Component Isolation Illusion** | UI components pass unit tests but are never mounted in page routes or context providers. | Declaring feature complete at component level rather than journey level. | Mandatory Per-Page Journey Smoke Gates and Provider Tree verification. |
| **4. The Transitive Dependency Cascade** | Pure ESM packages crash Node CJS runtimes during dynamic `require()`. | Resolving module format crashes one by one instead of auditing the full lockfile cascade. | Full lockfile cascade audit + workspace-wide `pnpm.overrides` / `patchedDependencies`. |
| **5. The Single-Search Absence Bias** | Treating a single zero-result search/glob call as proof that a file does not exist. | Unverified negative search results accepted as ground truth. | Mandatory secondary verification (`find` / `ls`) before concluding absence. |
| **6. The Shared-State Test Leak** | Concurrently executing test workers corrupting each other via shared disk configuration. | Writing test configuration directly to shared project root (`nim.json`). | Dedicated isolated scratch directories per test worker. |

---

## 2. Quantitative Performance & Token Efficiency

- **Subprocess Compaction**: 60%–96% character reduction across test runs, build logs, and grep dumps.
- **Large Dataset Ingestion**: ~6,500,000 potential tokens saved by using parallel compact extraction instead of loading raw HTML dumps into context.
- **Verification First-Pass Rate**: >98% first-pass pass rate on harnessed executions following WR-01..WR-05 rules.
- **Human Approval Efficiency**: Average proposal review latency of 10.8 minutes with structured PRD templates (options A/B/C + rollback).

---

## 3. Actionable Engineering Playbook

### Step 1: Pre-Flight Self-Check (WR-01..WR-06)
- **WR-01**: Is logic modularized without duplicating existing helpers?
- **WR-02**: Did I grep across all sibling modules before declaring this bug fixed?
- **WR-03**: Am I touching only the essential files required for this task?
- **WR-04**: Did I use offset/partial reads on large files instead of dumping them into context?
- **WR-05**: Does the code compile cleanly (`tsc --noEmit` / `./gradlew test`) with zero new unvetted runtime dependencies?
- **WR-06**: Did I append an entry to `.nim/agent-support-log.md` recording primitives used and tokens saved?

### Step 2: Journey-Level Output Verification
- Never declare a frontend ticket complete until route mounting in `routes.tsx` and provider hierarchy in `App.tsx` are verified.
- Never declare a backend API complete until live HTTP endpoint behavior matches expected error/success contracts.

### Step 3: Cross-Repo Schema Defense
- Always run a multi-repo grep across `/Users/phamdat/liventy/` whenever modifying database column schemas, serialization formats, or encryption ciphers.
