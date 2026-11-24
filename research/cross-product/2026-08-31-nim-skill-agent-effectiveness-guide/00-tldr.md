# 00 — TL;DR: `nim-skill` Agent Effectiveness Playbook

## ⚡ Core Summary

`nim-skill` is a local-first reliability harness, memory architecture, delivery contract system, and developer working rule for autonomous AI coding and research agents. Real-world telemetry across 5 production workspaces confirms **806,365+ context tokens saved (88.4% average compaction)**.

* 💰 **Host-Specific Token & Cost Metrics**:
  * **Claude & Claude Code**: 45–80% input cost reduction via prefix caching (`nim-cache`, 90% cache read discount); 60–96% shell output reduction via `nim-logcompact errors-only`; zero-token PreToolUse hook blocking off-stack edits.
  * **Codex & OpenAI Models**: 0 model tokens for deterministic BM25 search (`nim-search`) vs 15K–40K for LLM vector search; prompt caching alignment (≥1,024 token prefix); memory read footprint clamped from 46K to 13K tokens/session.
  * **Kiro CLI**: 98% context reduction on massive multi-file extractions (6.5M tokens down to <100K tokens via isolated subagent extraction); targeted offset reads saving 30K–65K tokens per session on 800+ line files.

* 🛡️ **Harness (`runHarnessed`)**:
  * Input validation with Zod schemas and agentjacking / prompt-injection protection (`nim-guard`).
  * Structured error classification (`transient`, `permanent`, `critical`, `ambiguous`) with backoff, circuit-breaking, and graceful fallbacks (`nim-error-handler`).
  * Unbypassable verify gates before committing or shipping (`nim-enforcer`).
  * Local JSONL execution and ROI tracing (`nim-monitor`).

* 🧠 **Memory & Context**:
  * Deterministic BM25 search across `.nim/` logs and historical lessons with 0 model tokens (`nim-search`).
  * Pattern-matching near-misses and regression prevention (`nim-lessons`).
  * Weekly rotation and targeted offset reads to prevent unbounded memory context tax.

* 📦 **Deliver**:
  * Seam-anchored System Maps for end-to-end workflows (`deliver map`).
  * 5 mandatory chaos edge threats verified before declaring work complete (`deliver chaos`).
  * Pre-delivery environment, secret, and transport policy verification (`deliver check`).
  * Post-delivery immutable evidence recording (`deliver record`).

* 📋 **Rule**:
  * 7-point working checklist (WR-01 to WR-07) enforcing clean code, repo-wide bug grepping, essential-only file edits, partial reads, zero dependency bloat, tracked memory logging, and delivery contracts.
  * Hook-native workspace guard blocking off-stack code and state backtracking (`nim-workspace`).

* 🌐 **HyperMove Case Study Wins**:
  * WR-02 grepped call sites and fixed cross-chain EVM/XRPL misrouting in `payment-router.ts` and `health/route.ts`.
  * Enforcer blocked silent fabrication of Flare Confidential Compute (FCC) on Songbird.
  * Lessons pattern recall prevented a blanket `@noble/hashes` dependency crash in `@scure/bip32`.
  * Guard protected a user-pasted wallet seed from leaking into source or logs.
  * Enforcer hash verification bypassed risky VPS container restarts when local and remote code were byte-identical.
