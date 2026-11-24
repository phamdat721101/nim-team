# 01 — `nim-skill` Harness, Memory, Deliver & Rule: Agent Reliability Playbook

## 🚀 Overview

Building effective autonomous agents requires moving past naive prompt chaining and unconstrained tool access. `nim-skill` introduces a 4-pillar architectural foundation to enforce determinism, prevent amnesia, clamp token expenditure, and guarantee production-grade delivery.

Telemetry measured across 5 production repositories shows **806,365+ context tokens saved across 125 logged runs (88.4% average compaction)**.

---

## 💰 Specific Token & Cost Savings: Claude · Codex · Kiro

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

## 🛡️ 1. The Harness Pillar (`nim-guard` + `nim-error-handler` + `nim-enforcer` + `nim-logcompact` + `nim-monitor`)

Every task executed inside `nim-skill` flows through the single `runHarnessed()` pipeline.

* 🔒 **Guard Layer**:
  * Input schema validation with Zod.
  * Rejection of adversarial agentjacking injections.
  * Enforcement of execution step limits, per-task budgets, and tool allowlists.

* 🔄 **Error Handler Layer**:
  * Deterministic fault classification: `transient`, `permanent`, `critical`, `ambiguous`.
  * Contextual recovery via exponential backoff, circuit-breaking, and explicit escalations.
  * Zero silent swallowing of unexpected exceptions.

* ⚖️ **Strict Enforcer Layer**:
  * Unbypassable verify gate executed via shell commands (`npm test`, `npx tsc --noEmit`, linters, schema checks).
  * Hard blockage on failed verification (exit code 1).
  * Bounded self-healing injected into agent context on retry.

* 🗜️ **Log Compactor Layer**:
  * Errors-only stream compression for stdout and stderr.
  * Capped lines with preserved stack traces, reducing token tax by 60–96%.

* 📊 **Monitor Layer**:
  * Local JSONL event tracing capturing step latency, heal counts, and verified verdicts.
  * Pluggable sinks without external network requirements on default paths.

---

## 🧠 2. The Memory Pillar (`nim-search` + `nim-lessons` + `nim-cache` + `nim-baseline`)

Memory in `nim-skill` is engineered to be net-token-negative, preventing the recurring trap where loading memory files costs more tokens than the mistakes they prevent.

* 🔍 **BM25 Deterministic Search**:
  * Sub-millisecond ranking across `.nim/agent-support-log.md` and `.nim/lessons.jsonl`.
  * Zero LLM invocation cost (0 model tokens).

* 🏷️ **Lessons Log**:
  * Structured JSONL storage matching `toolName`, `pathGlob`, and `contentSignal`.
  * Pre-tool-use check to surface historical failures before code changes land.

* ⚡ **Context Caching Layer**:
  * Cache-friendly prompt structuring placing stable instructions and schemas at the prompt head.
  * Measured 45–80% input token cost reduction on long-running multi-turn agent runs.

* 🧹 **Memory File Discipline**:
  * Weekly rotation of `.nim/agent-support-log.md` keeping active entries under 7 days.
  * Targeted offset and line-range reads to prevent loading megabyte-sized logs into active memory.

---

## 📦 3. The Deliver Pillar (`nim-deliver`)

Software engineering agents must meet explicit delivery standards before declaring tasks completed.

* 🗺️ **System Mapping**:
  * Creation of deterministic boundary maps detailing components, dependencies, and communication seams.

* 🌪️ **5 Seam-Anchored Chaos Gates**:
  * Verification against simulated transport failures.
  * Handling of malformed or unexpected payload structures.
  * Recovery from authentication and credential expirations.
  * Resolution of concurrent state mutation races.
  * Graceful handling of empty upstream responses.

* 📝 **Contract & Post-Delivery Evidence**:
  * Environment variable and secret binding audit.
  * Verification of transport protocols (e.g. Streamable HTTP vs WebSockets).
  * Recording of permanent, verifiable evidence (ledger transaction hashes, API response codes, container hashes).

---

## 📋 4. The Rule Pillar (`nim-workrule` + `nim-workspace`)

Agent discipline requires constraints on the agent's internal workflow and file interactions.

* 🔹 **The 7 Working Rules (WR-01..WR-07)**:
  * **WR-01 (Clean + Simple + SOLID)**: Single responsibility per module; no multi-thousand-line god objects.
  * **WR-02 (No Repeated Mistakes)**: Grep the entire repository for the same bug pattern before closing a fix.
  * **WR-03 (Essential Files Only)**: Touch only the files strictly required by the prompt.
  * **WR-04 (Partial Reads & Mandatory Filtering)**: Read targeted functions and ranges; verify existing modules before creating new files.
  * **WR-05 (High Performance & Zero Bloat)**: No unneeded dependencies; byte-identical code when feature flags are off.
  * **WR-06 (Tracked Memory)**: Append every fired primitive and measured saving to `.nim/agent-support-log.md`.
  * **WR-07 (Pre-Delivery Verification)**: Verify environment contracts and automated tests before shipping.

* 🛡️ **Workspace Guard (`nim-workspace`)**:
  * Hook-native check preventing off-stack code (e.g. Java annotations in TypeScript projects).
  * Detection of duplicate artifact creation.
  * Mutex and backtracking protection in `active_session.md`.

---

## 🌐 5. HyperMove Production Case Study

The HyperMove platform operates high-throughput Web3 & AI settlement infrastructure, including XRPL RLUSD, EVM USDC, Flare Confidential Compute (FCC), and Dream Cycle memory consolidation.

### 🔍 Real-World Catch 1: XRPL Settlement Misrouting (WR-02 in Action)
* **Problem**: Live XRPL settlement returned `payment_rail_not_live`. An external audit incorrectly diagnosed missing VPS environment variables.
* **Harness Intervention**: The agent applied WR-02, grepping all call sites of `isRealPaymentsConfigured()`.
* **Discovery**: `payment-router.ts` and `health/route.ts` both applied EVM-only checks to all chains, ignoring the already-configured `XRPL_TREASURY_ADDRESS`.
* **Outcome**: Fixed both call sites simultaneously, added 4 regression test suites, and verified 433/433 tests passing.

### 🛡️ Real-World Catch 2: Flare Confidential Compute Refusal (Enforcer in Action)
* **Problem**: On Songbird, an unharnessed agent would have falsely claimed confidential execution succeeded.
* **Harness Intervention**: `nim-enforcer` ran pre-flight verification on `flare.confidential.status(songbird)`.
* **Discovery**: The endpoint returned an honest `soft-empty` response ("FCC not yet live on Songbird").
* **Outcome**: Blocked false success reporting, recorded the infrastructure state accurately, and routed execution through verified plaintext mode.

### ⚡ Real-World Catch 3: Scoped Dependency Fix (Lessons Pattern Recall)
* **Problem**: An upstream ESM/CJS conflict in `@scure/bip32` broke XRPL key derivation.
* **Harness Intervention**: Recalled previous `@noble/hashes` pin conflicts from `.nim/lessons.jsonl`.
* **Outcome**: Scoped the package override strictly to `xrpl > @scure/bip32`, avoiding blanket overrides that would break `@scure/bip39`. Verified against live VPS endpoints.

### 🔒 Real-World Catch 4: Sensitive Seed Protection (Guard & Error Classification)
* **Problem**: A user provided a raw wallet seed while investigating a `missing XRPL x402 payment signature` response.
* **Harness Intervention**: Classified the error as an expected absent client proof rather than a server configuration gap.
* **Outcome**: Refused to log or persist the wallet seed in source or `.env`, and advised immediate rotation.

### 📊 Real-World Catch 5: Byte-for-Byte Hash Verification (Deliver Proof)
* **Problem**: A request was made to restart and redeploy the live VPS LLM agent API.
* **Harness Intervention**: Compared SHA-256 hashes of local `server.ts` and `package.json` against the VPS instance.
* **Outcome**: Confirmed 100% byte-identical code and 200 OK health, safely avoiding an unnecessary production restart.
