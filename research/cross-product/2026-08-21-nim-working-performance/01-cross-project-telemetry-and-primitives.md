# 01 · Cross-Project Telemetry & The 5 nim-skill Primitives

## 1. The 5 Core Primitives Evaluated in Production

### 1.1 Enforce Mode (`nim-enforcer`)
*Concept: "Enforce, don't instruct" — verify outputs before ship through unbypassable runtime strategies.*

- **Component vs Journey Verification (`openx/fhe-ai-context`)**:
  - In OpenX Phase 1, unit tests verified that `CreditCostEstimate` and `TopUpModal` rendered properly in isolation.
  - However, 0/7 main page routes mounted the component, creating an 85% friction barrier for buyers and completely blocking seller withdrawals.
  - *Fix*: Enhanced `nim-enforcer` from basic schema verification to **Per-Page Journey Smoke Gates** and **Provider Tree Mounting Checks**.
- **Live Ground-Truth Verification (`bd-team` & `hypermove-app`)**:
  - Historical research logs showed that agents previously filed PRDs and marked them as "fixed".
  - Enforcer discipline required direct source code inspection with commit timestamps and live HTTP endpoint testing, revealing that while source code was merged, serverless environment variables were unset in production.
- **Zero-Fabrication Guarantees (`bd-team` Telegram extraction)**:
  - Subagents instructed under enforcer discipline explicitly refused to synthesize missing sections or invent phantom deal figures, reporting honest data gaps instead.

---

### 1.2 Memory, Lessons & Cache (`nim-memory`, `nim-lessons`, `nim-cache`)
*Concept: Cache verify verdicts and episodic priors to avoid repeat mistakes and reduce prompt input costs by 45–80%.*

- **Deterministic Pattern Matching**:
  - `nim-lessons` avoids expensive fuzzy LLM searches by using exact shape tuples:
    `(toolName, pathGlob, contentSignal)`
- **Key Lessons Captured**:
  - **Shared DB Cipher Collision (`liventy`)**: Modifying DB column encryption in one service broke un-migrated consumers in a sibling service. Pattern: mandatory workspace-wide schema grep.
  - **Transport Seam Disconnection (`hypermove-app`)**: Mocking HTTP headers inside gateway unit tests masked the fact that `server.ts` never forwarded incoming request headers. Pattern: verify the seam where transport constructs arguments.
  - **Transitive Module Require Cascade (`hypermove-app`)**: Permissive `^2.x` semver pulled pure ESM packages into a Node CJS runtime. Pattern: audit entire dependency cascades across all leaf nodes in `pnpm-lock.yaml`.

---

### 1.3 Compact Mode (`nim-logcompact`, `nim-context`)
*Concept: Compress subprocess output and context BEFORE it reaches the model context window.*

- **60% to 96% Token Cost Cut**: `errors-only` filtering extracts error markers plus 2 lines of surrounding context, while `escalateOnEmpty` guarantees real errors are never suppressed.
- **Massive Chat Ingestion Savings (`bd-team`)**: Processing 56 HTML export files (~25 MB) via parallel compact extraction saved **~6,500,000 potential tokens**, keeping the main orchestration turn under 100K tokens.
- **Multi-Call Aggregation Fix (`pqd/nim-skill`)**: Fixed an issue where calling `compact()` on stdout followed by empty stderr overwrote recorded metrics. Compaction metrics now accumulate additively.

---

### 1.4 Working Rules (`nim-workrule` WR-01..WR-06)
*Concept: Six self-checked rules governing agent editing behavior.*

- **WR-01 (SOLID)**: Prevented method duplication in `licus-admin-backend` (`ProductGroupCloningService`).
- **WR-02 (No Repeated Mistakes)**: Grepped for `market_product_config` in `liventy` before creating redundant DB join tables.
- **WR-03 (Essential Files Only)**: Restricted scope strictly to target tickets, avoiding drive-by edits in adjacent AI services.
- **WR-04 (Partial Reads)**: Used targeted offset reads on 22,000-line chat exports instead of full-file dumping.
- **WR-05 (Deployable Quality)**: Maintained clean compilation (`npx tsc --noEmit` exit code 0) and zero new unvetted runtime dependencies.
- **WR-06 (Tracked Memory)**: Appended every task's primitive triggers, catches, and token metrics to `.nim/agent-support-log.md`.

---

### 1.5 Workspace Guard (`nim-workspace`)
*Concept: Prevent cross-stack contamination and detect stale operating context.*

- **Cross-Stack Partitioning**: Configured with `["typescript", "web3"]`, actively filtering out enterprise Java, Spring, Hibernate, and Gradle signal terms from Web3 research workspaces.
- **Liveness Cadence Protection**: Detects stale state files in `_brain/product-state.md` (cadence: Mon, Wed, Fri, Sun), preventing agents from making decisions based on out-of-date operational assumptions.
