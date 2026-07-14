# HyperMove Tools Page + Agent-Skill Harness — Full PRD Package (Sat Jul 11 2026)

> Source-grounded (`hypermove-app`, 69 files) + AutoResearch + Gstack-verified. Turns HyperMove's `/tools` page into a **skill registry where every agent-skill is downloadable/installable AND runs inside the HyperMove harness** (error-handler + output-enforcement + doc-extract + policy + agentjacking defense). Productizes the $3,000/Day Enterprise Playbook's 5 business models as installable, harness-wrapped skills.

## The one-sentence thesis

**Every skill registry today (skills-registry.dev, OpenClaw ClawHub, Anthropic Skills) distributes *unverified* skills — 13% of marketplace skills contain critical vulnerabilities — with no runtime safety. HyperMove already ships the harness (observability error-capture + Sentinel policy enforcement + agentjacking guard); so HyperMove `/tools` becomes the ONLY skill registry where every hosted skill runs inside a safety + observability + output-enforcement harness — and skill authors earn per install/run via n-payment (HyperMove takes a rake).**

## Doc map

| # | File | Purpose | Reading time |
|---|------|---------|--------------|
| — | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — the thesis, the catalog, the harness, the PRDs, Gstack, the ask | 7 min |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | `hypermove-app` v2.0 re-scan — what's shipped (observability + sentinel + guard + MCP gateway), the `/tools` gap, what to reuse | 8 min |
| 2 | [`02-market-intelligence.md`](./02-market-intelligence.md) | The 5 playbook technologies grounded (Upstage, FastMCP 3.0 Skills provider, Mixedbread, DeepSeek/LiteLLM, WorkOS enforce-don't-instruct) + the skill-registry landscape + the 13%-vulnerable gap | 9 min |
| 3 | [`03-skill-catalog.md`](./03-skill-catalog.md) | **The full `/tools` list** — 6 harness-primitive skills + 6 business-model skills, each with what it does, harness capabilities, install command, price | 12 min |
| 4 | [`04-harness-and-registry-architecture.md`](./04-harness-and-registry-architecture.md) | The skill registry + download/install flow + harness runtime + output-enforcement + doc-extract + n-payment monetization (the "earn per install/run" rail) | 11 min |
| 5 | [`05-prds-and-tasks.md`](./05-prds-and-tasks.md) | Master PRD-T + 6 sub-PRDs (T1 registry + T2 harness-runtime + T3 output-enforcer + T4 doc-extract + T5 catalog UI + T6 monetization) with detailed bite-sized tasks | 14 min |
| 6 | [`06-gstack-and-pre-mortem.md`](./06-gstack-and-pre-mortem.md) | Gstack 15-frame scoring + 5-Tiger pre-mortem + sprint calendar + KPIs | 9 min |

## What this builds (in one diagram)

```
 HyperMove /tools  (NEW skill registry page)
 ┌──────────────────────────────────────────────────────────────┐
 │  HARNESS-PRIMITIVE SKILLS          BUSINESS-MODEL SKILLS        │
 │  • hm-error-handler                • hm-digital-sdr             │
 │  • hm-output-enforcer              • hm-inference-router        │
 │  • hm-doc-extract                  • hm-oracle-gap-search       │
 │  • hm-local-mcp (privacy)          • hm-sentinel-precommit      │
 │  • hm-inference-router (LiteLLM)   • hm-ap-desk-parser          │
 │  • hm-search-harness (Mixedbread)  • hm-brand-ad-studio         │
 └──────────────────────────────────────────────────────────────┘
        │  download + install (one command / .well-known / CLI)
        ▼
 ┌──────────────────────────────────────────────────────────────┐
 │  HYPERMOVE HARNESS RUNTIME  (every skill runs INSIDE this)     │
 │  observability/wrap → error capture + self-heal feedback       │
 │  sentinel → policy enforce (cost cap, allowlist, rate limit)   │
 │  security/guard → agentjacking defense + input Zod validation  │
 │  NEW output-enforcer → "enforce don't instruct" verify gate    │
 │  NEW doc-extract → Upstage-style parse + schema + validation   │
 └──────────────────────────────────────────────────────────────┘
        │  every install / run settles via n-payment
        ▼  skill author earns · HyperMove takes rake  (Agent Payout Rail)
```

## Verified facts (this session)

- **HyperMove v2.0 shipped**: `lib/observability` (error capture) + `lib/sentinel` (policy) + `lib/security/guard` (agentjacking) + full `lib/mcp` gateway. **No `/tools` page exists yet** — this is the gap.
- **FastMCP 3.0** (Jan 19 2026) added a native **"Skills" provider type** — the runtime substrate for hosting installable skills.
- **13% of marketplace skills contain critical vulnerabilities** (tech-leads-club) — the exact gap the HyperMove harness closes.
- All 5 playbook technologies are real: **Upstage Document Parser** (official MCP server), **Mixedbread** goal-framing search, **DeepSeek V4 / LiteLLM** routing (~100× price spread), **WorkOS "enforce don't instruct"** + hook-based governance.
