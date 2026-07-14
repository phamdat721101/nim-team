# nim-skill — agent-harness toolkit PRD (new project)

**Date**: 2026-07-12 · **Project**: NEW — `/Users/phamdat/pqd/nim-skill` (sibling to `goal-skill`) · **Status**: 📐 PRD / pre-implementation (docs only, no code).

## What
PRD package for **`nim-skill`** — an open, **local-first, host-portable agent-harness toolkit**: a `runHarnessed()` runtime + **6 composable harness primitives** each installable as an Anthropic Skill / npm / MCP / CLI, that wrap an agent's work so it's reliable. The OSS **upstream core** that HyperMove `/tools` productizes; sibling to `goal-skill` (whose missions run *inside* the harness).

The 6 primitives (map to the request): **nim-error-handler** (error handler — capture+classify+retry/backoff/circuit-breaker/fallback/escalate+self-heal) · **nim-enforcer** ("enforce blind agent" — verify output before ship, unbypassable, self-heal) · **nim-monitor** (monitor result — observability trace + exporters + dashboard) · **nim-token-saver** (token workflow — DeepSeek/LiteLLM router + Context-Rot compressor) · **nim-search** (semantic search — Mixedbread goal-framing + pluggable Exa/pgvector/keyword, local-first) · **nim-guard** (safety substrate — cost cap/rate/allowlist/agentjacking/Zod).

## Grounding
- **Template**: `goal-skill` (Anthropic Skill + npm + MCP + CLI, host-delegated no-keys, MIT, companion-publish clawhub/anthropic-skills-registry/npm).
- **Seed code**: HyperMove shipped `src/lib/harness/{runtime,output-enforcer}` + `observability/{capture,wrap}` — port, don't rewrite (~50% of Phase 1).
- **Thesis (AutoResearch, current 2026)**: "the agent harness is the architecture — the model is not the bottleneck" (Medium/Augment/arXiv); **multi-agent systems fail 41-86% without error-recovery discipline** (Taskade); Chroma Context Rot; 13%-vulnerable-skills + agentjacking.

## Gstack + risk
- **Gstack ≈ 41/45** — maxed F3 (only portable+local-first+MIT bundle of all 6 levers) / F9 (structural forcing) / F11 (composes with goal-skill + HyperMove + n-payment + brain-skill) / F12 (harness-is-the-bottleneck) / F15 (OSS). Honest weak spot: **F1 cash 2/3** — indirect monetization (HyperMove hosting / future nim-cloud / router-search markup / grants), not a direct revenue line.
- **Pre-mortem ≈ 3.6/15** — conditional on **phasing** (P1 reliability trio first) + **porting the HyperMove seed** (de-risks the two top Tigers: scope-sprawl + solo-bandwidth).

## Phasing (~99h total, ~50% P1 is porting proven code)
- **P1 (~49h)** — reliability trio: harness core + error-handler + enforcer + monitor + guard → ships the whole thesis.
- **P2 (~30h)** — token-saver + semantic search.
- **P3 (~20h)** — MCP + CLI polish + companion-publish (clawhub/anthropic-skills/npm) + tests/CI.

## Deliverables
Full PRD package at [`/Users/phamdat/pqd/nim-skill/`](/Users/phamdat/pqd/nim-skill/): `README.md` + `docs/prd/{00-master-prd, 01-harness-primitives, 02-architecture-and-packaging, 03-gstack-and-pre-mortem, 04-tasks-and-roadmap}.md`. **Docs only — no runtime code** until Pham approves 00-master-prd (5 decisions: name/scope, phasing, port-the-seed, TypeScript, MIT).

## Locked sentence
*"nim-skill is the harness your agent runs inside — the open, local-first, MIT extraction of HyperMove's shipped harness (error-handler + enforcer + monitor + token-saver + search + guard) packaged as drop-in Anthropic Skills / MCP / npm for any host, betting on the 2026 thesis that the harness — not the model — is what makes agents reliable. Phase 1 ships the reliability trio (~49h, ~half of it porting proven code); it's the OSS upstream core HyperMove /tools productizes and the harness goal-skill's missions run inside."*
