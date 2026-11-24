# 2026-08-31 — `nim-skill` Agent Effectiveness Playbook (Harness · Memory · Deliver · Rule · HyperMove)

## 📌 Executive Takeaways

* **The Problem**: Conventional AI coding agents suffer from prompt-injection vulnerabilities, context tax amnesia, repeated cross-module bugs, runaway token bills (30K–65K tokens wasted per turn), and unchecked false success claims.
* **The Solution**: `nim-skill` provides a comprehensive 4-pillar reliability framework:
  * **Harness**: Enforces input validation, structured error recovery, unbypassable verify gates (`nim-skill enforce`), errors-only log compaction (60–96% token reduction), and local tracing.
  * **Memory**: Delivers deterministic BM25 search (0 model tokens), failure-shape pattern recall, and prompt prefix caching (45–80% cost savings on Claude/OpenAI).
  * **Deliver**: Enforces boundary system maps, 5 mandatory chaos edge threats, pre-delivery environment contracts, and immutable evidence recording.
  * **Rule**: Enforces the 7 working rules (WR-01..WR-07) and hook-native workspace guards on agent behavior.
* **Host Metrics**: Real-world telemetry across 5 production workspaces proves **806,365+ context tokens saved (88.4% average compaction)** across Claude Code, Codex, and Kiro CLI.
* **HyperMove Production Proof**: Verified real-world production catches including cross-chain EVM/XRPL router fix, Flare FCC honest refusal, scoped `@scure/bip32` ESM override, wallet seed protection, and SHA-256 hash-gated VPS release.

---

## 📁 Artifact Inventory

| File | Type | Description |
|---|---|---|
| [`00-tldr.md`](00-tldr.md) | TL;DR | High-level summary of the 4 pillars, token metrics, and HyperMove case study |
| [`01-nim-skill-harness-memory-deliver-rule-playbook.md`](01-nim-skill-harness-memory-deliver-rule-playbook.md) | Technical Playbook | In-depth technical breakdown of Harness, Memory, Deliver, Rule, host metrics, and HyperMove wins |
| [`docs/nim-skill-agent-effectiveness-guide.md`](file:///Users/phamdat/biz-team/bd-team/docs/nim-skill-agent-effectiveness-guide.md) | Export Guide | Copy-pasteable standalone guide with attractive icons and zero tables |

---

## 🔗 Cross-References

* Root Guide: [`docs/nim-skill-agent-effectiveness-guide.md`](file:///Users/phamdat/biz-team/bd-team/docs/nim-skill-agent-effectiveness-guide.md)
* `nim-skill` CLI & Primitives: [`/Users/phamdat/.gemini/config/skills/nim-skill/SKILL.md`](file:///Users/phamdat/.gemini/config/skills/nim-skill/SKILL.md)
* HyperMove Memory Ledger: [`/Users/phamdat/hypermove/hypermove-app/.nim/nim-skill-memory.md`](file:///Users/phamdat/hypermove/hypermove-app/.nim/nim-skill-memory.md)
* BD Team Memory Effectiveness: [`_nim-memory/nim-skill-effectiveness.md`](file:///Users/phamdat/biz-team/bd-team/_nim-memory/nim-skill-effectiveness.md)

---

## 🔒 Locked Sentence

Autonomous AI agents become truly production-ready only when wrapped in an unbypassable verification harness, guided by deterministic episodic memory, held to strict delivery contracts, and governed by disciplined working rules.
