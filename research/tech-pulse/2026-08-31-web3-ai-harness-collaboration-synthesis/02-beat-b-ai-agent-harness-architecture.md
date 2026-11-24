# 02 — Beat B: AI Agent Architecture & Harness Hypervisors

## 🚀 Overview

The AI industry in 2026 has recognized that model scale alone does not produce reliable software engineering. The focus has shifted to **Harness Engineering**—the architectural hypervisor layer wrapping model execution with deterministic boundaries, fault recovery, and strict verification.

---

## 🏗️ 1. The 3-Tier Modern Agent Architecture

* 🧠 **Tier 1: The Reasoning Engine (LLM)**:
  * Models like Claude 3.7 Sonnet, Gemini 3.7 Flash, DeepSeek-V4-Pro (1.6T MoE), and Qwen3.8-Flash-Next (125B MoE).
  * Role: Pure logical inference, strategy formulation, code generation, and tool call emission.
  * Constraint: Never trusted with unvalidated execution or final quality claims.

* 🎛️ **Tier 2: The Agent Harness (Hypervisor)**:
  * Sits directly between the LLM and the operating system / tool runtime.
  * Role: Validates inputs (Zod schemas), blocks agentjacking injections, meters execution budgets, intercepts runtime faults, and enforces unbypassable verification gates.
  * Constraint: Deterministic, local-first, zero hallucination.

* 🔌 **Tier 3: The Tool Execution Sandbox**:
  * Host CLI runtimes, Docker containers, WebAssembly sandboxes, and MCP tool servers.
  * Role: Safely executes file edits, compiler builds, network requests, and smart contract calls.

---

## 🛡️ 2. Open-Source Harness Frameworks

* 📦 **DeepSeek Harness v0.1 (MIT)**:
  * Open-source harness architecture standardizing agent tool lifecycles, structured error catching, and isolated multi-turn context management.

* 🔌 **Claude Code PreToolUse Hooks**:
  * Native lifecycle interceptors (`.claude/settings.json`) that evaluate proposed tool invocations before execution, allowing external scripts to deny, prompt, or allow actions deterministically.

* ⚙️ **`nim-skill` Runtime (`runHarnessed`)**:
  * Single-entry pipeline (`Guard ➔ ErrorHandler ➔ Enforcer ➔ LogCompact ➔ Monitor`) ensuring byte-identical rollback safety, zero runtime dependency bloat, and net-token-negative operation.

---

## 🗜️ 3. Token-Thrift & Context Optimization

* 📉 **Errors-Only Log Compaction**:
  * Uncompressed compiler outputs (`cargo build`, `npm test`, `vitest`) routinely dump 500–2,000 lines of passing tests into context, costing 10K–30K tokens per run.
  * `nim-logcompact` parses streams in real-time, preserving failure lines, stack traces, and exit codes while stripping noise (60–96% token savings).

* 🧱 **Prompt Prefix Caching**:
  * Reorganizes system prompts to place immutable rules, schemas, and constitutions at the prompt head.
  * Achieves 45–80% input token cost reductions across Anthropic (90% cache read discount), OpenAI, and Google Gemini.
