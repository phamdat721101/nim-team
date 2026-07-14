# 01 — Sub-PRDs (A · B · C) — execution-ready specs

> Specs only. Reference the shipped `hypermove-app` modules; do not modify them here. Behind `FEATURE_XRPL_SKILLS=false` + sub-flags.

---

## PRD-A — `xrpl-search` (FREE tier)

**Goal**: an agent/builder calls one MCP tool and gets the latest XRPL resources to build a product — no Exa cost, funnel to Pro.

**MCP tool contract**
```jsonc
{
  "name": "xrpl_search",
  "description": "Search the latest XRPL developer resources (docs, XLS standards, XRPLF repos, Ripple insights) to build products.",
  "inputSchema": {
    "type": "object", "required": ["query"],
    "properties": {
      "query": { "type": "string" },
      "sourceTypes": { "type": "array", "items": { "enum": ["docs","xls","github","blog","insights"] } },
      "limit": { "type": "integer", "default": 8, "maximum": 15 }
    }
  }
}
// response
{ "results": [ { "title": string, "url": string, "snippet": string,
                 "source_type": "docs|xls|github|blog|insights", "date": string|null } ],
  "tier": "free", "remaining_free_today": number }
```

**Implementation (reuse-first)**
- Route through shipped `src/lib/mcp/search.ts` + `providers/router.ts` (lexical) + optional `vector-store.ts` (pgvector semantic re-rank).
- **New**: `src/lib/mcp/xrpl-sources.ts` — curated allowlist:
  `xrpl.org/docs` · `xls.xrpl.org` · `github.com/XRPLF` · `xrpl.org/blog` · `ripple.com/insights` · `dev.flare.network/fxrp` · `docs.t54.ai`.
- **Tier gating**: existing `rate-limit.ts` (WorkOS-authed) — **10 free queries / 24h** (existing counter; no change). Zero Exa cost (lexical/local index only).
- **Harness**: observability trace only (read-only, low-risk).

**Acceptance**
- Returns ≥5 ranked results from ≥2 allowlisted sources for a builder query (e.g., "issue MPT with clawback").
- 11th query in 24h (unauthed-over-limit) → returns `tier:"free"` upsell payload pointing to Pro.
- 0 Exa API calls made by this tool (verified in observability).

---

## PRD-B — `xrpl-research-pro` (PAID tier, Exa-powered)

**Goal**: deep, web-wide, freshness-ranked XRPL research an agent can act on — synthesized + structured.

**MCP tool contract**
```jsonc
{
  "name": "xrpl_research_pro",
  "description": "Deep XRPL research: web-wide neural search + synthesis + structured findings, freshness-ranked. Pro tier.",
  "inputSchema": {
    "type": "object", "required": ["query"],
    "properties": {
      "query": { "type": "string" },
      "since": { "type": "string", "description": "ISO date — freshness floor for 'latest'" },
      "depth": { "enum": ["fast","deep-lite","deep"], "default": "deep-lite" },   // 'deep-reasoning' gated separately
      "category": { "enum": ["research paper","news","docs","any"], "default": "any" }
    }
  }
}
```

**Exa call (grounded on exa.ai/docs)**
```ts
// src/lib/mcp/providers/exa.ts  (NEW — wraps exa-js)
exa.search(query, {
  type: depth,                         // default 'deep-lite'; 'deep-reasoning' requires FEATURE_XRPL_DEEP_REASONING
  category: category === 'any' ? undefined : category,
  startPublishedDate: since,           // freshness filter
  contents: { highlights: true, summary: true },
  output_schema: XRPL_RESEARCH_SCHEMA  // structured JSON below
})
```

**`output_schema` (structured, harness-verifiable)**
```jsonc
{ "type":"object", "required":["summary","resources"],
  "properties": {
    "summary": { "type":"string" },
    "key_findings": { "type":"array","items":{"type":"string"} },
    "resources": { "type":"array","items":{ "type":"object",
      "required":["title","url"],
      "properties": { "title":{"type":"string"}, "url":{"type":"string"},
        "highlight":{"type":"string"}, "date":{"type":"string"},
        "relevance":{"type":"number"} } } } } }
```

**Harness wiring (shipped libs)**
- `output-enforcer` → validate the response against `output_schema`; on fail, one self-heal retry, else structured error (never ship malformed).
- `sentinel` → enforce Pro monthly cap (§ PRD-C) + block `deep-reasoning` unless flagged.
- `observability` → trace query, depth, Exa cost estimate, cache hit/miss.
- `cache` → pgvector + `cache.ts`, **TTL 24h** (safe default pending Exa ToS caching clause; §00 residual item).

**Gating**: requires an active 30-day Pro entitlement (PRD-C). No entitlement → 402 (PRD-C flow).

**Acceptance**
- With a valid entitlement, returns schema-valid `{summary, resources[]}` with ≥5 resources, freshness-filtered when `since` set.
- Without entitlement → 402 payment-required (PRD-C envelope), tool NOT executed (no Exa cost).
- `deep-reasoning` requested without `FEATURE_XRPL_DEEP_REASONING` → rejected by sentinel.
- Monthly cap reached → 402/quota-exceeded with re-up or v1.1 overage message.

---

## PRD-C — $5/mo RLUSD/x402 paywall + 30-day entitlement

**Goal**: reconcile per-call x402 with a monthly package — one $5 RLUSD payment → 30-day Pro unlock.

**Payment envelope (n-payment, shipped)**
- Uses `n-payment` `adapters/rlusd-exact.ts` + `xrpl/x402-scheme.ts` via HyperMove `mcp/npayment-rails.ts`.
- 402 response carries x402 envelope: **amount = 5 USD-equiv in RLUSD on XRPL**, `payTo` = HyperMove XRPL treasury, memo = `hm-pro:{userId}`.

**Entitlement data model** (new record; extend `paywall.ts` from per-call → time-boxed)
```
pro_entitlement {
  user_id            (WorkOS identity)         PK
  wallet             (paying XRPL address)
  tier               'xrpl-pro'
  started_at         timestamptz
  expires_at         timestamptz  (started_at + 30d)
  payment_tx         (XRPL tx hash — RLUSD settlement proof)
  monthly_query_cap  int  default 200
  queries_used       int  default 0
  cap_reset_at       timestamptz
}
```

**Flow**
1. `xrpl_research_pro` called without active entitlement → paywall returns **402** + RLUSD x402 envelope.
2. Agent/user pays 5 RLUSD (one x402 payment) → n-payment verifies XRPL settlement (`payment_tx`).
3. HyperMove mints `pro_entitlement` (`expires_at = now + 30d`, `queries_used = 0`).
4. Subsequent Pro calls: check `now < expires_at` AND `queries_used < monthly_query_cap` → allow + increment; else 402 (re-up) or quota-exceeded.
5. Expiry → 402 again → re-up with another 5 RLUSD payment.

**Quota** (extend `rate-limit.ts`): per-entitlement `queries_used` counter, cap 200/mo (v1). v1.1: beyond cap → per-call x402 RLUSD micropayment via `paidTool` (metered overage).

**Alternate method**: BTC-on-GOAT (`payment-config.ts`) stays available; RLUSD/x402 is the XRPL-tier default. `UpgradeModal` shows both.

**Acceptance**
- 402 → pay 5 RLUSD on XRPL testnet → `pro_entitlement` minted with correct `expires_at` + `payment_tx`.
- Pro tool allowed within window + under cap; blocked (402) at expiry or cap.
- Idempotent: replaying the same `payment_tx` does not mint a second entitlement.
- Margin: at cap (200 × deep-lite $0.012) Exa cost ≤ $2.40 vs $5 → margin ≥ 52% worst case; ≥86% at Search tier.

---

## Feature flags (new sub-flags, pattern per `platform-flag.ts`)
- `FEATURE_XRPL_SKILLS` (master) · `FEATURE_XRPL_SEARCH` · `FEATURE_XRPL_RESEARCH_PRO` · `FEATURE_RLUSD_X402_PRO` · `FEATURE_XRPL_DEEP_REASONING` (default false). Master off → byte-identical current behavior.
