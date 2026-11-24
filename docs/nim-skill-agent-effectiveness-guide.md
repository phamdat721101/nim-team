# 🚀 Supercharge AI Agents with `nim-skill`: The 4-Pillar Playbook (Harness · Memory · Deliver · Rule)

> **Stop letting autonomous agents hallucinate successes, break production, or burn thousands of dollars in token waste.** 
> `nim-skill` is an open-source, local-first reliability runtime and developer discipline that turns fragile LLM prompt runners into deterministic, production-grade software engineers.

---

## ⚡ TL;DR — Why Most AI Agents Fail & How `nim-skill` Solves It

* ❌ **The Fragile Agent Problem**:
  * 🔴 **Amnesia & Repeated Mistakes**: Agents repeat the same bug across multiple files or sessions because they lack persistent, queryable failure logs.
  * 🔴 **Silent Hallucinations**: Agents claim "tests pass" or "feature implemented" without running strict verification or checking edge cases.
  * 🔴 **Runaway Token Bills**: Agents dump 1,000-line files, uncompressed compiler logs, and full memory histories into context, burning 30K–65K unnecessary tokens per turn.
  * 🔴 **Unsafe Code & Scope Creep**: Agents make drive-by edits, touch irrelevant files, or write off-stack code that breaks production builds.

* ✨ **The `nim-skill` 4-Pillar Solution**:
  * 🛡️ **Pillar 1: Harness** — Guard inputs, classify & recover errors, enforce unbypassable pre-ship verification, and compact terminal logs.
  * 🧠 **Pillar 2: Memory** — Deterministic BM25 search, verify-caching, failure-shape pattern capture, and cache-optimized prompt prefixing.
  * 📦 **Pillar 3: Deliver** — Pre-delivery environment contracts, seam-anchored System Maps, and 5 mandatory chaos edge proofs.
  * 📋 **Pillar 4: Rule** — Enforced 7-point working checklist (WR-01..WR-07) and hook-native workspace guards on agent editing behavior.

---

## 💰 Specific Token & Cost Savings: Claude · Codex · Kiro

Real-world telemetry across 5 production workspaces (125+ logged runs, 280+ traces) shows `nim-skill` achieves **806,365+ context tokens saved (88.4% average compaction)**.

### 🤖 1. Working with Claude & Claude Code
* 📉 **45–80% Input Cost Reduction (`nim-cache`)**:
  * 🧱 **Stable Prefix Structuring**: Places static rules, tools, and schemas at the prompt head.
  * 💸 **Anthropic Cache Economics**: Converts full-price prompt reads ($3.00/MTok) into cache reads ($0.30/MTok, 90% discount).
  * ⚠️ **Break-Even Alert**: Automatically warns if cache hit-rate drops below 25%, avoiding wasted cache-write premiums.
* 🗜️ **60–96% Log Reduction (`nim-logcompact errors-only`)**:
  * ✂️ Compresses `pnpm test`, `cargo build`, and TypeScript compilation logs.
  * 🛡️ Keeps failure lines and stack traces while eliminating 500+ lines of noisy passing tests.
* 🚦 **Zero-Token PreToolUse Guarding**:
  * 🛑 Hook-native `nim-skill workspace hook --format claude-code` blocks off-stack file writes before execution, preventing multi-turn prompt debugging loops.

### 🧠 2. Working with Codex & OpenAI Models
* ⚡ **0 Model Tokens for BM25 Recall (`nim-search`)**:
  * 🔍 Deterministic keyword ranking across local `.nim/` files costs **0 API tokens**, compared to 15,000–40,000 tokens for LLM embedding + vector searches.
* 🧱 **Prompt Cache Alignment**:
  * 🎯 Organizes context prefixes into ≥1,024 token stable blocks, triggering OpenAI's automatic prompt cache for 50–90% cost savings.
* 🧹 **Bounded Memory Footprint (WR-04)**:
  * 📉 Cuts memory loading from **46K tokens/session down to 13K tokens/session** via weekly log rotation and line-range offset reads.

### ⚡ 3. Working with Kiro CLI & Multi-Agent Runners
* 📦 **98% Token Reduction on Massive Ingestion Tasks**:
  * 🔄 Uses parallel subagent extraction with errors-only filtering on large data sources (e.g. 56 files, 25M characters, ~6.5M raw tokens).
  * 🎯 Compresses the main orchestrator session footprint to **under 100K tokens**.
* 🎯 **Partial Reads Over Full Files**:
  * 📖 Reads 50–90 targeted line ranges instead of full 800+ line modules (`pipeline.ts`, `extract.ts`), saving **30,000–65,000 tokens per multi-turn session**.
* 🛡️ **Native Subprocess Hooking**:
  * 🔌 Integrates with `.kiro/agents/*.json` using `nim-skill workspace hook --format kiro-cli` for deterministic exit-code gating.

---

## 🛡️ Pillar 1: The Harness — Defense, Recovery & Enforced Truth

The Harness (`runHarnessed()`) wraps agent tool execution inside an unbypassable lifecycle pipeline: `Guard ➔ ErrorHandler ➔ Enforcer ➔ LogCompact ➔ Monitor`.

* 🔒 **Input Guard (`nim-guard`)**:
  * 🛡️ **Schema Validation**: Validates inputs with strict Zod schemas before any execution logic runs.
  * 🛑 **Prompt-Injection Defense**: Detects and rejects agentjacking ("ignore prior instructions" payloads).
  * 💰 **Cost & Rate Caps**: Enforces per-task token limits and execution duration ceilings to prevent runaway infinite loops.

* 🔄 **Error Recovery Discipline (`nim-error-handler`)**:
  * 🔍 **Fault Classification**: Automatically classifies errors into `transient`, `permanent`, `critical`, or `ambiguous`.
  * 🔁 **Resilience Strategies**: Executes exponential backoff, circuit breakers, graceful degradation, or clean escalation without silent swallowing.

* ⚖️ **Strict Output Enforcer (`nim-enforcer`)**:
  * 🚦 **Unbypassable Verify Gate**: Runs `nim-skill enforce "<cmd>"` before declaring any task done. If lint, build, or tests fail, the commit is blocked.
  * 🩹 **Bounded Self-Healing**: Automatically feeds test/lint feedback back to the agent for bounded, self-correcting iterations.

* 🗜️ **Log Compaction (`nim-logcompact`)**:
  * ✂️ **Terminal Bloat Reduction**: Compresses raw stdout/stderr using an `errors-only` strategy.
  * 📉 **60–96% Token Savings**: Keeps error markers and stack traces while dropping hundreds of lines of redundant build logs.

* 📊 **Observability & Tracing (`nim-monitor`)**:
  * 📝 **Local Traces**: Emits execution traces, heal attempts, latency, and token ROI to `.nim/traces.jsonl` with zero network overhead.

---

## 🧠 Pillar 2: Memory & Context — Episodic Recall with Zero Token Tax

Traditional agent memory either drowns context in giant files or relies on slow, expensive vector databases. `nim-skill` uses a deterministic, local-first approach.

* 🔍 **Deterministic BM25 Search (`nim-search`)**:
  * ⚡ **Zero Model Tokens**: Uses fast, local BM25 ranking across `.nim/agent-support-log.md` and `.nim/lessons.jsonl`.
  * 🎯 **Instant Recall**: Retrieves prior decisions, API caveats, and architecture constraints in milliseconds.

* 🏷️ **Lessons Capture & Matching (`nim-lessons`)**:
  * 📐 **Failure-Shape Pattern Matching**: Stores structured entries matching `toolName`, `pathGlob`, and `contentSignal`.
  * 🚫 **Proactive Warning**: Checks proposed tool calls against historical near-misses before an error can repeat.

* ⚡ **Provider-Agnostic Context Caching (`nim-cache`)**:
  * 🧱 **Stable Prefix Assembly**: Places static documentation and rules at the front of prompts to trigger provider cache hits.
  * 💸 **45–80% Cost Reduction**: Maximizes cache hit rates on Claude, OpenAI, and Gemini workflows.

* 🧹 **Memory File Hygiene & Anti-Bloat**:
  * 📅 **Weekly Log Rotation**: Prevents memory files from growing past 50KB.
  * 🎯 **Targeted Offset Reads**: Reads specific sections rather than dumping 800KB files into active context.

---

## 📦 Pillar 3: Deliver — Production Contracts & Chaos Verification

`nim-skill deliver` bridges the gap between "code written" and "production-ready deliverable".

* 🗺️ **Deterministic System Mapping (`deliver map`)**:
  * 📍 **Seam-Anchored Architecture**: Explicitly maps every entry point, dependency boundary, and data seam in the system.

* 🌪️ **5 Mandatory Chaos Threats (`deliver chaos`)**:
  * 💥 **Edge-Proof Verification**: Forces validation against 5 core failure modes: network drops, malformed payloads, auth expiration, concurrent state race conditions, and empty upstream responses.

* 📝 **Pre-Delivery Contract (`deliver check`)**:
  * 🔑 **Environment & Secret Audit**: Verifies secret bindings, runtime flags, and transport policies before staging.
  * 📜 **Post-Delivery Proof (`deliver record`)**: Records immutable, independently verified evidence (tx hashes, curl status codes, container SHA-256 hashes).

---

## 📋 Pillar 4: Rule — The 7 Working Rules of Disciplined Agents

`nim-workrule` is an enforced self-audit checklist that governs **how the agent behaves**, preventing code entropy and sloppy edits.

* 🔹 **WR-01: Clean, Simple & SOLID**:
  * Single responsibility per file; no monolithic god-objects or duplicated logic.

* 🔹 **WR-02: No Repeated Mistakes**:
  * Grep the entire repository for the same bug pattern across all modules before closing a fix.

* 🔹 **WR-03: Essential Files Only**:
  * Touch strictly the files required for the task. Zero drive-by reformatting or unrelated edits.

* 🔹 **WR-04: Partial Reads & Mandatory Filtering**:
  * Use targeted grep and offset reads. Check for an existing module home before creating any new file.

* 🔹 **WR-05: High Performance & Zero Bloat**:
  * Maintain zero new runtime dependencies; ensure the codebase remains byte-identical when features are disabled.

* 🔹 **WR-06: Tracked Memory (Local & Gitignored)**:
  * Append every primitive event, caught bug, and token saving to `.nim/agent-support-log.md`.

* 🔹 **WR-07: Pre-Delivery Contract Verification**:
  * Verify environment bindings, transport layers, and edge test suites before calling work complete.

* 🛡️ **Workspace Identity Guard (`nim-workspace`)**:
  * Blocks off-stack code contamination (e.g. Java annotations in TypeScript repos) and manages mutex states for active sessions.

---

## 🌐 Real-World Case Study: HyperMove Production Refactor

HyperMove is a high-throughput, multi-rail Web3 & AI infrastructure powering gasless transactions, XRPL RLUSD / EVM USDC payments, Flare Confidential Compute (FCC), and Dream Cycle memory consolidation.

Here is how `nim-skill` saved production across critical engineering tasks:

### 1. 🔍 Caught Cross-Chain Misrouting Bug (WR-02 in Action)
* 🛑 **The Incident**: Live XRPL settlement calls failed with `payment_rail_not_live`. An external report blamed missing VPS environment variables.
* 🛠️ **`nim-skill` Investigation**:
  * The agent executed WR-02 (grep all call sites of `isRealPaymentsConfigured()`).
  * Discovered that `payment-router.ts` and `health/route.ts` both applied an EVM-only credential check to all chains, wrongly blocking XRPL.
  * The actual XRPL unblocking variable (`XRPL_TREASURY_ADDRESS`) was already correctly configured.
* ✅ **The Result**: Fixed both call sites in one pass, added 4 regression test suites, and verified 433/433 unit tests green. Saved the team from an unnecessary production credential churn.

### 2. 🛡️ Blocked Silent FCC Fabrication (Enforcer & Guard in Action)
* 🛑 **The Incident**: During Dream Cycle consolidation on Songbird, an unharnessed agent would have marked confidential execution as "successful".
* 🛠️ **`nim-skill` Verification**:
  * `nim-enforcer` ran pre-flight checks against `flare.confidential.status(songbird)`.
  * Caught the honest `soft-empty` refusal ("FCC not yet live on Songbird").
  * Detected that `start_dream({confidential:true})` silently downgraded to `confidential:false`.
* ✅ **The Result**: Blocked false marketing claims, documented the infrastructure blocker honestly, and ran the dream cycle in verified plaintext mode.

### 3. ⚡ Prevented Critical Dependency Crash (Lessons Pattern Recall)
* 🛑 **The Incident**: An upstream ESM/CJS compatibility issue surfaced in `@scure/bip32` within the XRPL transaction signing chain.
* 🛠️ **`nim-skill` Memory**:
  * Recalled prior noble-hashes pin failures from `.nim/lessons.jsonl`.
  * Warned against applying a blanket dependency override that would break `@scure/bip39`.
  * Scoped the override strictly to `xrpl > @scure/bip32`.
* ✅ **The Result**: Verified on live VPS endpoints with simulated transaction signatures. Achieved 100% clean test suite with zero regression.

### 4. 🔒 Prevented Sensitive Key Exposure (Guard & Error Classification)
* 🛑 **The Incident**: When analyzing a `missing XRPL x402 payment signature` response, a user pasted a raw wallet seed as a candidate facilitator key.
* 🛠️ **`nim-skill` Guard**:
  * Classified the response as an expected absent client-proof validation, not a missing server key.
  * Refused to write, log, or persist the wallet seed in source or `.env`.
  * Advised immediate seed rotation and kept the repository strictly secure.

### 5. 📊 Byte-for-Byte Hash Verification on VPS Release (Deliver Proof)
* 🛑 **The Incident**: A task requested an immediate restart and redeployment of the live VPS LLM agent API.
* 🛠️ **`nim-skill` Enforcer Gate**:
  * Computed SHA-256 hashes of local `server.ts` and `package.json` vs VPS live containers.
  * Verified exact byte-identical match and confirmed public health endpoint returned 200 OK.
* ✅ **The Result**: Safely bypassed the restart, avoiding unnecessary production downtime while maintaining 46-hour container stability.

---

## 🚀 Quickstart: Add `nim-skill` to Your Workspace in 3 Steps

* 1️⃣ **Install the CLI and Primitives**:
  ```bash
  # Zero-config install for Claude Code, Cursor, Codex, Kiro
  npx github:phamdat721101/nim-skill install
  ```

* 2️⃣ **Initialize Workspace Safety**:
  ```bash
  # Bootstrap non-destructive constitution and harness configs
  nim-skill workspace init
  ```

* 3️⃣ **Run Tasks with Strict Enforcer & Memory Logging**:
  ```bash
  # Run any build or test command under the unbypassable verify gate
  nim-skill run "pnpm test" --enforce --monitor

  # Search historical lessons via BM25 (0 model tokens)
  nim-skill search "payment router timeout"

  # Log your task's verified impact
  nim-skill workrule log --primitive nim-enforcer --effect "caught regression in router" --resolution-type fix
  ```

---

## 🎯 Summary Takeaway

* 💡 **Code generation is easy; reliable autonomous execution is hard.**
* 🛡️ **Harness** guarantees output validity and bounds execution costs.
* 🧠 **Memory** prevents repetitive failures through deterministic pattern recall.
* 📦 **Deliver** ensures code meets real-world production contracts.
* 📋 **Rule** keeps agent behavior clean, modular, and leak-free.
