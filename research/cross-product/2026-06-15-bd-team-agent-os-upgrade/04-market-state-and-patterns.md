# 04 — Market State + Patterns (Q2 2026)

> AutoResearch sweep on agent-OS state in 2026. Confirms the Studio pattern is the consensus direction.

## The 5 market signals

### Signal 1 — One-person companies are mainstream thesis

- **Sam Altman**: predicts a one-person billion-dollar company
- **Pieter Levels**: $3M+/year, zero employees (validated example)
- **Y Combinator W26 batch**: 22 solo-founder companies = 11% of batch (record-high for YC)
- **YC W26 batch composition**: ~41.5% in agent infrastructure (per Extruct AI analysis)
- **Tech layoffs in 2026**: ~150,000 (worst since early 2023) — same AI tools enabling solo-founder boom that displaced these workers

**Signal**: bd-team is operating in the validated solo-operator paradigm. The reference point isn't "small-team BD shop" — it's "AI-leveraged solo founder" with Pieter Levels / Florian Darroman patterns.

### Signal 2 — Florian Darroman runs 13 AI agents on a $600 Mac Mini

Florian's stack (the pattern reference for bd-team):
- **13 AI agents**, each with a name, role, and schedule
- Coordinate in **war rooms twice a day**
- Saves ~20 hrs/week (his estimate)
- Tasks: post on X, write newsletter, research podcast guests, monitor Skool community, publish SEO articles
- Hardware: **$600 Mac Mini** (not cloud — local execution to avoid recurring cost)
- 30-day setup window

**Signal**: bd-team's 5-7 agents target is conservative vs Florian's 13. The 4-rung ladder gives us a safety net Florian doesn't have (he runs everything at R3-R4 max-autonomy).

### Signal 3 — Anthropic Claude Cowork (Jan 30, 2026)

- 11 open-source plugins
- Multi-step processes across enterprise functions (IT operations, data analysis, customer support)
- "Without continuous human intervention at each milestone"

**Signal**: Anthropic now ships the orchestration layer themselves. We don't need to build orchestration from scratch — we use Claude Cowork as the Rung-3 substrate.

### Signal 4 — Claude Skills (June 2026)

> *"As of June 2026, the new Claude Skills make it practical to package repeatable operating procedures into portable, discoverable 'task packs' that power reliable agent workflows across Claude surfaces."*

- Skills = portable, discoverable task packs
- bd-team already uses 30+ skills via the `~/.kiro/skills/` system
- Direct alignment: bd-team's existing skill folder fits Claude Skills runtime once it ships natively to Claude

**Signal**: Pham's 30+ skills (including `agent-payment`, `brain-skill`, `autoresearch`, `gstack`, etc.) become first-class citizens in Anthropic's runtime. The skill investment compounds.

### Signal 5 — 6-layer Agentic OS (MindStudio thesis)

Agentic OS = 6 layers:
1. **Memory** — persistent state (vector store / KV / files)
2. **Intelligence** — LLM(s) with sequenced calls
3. **Tools** — function-calling primitives
4. **Workflows** — orchestration / DAG / state machine
5. **Observability** — logs, traces, metrics
6. **Governance** — access control, audit, evals

**Signal**: bd-team has Layer 1 (`_brain/`) + Layer 3 (skills) + partial Layer 4 (cadence) + Layer 6 partial (4-rung ladder is a governance primitive). **Missing**: Layer 2 (sequenced LLM calls), Layer 5 (observability), Layer 6 production-grade (no evals).

## The Gartner data point

**40% of enterprise applications will include task-specific AI agents by EOY 2026** (Gartner forecast).

bd-team is not enterprise-scale, but the implication is: every team, including 1-person teams, will have agent infrastructure as a **default expectation** by year-end. Operating without it = operating below market floor.

## The taxonomy from MindStudio's 6-layer model applied to bd-team today

| Layer | bd-team status | Gap |
|---|---|---|
| 1. Memory | ✅ `_brain/` + `research/` + `_ingest/` | No structured query interface |
| 2. Intelligence | 🟡 Manual Claude/Kiro per-session | No agent runtime; no orchestration layer |
| 3. Tools | ✅ 30+ skills installed | No tool-context-injection at call time |
| 4. Workflows | 🟡 Cadence locked but not codified as DAG | No LangGraph definition of weekly cycle |
| 5. Observability | ❌ Zero | No traces, no metrics |
| 6. Governance | 🟡 4-rung ladder defined | No evals, no access control |

## Competitive solo-operator landscape

| Operator | Stack | bd-team comparison |
|---|---|---|
| **Pieter Levels** | Self-built, single-purpose tools | bd-team is more multi-product but less revenue-proven |
| **Florian Darroman** | OpenClaw + Claude + custom orchestration | bd-team is similar scale, less codified |
| **Greg Eisenberg** | Manus + Apex + Latch + Claude Code Opus 4.8 | bd-team uses Kiro + Claude + skills; less productized stack |
| **Theo Taba** (referenced in 2026-06-09 plan) | People-Manage-Agents-Read-Brain | bd-team installed Theo's primitive (the brain) but not the full org pattern |

## The synthesis

The market converged on the same pattern:

```
Sequencing + Layering + Validation + Declarative widgets + Evals + Observability
```

This is what WorkOS calls Studio. What MindStudio calls 6-layer Agentic OS. What Florian calls "13 agents in war rooms". What Theo Taba calls "People-Manage-Agents-Read-Brain".

**bd-team has 4 of the 6 layers partially. We need to install the missing 2 (Layer 5 Observability + Layer 6 Evals) AND upgrade the 4 we have to Studio-grade.**

That's the 30-day project.
