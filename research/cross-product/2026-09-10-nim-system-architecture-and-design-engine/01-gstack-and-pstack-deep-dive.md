# 01 — Deep Dive Analysis: Gstack and Pstack Architectural Mechanics

> **Session:** 2026-09-10 · **Topic:** In-Depth Analysis of Gstack and Pstack Systems for Architecture Review and System Design  
> **Evaluated Implementations:** Gstack (`/Users/phamdat/.agents/skills/gstack/`) and Pstack (`https://github.com/cursor/plugins/tree/main/pstack`)

---

## 1. Introduction & Context

As AI coding assistants transition from line-level completion to autonomous system engineering, their highest-leverage interventions occur before a single line of code is written: in **system architecture review** and **system design**. 

Two prominent open paradigms have emerged to tackle this challenge:
1. **Gstack**: Developed by Garry Tan and contributors, embodying YC-style founder/engineering management principles, structured decision trees, and comprehensive review lenses.
2. **Pstack**: Cursor's elite plugin collection, designed around John Ousterhout's software design philosophy, multi-model consensus arenas, and rigorous "anti-slop" engineering doctrines.

This document performs an exhaustive architectural dissection of both systems, detailing their runtime mechanics, cognitive workflows, decision models, and fatal failure modes.

---

## 2. Gstack Architectural Breakdown

### 2.1 Runtime Architecture & Topology

Gstack's runtime is built around a persistent local daemon written in TypeScript and compiled with Bun:
- **Daemon Binary (`bin/gstack-daemon`)**: Spawns an HTTP server on `127.0.0.1:42069` (or dynamic port fallback) backed by SQLite (`gstack.db` in WAL mode).
- **Headless Browser Integration**: Spawns and manages Chrome instances via Chrome DevTools Protocol (CDP) for visual regression testing and web scraping (`browse/`, `qa/`).
- **Telemetry & State Tracking**: Maintains an append-only JSONL log of sessions, skills invoked, decisions reached, and model performance.

```
+-------------------------------------------------------------------+
| Gstack Runtime Topology                                           |
|                                                                   |
|  [ LLM Host: Claude Code / Cursor / Terminal ]                    |
|         |                                                         |
|         v (Bash Tool Execution)                                   |
|  +-------------------------------------------------------------+  |
|  | CLI Scripts: gstack-skill-start / gstack-skill-end          |  |
|  +-------------------------------------------------------------+  |
|         | HTTP / IPC                                              |
|         v                                                         |
|  +-------------------------------------------------------------+  |
|  | Bun Daemon (localhost:42069)                                |  |
|  |   - SQLite State Engine (gstack.db)                         |  |
|  |   - Chrome CDP Controller (Headless Browser)                |  |
|  |   - Telemetry & Analytics Dispatcher                        |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

### 2.2 Review Hierarchy & Specialized Lenses

Gstack decomposes the architectural evaluation into three specialized executive personas:

1. **`plan-eng-review` (Engineering Manager Lens)**:
   - Evaluates system boundaries, dependency graphs, data flow patterns, scaling bottlenecks, single points of failure (SPOFs), and production failure scenarios.
   - Enforces the **Reuse Ladder**: (1) Existing codebase util $\to$ (2) Standard library $\to$ (3) Platform native feature $\to$ (4) Existing package $\to$ (5) Build new code.
   - Mandates ASCII diagrams for state machines, data flow pipelines, and decision trees directly in plans and code comments.
2. **`plan-ceo-review` (Founder/CEO Lens)**:
   - Focuses on user problem validity, market moats, viral loops, 10x value propositions, and radical scope cuts.
   - Challenges unnecessary engineering complexity with: *"Does the customer actually care about this?"*
3. **`plan-devex-review` (Developer Experience Lens)**:
   - Evaluates API ergonomics, cognitive load, time to "hello world", documentation clarity, and setup friction.

### 2.3 Decision Brief Protocol (`D<N>`) & Completeness Scoring

The hallmark of Gstack is the formal **Decision Brief (`D<N>`)**, rendered either via interactive tool calls (`AskUserQuestion`) or structured prose fallbacks:

```markdown
D1 — Token Bucket Rate Limiting Storage Mechanism
Project/branch/task: feature/agent-billing (branch: feat/billing)
ELI10: We need to count how many API calls each user makes so nobody abuses the system. If we save counts in memory, restarting the server forgets everything. If we save in Redis, it survives restarts but costs extra infrastructure.
Stakes if we pick wrong: Users could bypass rate limits during deploys, draining $10k+ in model API costs.
Recommendation: Option A because Redis is already deployed in our stack.
Completeness: A=10/10, B=6/10
Pros / cons:
A) Distributed Redis sliding-window counter (recommended)
  ✅ Persists counts across multi-instance server restarts and autoscaling
  ❌ Introduces a 2ms network hop per incoming HTTP request
B) In-memory Token Bucket with periodic DB sync
  ✅ Zero latency overhead for local in-process evaluations
  ❌ Inconsistent counts across horizontally scaled node containers
Net: Trading 2ms request latency for absolute multi-instance billing correctness.
```

#### The Completeness Principle & Shortcut Debt Anchors
- **Completeness Ratings**: Options are explicitly scored ($10 = \text{complete edge-case handling}$, $7 = \text{happy path only}$, $3 = \text{fragile shortcut}$).
- **Debt Anchoring**: If a user approves an option with Completeness $\le 7$, Gstack mandates writing an inline debt anchor into code:
  `// gstack-shortcut(dec-D1): in-memory cache ceiling, upgrade when active users > 5,000`
- These debt markers are harvested during `/retro` into an immutable technical debt ledger.

### 2.4 The Garry Tan 15-Frame Review & Tiger Risk Pre-Mortem

Gstack applies a 15-frame architectural evaluation rubric combined with an existential risk pre-mortem:
- **15 Frames**: Problem Statement, Core Persona/JTBD, System Boundaries, Data Flow Invariants, Edge Cases, Commercial Viability, Security & Keys, Scalability SLAs, Telemetry Footprint, Failover & Recovery, DX & Cockpit, Hot Reloading/Governance, Tiger Risk, Verification Gates, Production Synthesis.
- **The Pre-Mortem Triad**:
  - **5 Tigers**: Existential risks that could destroy the system or bankrupt the team (e.g., unlimited API billing leakage, private key exfiltration, ledger state fork).
  - **5 Paper Tigers**: Faux-threats that engineers obsess over but have trivial blast radius (e.g., microsecond latency optimization before reaching product-market fit).
  - **5 Elephants**: Unspoken institutional debts that everyone ignores (e.g., single-developer bus factor, unversioned legacy migration scripts).

---

## 3. Pstack Architectural Breakdown

### 3.1 Engineering Philosophy & "Anti-Slop"

Pstack was created within Cursor's plugin ecosystem as an aggressive countermeasure against "AI slop" (shallow code generation, excessive boilerplate, premature abstractions, and fragile patches). Its core philosophy draws heavily from John Ousterhout's seminal treatise *A Philosophy of Software Design*:
- **Complexity is Incremental**: Software complexity accumulates through hundreds of small, sloppy decisions.
- **Deep Modules over Shallow Modules**: An abstraction is good only if its interface is small and simple relative to the volume of internal complexity it hides.
- **Design Twice**: Never accept the first architectural sketch that comes to mind. Force the generation of at least two fundamentally different designs before committing.

### 3.2 The `/architect` Workflow

Pstack implements system design through a disciplined 6-stage lifecycle:

```
[ Phase 1: Ground ]   --> Run /how and /why; construct mental model of system boundaries
        |
[ Phase 2: Sketch ]   --> Invoke /arena across 4 frontier models (Claude, GPT, Grok, Opus)
        |
[ Phase 3: Compare ]  --> Mandate "Design Twice" (minimal in-process vs decoupled event-driven)
        |
[ Phase 4: Filter ]   --> Screen against Ousterhout's 6 Design Red Flags
        |
[ Phase 5: Agree ]    --> Align user on interface boundaries and module depth
        |
[ Phase 6: Scrap ]    --> Discard v1 if v2 proves simpler; implement the winner
```

### 3.3 Screening Against the 6 Ousterhout Red Flags

Before approving any architectural design or code diff, Pstack screens against 6 explicit design antipatterns:

1. **Shallow Module**: The interface is almost as complex as the implementation it wraps (e.g., a 20-line class with a 15-parameter constructor that simply passes data through).
2. **Pass-Through Methods**: Methods that do nothing except forward their arguments to another method with the exact same signature, adding indirection without value.
3. **Information Leakage**: The caller is forced to know internal details (e.g., requiring callers to know which order to invoke private initialization routines).
4. **Temporal Coupling**: Methods must be invoked in a strict chronological sequence, but this constraint is invisible in the type system.
5. **Over-Abstraction**: Building generic plugin frameworks, dynamic registries, and abstract factories for features that have only one concrete consumer.
6. **Premature Optimization**: Introducing caching layers, custom memory pools, or lock-free concurrency primitives before measuring real bottlenecks.

### 3.4 The `/interrogate` Adversarial Arena

For critical code and architecture reviews, Pstack uses `/interrogate`:
- **Model Diversity**: Dispatches the exact same rubric and architectural specification to 4 distinct frontier models simultaneously (e.g., Claude 3.7 Sonnet / Fable, GPT-5.6 Sol, Grok-4.6, Claude Opus).
- **Consensus vs. Dissent Synthesis**: Compares the 4 outputs:
  - Where all 4 models identify a bug $\to$ High-confidence finding (P0/P1).
  - Where models violently disagree $\to$ High-value architectural tension (reveals an ambiguous boundary or unstated requirement).
- **No Blind Merging**: The interrogation output presents the tension directly to the developer rather than silently picking an average.

### 3.5 The `/blast-radius` Primitive

Pstack analyzes architectural changes by calculating the blast radius across four dimensions:
- **Transitive Dependency Fan-Out**: Which packages and services depend on the modified interface?
- **Schema Mutation Hazards**: Does a database migration break running instances during rolling deploys?
- **Public API Contract Violations**: Are exported JSON keys, HTTP status codes, or gRPC payloads altered?
- **Environment & Configuration Shifts**: Are new environment variables introduced without defaults?

---

## 4. Critical Failure Modes & Bottlenecks

Despite their impressive features, both Gstack and Pstack suffer from critical structural weaknesses that prevent them from functioning as reliable, enterprise-grade autonomous agents.

### 4.1 Gstack's Fatal Flaws

1. **Daemon Bloat & Environmental Fragility**:
   - Compiling a Bun binary and running background Chrome instances causes immediate failures in containerized environments (Docker, Kubernetes), headless CI runners, or resource-constrained VPS machines.
   - SQLite file-lock conflicts (`SQLITE_BUSY`) occur when multiple agent processes invoke Gstack commands concurrently.
2. **Token Tax & Context Pollution**:
   - Gstack skills inject massive instruction blocks and boilerplate preambles (often 8,000–15,000 tokens per prompt) without utilizing provider-native prompt caching headers.
   - A typical multi-step Gstack session easily burns 50,000+ tokens in repetitive context overhead alone.
3. **Subjective Prompt-Only Enforcement**:
   - Gstack relies on the model choosing to follow markdown instructions. If a model skips a step or emits malformed YAML, Gstack has no deterministic runtime interceptor (`nim-enforcer`) to halt execution and demand a self-healing fix.
4. **Lack of Cryptographic Delivery Contracts**:
   - Gstack terminates with a markdown report (`## GSTACK REVIEW REPORT`). It does not emit machine-readable verification proofs, seam-chaos test results, or cryptographic hashes to verify that the delivered code matches the reviewed spec.

### 4.2 Pstack's Fatal Flaws

1. **Host & Vendor Lock-in**:
   - Pstack is deeply coupled to Cursor's closed-source IDE plugin runtime and internal multi-model RPC channels. It cannot be executed in standard CLI environments, Antigravity, Claude Code, or CI/CD pipelines.
2. **Exorbitant Latency & Cost Spill**:
   - Spawning 4 frontier model calls on every `/arena` sketch and `/interrogate` review creates an unsustainable financial and latency tax ($1.50–$3.50 per interrogation, 60–120s latency). This is completely impractical for rapid iteration.
3. **Absence of Mechanical AST Verification**:
   - While Pstack preaches "Interface Depth" and "Red Flag screening," it checks them **purely through LLM prompt opinions**. An LLM cannot reliably count line-to-interface ratios or trace transitive AST call graphs across a 50,000-line codebase. The result is frequent false positives and missed shallow modules.
4. **Ephemeral State & Zero Memory Recall**:
   - Pstack maintains no local memory or decision ledger across sessions. When an architectural review concludes, the rationale and rejected alternatives evaporate when the conversation context closes.

---

## 5. Comparative Structural Breakdown

| Capability / Attribute | Gstack (v1.0.0) | Pstack (Cursor) | Upgraded `nim-architect` Target |
| :--- | :--- | :--- | :--- |
| **Primary Philosophy** | YC / Garry Tan execution & founder leverage | John Ousterhout's *Philosophy of Software Design* | **Deterministic Architectural Integrity & Provable Delivery** |
| **Runtime Dependency** | Bun daemon, SQLite, Headless Chrome | Cursor IDE internal plugin system | **Zero-daemon Node/TS CLI (`nim-skill`)** |
| **Portability** | Limited to hosts with Bun/Chrome access | Cursor exclusive | **100% Host-Agnostic (Antigravity, Claude, CI, Bash)** |
| **Token Optimization** | Poor (heavy preamble injection) | Poor (4-model brute force arena) | **High (`nim-cache` stable prefix + tiered review)** |
| **Interface Depth Checking** | Qualitative questions | Qualitative LLM prompt instructions | **Quantitative AST Scorer ($D$ ratio calculation)** |
| **Red Flag Detection** | Manual inspection checklist | Prompt-based review | **Automated Static AST Linter + LLM reasoning** |
| **Decision Logging** | SQLite + `gstack-shortcut` comments | None (ephemeral) | **Durable JSONL (`.nim/decisions.jsonl`) + AST anchors** |
| **Enforcement Mechanism**| Advisory markdown checklist | Advisory prompt instructions | **Unbypassable Deterministic Gates (`nim-enforcer`)** |
| **Delivery Verification** | Static text report | Code patch only | **Executable System Map & Edge Proofs (`nim-deliver`)** |
| **Risk Matrix** | 15-Frame Review + 5 Tigers pre-mortem | Blast-radius analysis | **Unified 15-Frame Review + Tiger Risk + Seam Matrix** |

---

## 6. Synthesis: The Blueprint for `nim-architect`

To transcend the limitations of both systems, `nim-skill` must synthesize their strengths while eliminating their shared weaknesses:
1. **Adopt Gstack's Decision Rigor**: Codify the `D<N>` decision brief format, completeness scoring ($X/10$), shortcut debt tracking (`nim-shortcut(dec-...)`), and the Garry Tan 15-frame review.
2. **Adopt Pstack's Design Philosophy**: Incorporate Ousterhout's "Design Twice" mandate, Interface Depth principles, and the 6 Red Flags.
3. **Supercharge with `nim-skill`'s Superpowers**:
   - Replace daemon bloat with a lightweight, host-agnostic CLI.
   - Replace subjective prompt checks with **deterministic AST depth metrics and static red-flag linters**.
   - Replace brute-force 4-model arenas with **tiered interrogation** (Static AST $\to$ cached LLM $\to$ `nim-grill` adversarial loop).
   - Bridge architecture directly to implementation via **`nim-deliver` contracts** (System Maps, Seam Chaos Threats, and Unbypassable Edge Proofs).
