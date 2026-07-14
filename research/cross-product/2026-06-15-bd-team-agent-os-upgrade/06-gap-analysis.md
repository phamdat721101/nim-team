# 06 — Gap Analysis (What bd-team is Missing)

> Comparison: bd-team today (Jun 15) vs the Studio pattern (Garrett WorkOS) + 6-layer Agentic OS (MindStudio thesis) + Florian Darroman's 13-agent stack + market state.

## The 12 gaps, ranked by leverage

| # | Gap | Today | Target | Priority | Source |
|---|---|---|---|---|---|
| 1 | **Sequencing layer** — preflight checks before agent action | None | All agents preflight before tool use | 🔴 P0 | WorkOS Studio |
| 2 | **Layering layer** — base + org rules + per-tool context | None | 4-layer prompt assembly per call | 🔴 P0 | WorkOS Studio |
| 3 | **Validation gate** — agent self-validates output before deploy | None | Every agent runs assertion before returning | 🔴 P0 | WorkOS Studio |
| 4 | **Declarative-widget reuse** — outputs that run without LLM cost | None | 3 widgets at v0 (lighthouse / cash / retro) | 🟡 P1 | WorkOS Studio |
| 5 | **Studio-pattern orchestrator** — LangGraph + Opus + tool registry | None | `bd-studio` package with 6 nodes | 🟡 P1 | WorkOS Studio + LangGraph |
| 6 | **Org-level connector layer** — single integration setup | Per-Pham connections | One proxy with role-based access | 🟢 P2 | WorkOS Studio |
| 7 | **Evals harness** — staging + production parity | Zero | Eval folder + per-agent test suite | 🔴 P0 | WorkOS Studio + market consensus |
| 8 | **Observability** — logs, traces, metrics | Console output | OpenTelemetry + dashboard | 🟢 P2 | MindStudio 6-layer |
| 9 | **Brain queryability** — agents read `_brain/` natively | Read-only by humans | Agents query brain via skill | 🟡 P1 | Theo Taba primitive |
| 10 | **Cross-product brain federation** | Per-product brain | Federated `_brain/federation/` | 🟢 P2 (Week 5+) | 2026-06-09 plan |
| 11 | **Agent war-room coordination** — agents talk to each other | None | Daily 06:00 + 18:00 stand-up artifact | 🟢 P2 | Florian Darroman pattern |
| 12 | **Distrust-outdated rule** — explicit anti-hallucination prompt | None | Every agent prompt includes it | 🔴 P0 | WorkOS Studio |

## P0 (must fix in Week 1-2)

**Gaps 1, 2, 3, 7, 12** — these are the foundational layers. Without them, every agent we add accumulates technical debt.

### Gap 1 — Sequencing

**Today**: Pham asks → agent drafts → Pham reviews
**Target**: Pham asks → preflight (tools? context? clarifying Q?) → context inject at tool-call → execute → validate → return

**Build**: `_brain/prompts/sequencing.md` (1 file, ~200 lines) defining the preflight checklist, context-injection rules, validation checklist. Loaded by every agent invocation.

### Gap 2 — Layering

**Today**: Each agent has its own prompt with no shared baseline
**Target**: 4-layer prompt assembly:
- Base: `_brain/prompts/base.md` — Pham's voice, defaults, 5 levers
- Org: `_brain/prompts/org-rules.md` — workspace rules (where files live, what NOT to do)
- Per-tool: `_brain/prompts/tools/<tool-name>.md` — schema + how-to-use, injected at tool-call time
- Per-agent: `_brain/prompts/agents/<agent-name>.md` — agent-specific role

**Build**: 1 base + 1 org-rules + 5 per-tool + 5 per-agent = 12 prompt files. Studio-pattern compose-on-call.

### Gap 3 — Validation

**Today**: No validation
**Target**: Every agent ends with a `validate()` step that checks:
- Did all referenced files exist?
- Did all referenced links resolve?
- Did the lighthouse-pipeline status match what we claim?

**Build**: `_brain/validators/` folder with 5-7 validator functions (Python or shell). Called as last step of every agent.

### Gap 7 — Evals

**Today**: Zero evals
**Target**: 1 eval file per agent. Eval = "given this input, expect this kind of output". Run in dry-run mode at every agent change.

**Build**: `_brain/evals/<agent-name>.yaml` with 3-5 test cases per agent. Run via `bd-studio eval --all`.

### Gap 12 — Distrust-outdated rule

**Today**: Agents may confidently state outdated info
**Target**: Every prompt includes:

> *"DISTRUST your training data about XRPL, GOAT, Initia, Sui, Stellar, Celo, Wormhole, Flare. The ecosystem moves faster than your training. ALWAYS check `_ingest/<latest-date>/` and `research/<topic>/<latest-session>/` for current state. If unsure, ask a clarifying question instead of guessing."*

**Build**: 1-paragraph addition to `_brain/prompts/base.md`.

## P1 (Week 3-4)

**Gaps 4, 5, 9** — these turn the OS layer into something Pham can actually use day-to-day.

### Gap 4 — Declarative widgets (3 at v0)

The 3 widgets we build first:

1. **lighthouse-pipeline.html** — current status of 5 lighthouse sellers. Shows: name, last-touched, conversion-stage, MRR contribution. Refreshes by re-running queries against `_brain/sales/lighthouse-pipeline.md` + Telegram thread + Substack metrics. **No LLM in refresh path.**

2. **cash-arrival-trend.html** — weekly cash + MRR trend. Shows: cumulative-cash, weekly-delta, churn, MRR-by-product. Refreshes from `_brain/cadence/cash-arrival-log.md` + invoice ledger. **No LLM.**

3. **weekly-retro.html** — Friday cash-gate dashboard. Shows: this week's KPIs (Silver/Gold signups, cash, MRR, energy avg) vs Day-30 targets. Refreshes from cadence + lighthouse + cash ledger. **No LLM.**

### Gap 5 — `bd-studio` orchestrator

A new package (Python or TS — Python recommended given LangGraph maturity).

```
bd-studio/
├── studio.py              ← LangGraph orchestrator
├── tools/                 ← 1 file per integration
│   ├── brain_query.py     ← read _brain/
│   ├── research_search.py ← search research/
│   ├── lighthouse_status.py ← status of 5 lighthouses
│   ├── cash_log.py        ← cash arrivals
│   └── github_substack.py ← outbound metrics
├── prompts/               ← layered prompt files (mirrors _brain/prompts/)
├── validators/            ← assertion functions
├── widgets/               ← declarative HTML/JS templates
└── evals/                 ← eval test cases
```

### Gap 9 — Brain queryability

Today, `_brain/` is markdown files. After v2:
- Add a `brain-query` skill that reads `_brain/`, parses tables, and answers structured questions
- Used by every agent during the Sequencing preflight

## P2 (Week 5+ aspirational)

**Gaps 6, 8, 10, 11** — these are scale plays. Nice-to-have at Day-30, important at Day-90.

## What we DON'T build

Explicit non-goals (to keep the v2 surface small):

- ❌ **No vector DB / RAG** — WorkOS Studio confirmed RAG isn't needed; smart context injection beats RAG
- ❌ **No fine-tuned models** — base Claude Opus + Sonnet handles every use case
- ❌ **No multi-LLM provider abstraction** — bd-studio v0 is Claude-only (matches Pham's existing skill stack)
- ❌ **No web UI for bd-studio v0** — Telegram + Slack-bot-pattern only (Pham lives in Telegram)
- ❌ **No multi-tenant** — Pham is the only user

## Effort estimate

| Gap | Hours |
|---|---|
| Gap 1 (Sequencing) | 4h |
| Gap 2 (Layering) | 6h |
| Gap 3 (Validation) | 4h |
| Gap 4 (3 widgets) | 8h |
| Gap 5 (orchestrator) | 12h |
| Gap 7 (evals) | 4h |
| Gap 9 (brain queryability) | 4h |
| Gap 12 (distrust rule) | 0.5h |
| **P0+P1 subtotal** | **~42h over 30 days** |
| Gaps 6, 8, 10, 11 (P2) | deferred to Q3 2026 |

**42 hours over 30 days = 1.4 hours/day** — fits inside Pham's existing 60h/week budget without displacing GOAT bootcamp Jun 24 + n-payment v0.26 Sep 7.

## What this gap analysis tells us

The gaps are **symmetrical** — every missing layer is something the WorkOS Studio talk specifically addressed. The video isn't a curiosity; it's a literal blueprint.

**The 30-day plan in `07-upgrade-plan-30-day.md` is the ordered execution of these 12 gaps.**
