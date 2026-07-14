# 03 — Skill manifests (the concrete `/tools` artifacts)

> Copy-ready manifests for the HyperMove `/tools` registry. Two skills. Reference only — not installed into the app in this workspace.

---

## Skill 1 — `xrpl-search` (FREE)

### `hypermove.json`
```json
{
  "name": "xrpl-search",
  "displayName": "XRPL Search",
  "version": "0.1.0",
  "tier": "free",
  "description": "Search the latest XRPL developer resources — docs, XLS standards, XRPLF repos, Ripple insights — to build products. Free, 10 queries/24h.",
  "author": "hypermove",
  "category": "xrpl / developer-search",
  "chains": ["xrpl"],
  "rateLimit": { "freeQueriesPer24h": 10 },
  "harness": { "observability": { "traceAll": true } },
  "sources": ["xrpl.org/docs","xls.xrpl.org","github.com/XRPLF","xrpl.org/blog","ripple.com/insights","dev.flare.network/fxrp","docs.t54.ai"],
  "tools": ["xrpl_search"],
  "flag": "FEATURE_XRPL_SEARCH"
}
```

### `SKILL.md`
```markdown
---
name: xrpl-search
description: Search the latest XRPL developer resources to build products.
---
# XRPL Search
Use `xrpl_search` to find current XRPL docs, XLS standards, XRPLF repos, and Ripple
insights when building on the XRP Ledger. Free tier: 10 queries per 24h.

## Tool: xrpl_search
Input: { query, sourceTypes?, limit? }
Output: ranked { title, url, snippet, source_type, date }

## When to use
- "latest XLS lending spec", "how to issue an MPT with clawback", "XRPL x402 setup".
## Upgrade
For web-wide, synthesized, freshness-ranked research → xrpl-research-pro (Pro, $5/mo RLUSD).
```

---

## Skill 2 — `xrpl-research-pro` (PAID · Exa-powered)

### `hypermove.json`
```json
{
  "name": "xrpl-research-pro",
  "displayName": "XRPL Research Pro",
  "version": "0.1.0",
  "tier": "pro",
  "description": "Deep, web-wide, freshness-ranked XRPL research — neural search + synthesis + structured findings, powered by Exa. Unlocked by the $5/mo XRPL Pro package (paid in RLUSD via x402).",
  "author": "hypermove",
  "engine": "exa",
  "category": "xrpl / deep-research",
  "chains": ["xrpl"],
  "payment": {
    "package": "$5/month",
    "rail": "rlusd-x402",
    "settlement": "n-payment (RLUSD on XRPL)",
    "entitlement": "30-day",
    "monthlyQueryCap": 200,
    "altMethods": ["btc-on-goat"]
  },
  "exa": {
    "defaultType": "deep-lite",
    "gatedType": "deep-reasoning",
    "contents": ["highlights","summary"],
    "outputSchema": "XRPL_RESEARCH_SCHEMA",
    "freshnessParam": "startPublishedDate",
    "cacheTTL": "24h"
  },
  "harness": {
    "output-enforcer": { "gates": ["xrpl_research_pro"], "validate": "output_schema", "selfHealRetries": 1 },
    "sentinel": { "monthlyQueryCap": 200, "block": ["deep-reasoning-without-flag"] },
    "observability": { "traceAll": true, "logExaCost": true }
  },
  "tools": ["xrpl_research_pro"],
  "flags": ["FEATURE_XRPL_RESEARCH_PRO","FEATURE_RLUSD_X402_PRO","FEATURE_XRPL_DEEP_REASONING"]
}
```

### `SKILL.md`
```markdown
---
name: xrpl-research-pro
description: Deep XRPL research (Exa-powered) — web-wide, synthesized, freshness-ranked. Pro.
---
# XRPL Research Pro
Use `xrpl_research_pro` for deep XRPL research the agent can act on: web-wide neural
search + synthesis + structured findings, freshness-filtered. Powered by Exa,
harness-verified, cached 24h.

## Unlock
$5/month XRPL Pro package, paid in RLUSD on XRPL via x402 (n-payment). One payment →
30-day access + 200 research queries/mo. Re-up when it expires. (BTC-on-GOAT alt available.)

## Tool: xrpl_research_pro
Input: { query, since?, depth?='deep-lite', category?='any' }
Output: { summary, key_findings[], resources:[{ title, url, highlight, date, relevance }] }

## Notes
- Default depth deep-lite; deep-reasoning gated. Output is schema-verified before it ships.
- If unpaid → returns 402 with the RLUSD x402 payment envelope; no query runs.
```

---

## Install (one-command, per shipped `/tools` install-prompt pattern)
```
npx hypermove add xrpl-search
npx hypermove add xrpl-research-pro
# or "Add to Claude Code / Cursor / Kiro / VS Code" from hypermove.xyz/tools
```

Both discoverable via `.well-known/hypermove-skills.json` and listed at `hypermove.xyz/tools`.
