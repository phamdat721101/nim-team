# 03 — The `/tools` skill catalog (the full list)

> The 12 seed skills shown on HyperMove's new `/tools` page. Every skill is downloadable/installable (open skill.md format) AND runs inside the HyperMove harness runtime. Organized into 6 harness-primitive skills (the environment) + 6 business-model skills (the $3K/Day playbook, productized).

## Skill manifest shape (all skills)

Every HyperMove skill is a `SKILL.md` (open format — Markdown + YAML frontmatter, byte-identical across agents) PLUS a `hypermove.json` that declares which harness layers it runs under:

```yaml
# SKILL.md frontmatter
name: hm-ap-desk-parser
version: 1.2.0
description: Parse messy invoice/receipt PDFs into validated CSV, fully offline.
install: npx hypermove add hm-ap-desk-parser
```
```jsonc
// hypermove.json — the harness declaration
{
  "harness": {
    "errorHandler": true,          // lib/observability — capture + self-heal
    "policy": { "maxSpendPerDay": 20, "rateLimit": "60/min", "toolAllowlist": [...] },
    "guard": true,                 // lib/security — agentjacking + Zod input
    "outputEnforcer": {            // NEW T3 — verify before ship
      "verify": ["schema", "math-check:invoice-sum"],
      "onFail": "self-heal"        // feed failure back to the agent
    },
    "docExtract": { "provider": "upstage", "mode": "local-only" }  // NEW T4
  },
  "pricing": { "model": "per-run", "amount": 0.25, "asset": "USDC", "author": "0x..." },
  "monetization": { "rakeBps": 250 }   // HyperMove rake; rest → author (T6)
}
```

**Every skill inherits the harness by declaration** — the author writes the skill logic; HyperMove supplies error-capture, policy, guard, output-enforcement, doc-extract, and payment.

---

## Section A — 6 harness-primitive skills (the environment)

These are the harness itself, exposed as installable skills so any agent (even outside HyperMove) can adopt one capability at a time. They dogfood the harness and are shipped first.

### A1 · `hm-error-handler`
- **Does**: wraps any tool/agent call with structured error capture (stack + trace-id + tool + payment status + agent identity); on failure, feeds the raw traceback back to the agent as input to force **recursive self-healing**.
- **Harness**: IS the error layer. **Built** — `lib/observability/wrap.ts`.
- **Install**: `npx hypermove add hm-error-handler` · **Price**: free (harness primitive)

### A2 · `hm-output-enforcer` (NEW)
- **Does**: "enforce, don't instruct" — before the agent's output ships, runs a verify-gate (linters / test suite / JSON-schema / domain checks like "invoice sum == line-item total"). Fail → block + feed error back for self-heal. Optional **explained-diff review mode** (quiz the human on what changed) to keep operators active participants.
- **Harness**: the correctness layer. **NEW (T3)** — extends `lib/sentinel`.
- **Install**: `npx hypermove add hm-output-enforcer` · **Price**: free (harness primitive)

### A3 · `hm-doc-extract` (NEW)
- **Does**: parse PDF/image/Office → auto-generate an extraction schema (or use a provided one) → return structured data → math-validate (invoice sums, totals). Classifies docs (invoice/receipt/contract).
- **Harness**: the extraction layer. **NEW (T4)** — wraps Upstage Document Parser.
- **Install**: `npx hypermove add hm-doc-extract` · **Price**: $0.02/page (Upstage pass-through + rake)

### A4 · `hm-local-mcp`
- **Does**: spins up a **private, sandboxed local FastMCP server** so sensitive documents/data never leave the premises — the privacy substrate for regulated verticals (clinics, law, real estate).
- **Harness**: the privacy/isolation layer. **NEW (T4 companion)** — FastMCP 3.0 local + Skills provider.
- **Install**: `npx hypermove add hm-local-mcp` · **Price**: free (self-hosted) / $49/mo managed

### A5 · `hm-inference-router`
- **Does**: routes simple queries to 99%-cheaper open models (DeepSeek V4 ~$0.14/M) and hard ones to frontier models; reports the token-bill reduction live.
- **Harness**: the cost layer (composes Sentinel cost caps). **NEW** — LiteLLM/DeepSeek wrapper.
- **Install**: `npx hypermove add hm-inference-router` · **Price**: 5% of savings, or $19/mo flat

### A6 · `hm-search-harness`
- **Does**: goal-framing prompt intervention — forces the agent to "write one sentence describing what you want to find" before searching, then runs parallel search → cuts RAG "caveman-query" token usage ~95%.
- **Harness**: the retrieval layer. **NEW** — Mixedbread goal-framing pattern.
- **Install**: `npx hypermove add hm-search-harness` · **Price**: $0.001/query

---

## Section B — 6 business-model skills (the $3K/Day playbook, productized)

Each composes harness primitives + adds a domain-specific runbook. These are the sellable products; the $3,000 setup fee in the playbook becomes a productized skill deployment.

### B1 · `hm-digital-sdr` — "Digital SDR in a Box"
- **Does**: outbound outreach agent — scrapes, enriches contacts, drafts personalized outreach; bound to a strict **$20/day spend cap**.
- **Composes**: `hm-inference-router` (cheap enrichment) + `hm-output-enforcer` (no hallucinated contacts) + Sentinel `maxSpendPerDay:20` + n-payment (ClawUp-style spend limit).
- **GTM**: mid-market B2B agencies; $3,000 zero-risk setup on a duplicate sandbox branch; live eval scraping+enriching+drafting in real time.
- **Price**: $3,000 setup + per-run · **Harness**: error + output-enforce + cost-cap + guard

### B2 · `hm-inference-router` (pro) — "Smart Inference Router"
- **Does**: production middleware that compresses a client's DB search + support loops, cutting token bills 70%+; payable only after a live run proves the reduction.
- **Composes**: A5 + `hm-observability` (prove the savings).
- **GTM**: scaling AI agencies bottlenecked by API costs; $3,000 integration, payable on a 70%+ live token-bill cut.
- **Price**: $3,000 integration (outcome-gated) · **Harness**: error + cost + observability

### B3 · `hm-oracle-gap-search` — "Oracle-Gap Search Harness"
- **Does**: kills RAG context-bloat by combining Mixedbread goal-framing with parallel search — slashes token usage ~95%.
- **Composes**: `hm-search-harness` (A6) + `hm-output-enforcer` (relevant results only).
- **GTM**: tech startups running heavy doc-search/support loops; $3,000 integration, payable on a live 70%+ token reduction.
- **Price**: $3,000 integration (outcome-gated) · **Harness**: search + output-enforce

### B4 · `hm-sentinel-precommit` — "Sentinel pre-commit hook + Cognitive Debt Sentry"
- **Does**: intercepts an agent's coding session with a **Git pre-commit verification hook** — runs linters + test suites; on failure, feeds the raw traceback back to the agent for recursive self-heal; blocks `--no-verify` bypass; adds explained-diff quizzes to keep devs engaged.
- **Composes**: `hm-output-enforcer` (T3) + Sentinel + `hm-error-handler`.
- **GTM**: fast-growing software cos scaling agent swarms with "vibe-coding anxiety"; $3,000 setup to integrate quality gates into their dev branch.
- **Price**: $3,000 setup + $99/mo · **Harness**: output-enforce + policy + error

### B5 · `hm-ap-desk-parser` — "AP Desk Parser + Privacy-First Local MCP"
- **Does**: a completely offline, local-only accounts-payable desk — parses multi-column invoice PDFs → validated CSV in <60s, **zero data leaving the premises**; python-validates invoice sums before saving.
- **Composes**: `hm-doc-extract` (A3, Upstage) + `hm-local-mcp` (A4, privacy) + `hm-output-enforcer` (math-check invoice sums).
- **GTM**: local professional offices (real estate, clinics, law) drowning in manual data entry; $3,000 setup for an offline AP desk.
- **Price**: $3,000 setup + $0.02/page · **Harness**: doc-extract + local-mcp + output-enforce

### B6 · `hm-brand-ad-studio` — "YC-Style Brand & Ad-Creative Studio"
- **Does**: automated design workspace — WebGL shaders for dynamic rendering + a Playwright headless browser running a 4-second perfect-loop screen recording → seamless social-media video ads on an automated calendar loop.
- **Composes**: `hm-output-enforcer` (pixel-perfect loop verification) + Sentinel (cost cap) + n-payment.
- **GTM**: consumer startups with active Meta ad budgets; $3,000 setup for a cost-controlled ad-creation factory.
- **Price**: $3,000 setup + per-render · **Harness**: output-enforce + policy + error

---

## The catalog at a glance

| Skill | Section | Composes | New build? | Price |
|---|---|---|---|---|
| hm-error-handler | primitive | — | shipped (observability) | free |
| hm-output-enforcer | primitive | sentinel | **T3 new** | free |
| hm-doc-extract | primitive | Upstage | **T4 new** | $0.02/page |
| hm-local-mcp | primitive | FastMCP local | **T4 new** | free / $49/mo |
| hm-inference-router | primitive | LiteLLM/DeepSeek | new | 5% savings / $19/mo |
| hm-search-harness | primitive | Mixedbread | new | $0.001/query |
| hm-digital-sdr | business | router + enforcer + cost-cap | compose | $3,000 + per-run |
| hm-inference-router (pro) | business | router + observability | compose | $3,000 outcome-gated |
| hm-oracle-gap-search | business | search + enforcer | compose | $3,000 outcome-gated |
| hm-sentinel-precommit | business | enforcer + policy + error | compose | $3,000 + $99/mo |
| hm-ap-desk-parser | business | doc-extract + local-mcp + enforcer | compose | $3,000 + $0.02/page |
| hm-brand-ad-studio | business | enforcer + policy | compose | $3,000 + per-render |

**Ship order**: the 6 harness-primitive skills first (they dogfood the harness runtime and are mostly built), then the 6 business-model skills (which compose the primitives + add runbooks). Every business-model skill is a $3,000-setup product — the tools page is literally the $3K/Day playbook made installable and monetizable.
