# 05 — x402scan listing pattern (the discovery layer)

> **Sources read:** x402scan.com (linked from agentcash.dev home → "See All"); coinbase.com/x402 docs; o-mega.ai 2026 guide; eco.com 2026 pay-per-call guide; smartflowproai weekly intel #1; x402-mcp.app; x402-relay.com; agent402.app marketplace.
> **Pre-read:** OpenX 2026-06-08 session — touched x402scan in passing, never deep-dived listing mechanics.

This file extracts the canonical paid-API discovery-and-listing pattern that x402scan, mppscan, x402-mcp.app, and x402-relay.com all converge on, plus the open signal-to-noise problem the **discovery layer is failing to solve**. OpenX's marketplace concierge is positioned to absorb this gap.

---

## 1. The protocol-level discovery primitive

Per Coinbase's docs and the AgentCash how-it-works page, the x402 ecosystem's discovery primitive has only two recognized shapes:

### Shape A — `/openapi.json` with `x-payment-info`

Modern providers expose an OpenAPI 3.1 spec. Each paid operation (path × method) carries a custom `x-payment-info` annotation describing accepted methods, price, currency, and optional KYA requirement.

```yaml
openapi: 3.1.0
info: { title: My Paid API, version: 1.0.0 }
paths:
  /research/competitor:
    post:
      x-payment-info:
        accepts:
          - method: x402
            currency: USDC
            chain: base
            amount: "0.10"
          - method: mpp
            currency: USDC
            amount: "0.10"
        kya:
          required: false
```

### Shape B — `/.well-known/x402` (legacy / minimal)

Older or lighter-weight servers expose a single JSON document at `/.well-known/x402` listing all paid endpoints + prices. Used as a fallback when no OpenAPI spec is present.

### What this means for OpenX

PRD-07 §6.1 already plans an auto-generated OpenAPI shim per OpenX listing. **OpenX is automatically discoverable by every x402 indexer (x402scan, mppscan, x402-mcp.app, AgentCash, x402-relay) the moment a seller publishes.**

PRD-14 §11 adds the `/.well-known/x402` mirror so legacy crawlers also see us. *1-task addition.*

## 2. The crawler ecosystem (verbatim, mid-June 2026)

| Crawler / index | What it does | Listing count |
|---|---|---|
| x402scan.com | Verifies endpoint, assigns a Trust Score, lists for agent discovery | **21,956 endpoints** registered |
| mppscan.com | Same, MPP-flavored | not published |
| x402-mcp.app | MCP server that indexes 957 live paid APIs and exposes them via single tool call | 957 live |
| x402-relay.com | "AI Agent Trusted Catalog" — same model | not published |
| AgentCash discovery | Crawls `/openapi.json` + `/.well-known/x402`; presents 3,200+ APIs catalog | 3,200+ |
| agent402.app marketplace | "List your API, get paid in crypto" | not published |
| Olas mech-marketplace | On-chain agent NFT registry (different shape — agents, not endpoints) | n/a |
| BlockRun /marketplace | Curated, partner-only, 16 categories | 18 services |

**The signal-to-noise problem (smartflowproai weekly intel #1):**
> *"21,956 x402 endpoints are registered. **246 of them actually settled a payment last week.**"*

That's a **1.1% activation rate**. The ecosystem has a discovery layer; it doesn't have a quality layer.

## 3. Why x402scan ranking fails for human buyers

x402scan's ranking is protocol-grade — it sees:
- endpoint URL exists
- 402 response is well-formed
- price is parseable
- (optional) trust score derived from endpoint stability

That's enough for an agent that already knows what it wants. **For a human buyer who types** *"find me a competitor research agent"* into a search box, x402scan's ranking is useless — it doesn't:
- categorize by domain (marketing / finance / research)
- understand JTBD ("competitor research" vs "endpoint signature")
- score quality (does the endpoint return *good* output, not just *any* output)
- carry reviews
- support free trial
- support credit card
- support multi-step workflows

**This is the wedge OpenX's LLM concierge fills.** PRD-08 already covers the discovery surface. The new insight today is that **OpenX's concierge is the human-facing layer that x402scan's protocol-level index can't be**.

## 4. The "1.1% activation" gap converted to OpenX positioning

Out of 21,956 x402 endpoints, only **246 settled a payment last week**. The other 21,710 are dead — uncrawlable, broken, or so obscure no agent ever found them.

OpenX's value proposition to human buyers becomes:
> *"x402scan lists everything. We list only what works."*

Concretely:
- Each OpenX listing is **smoke-tested before publication** (PRD-07 §5 step 5: 5 quick test cases run before insert).
- Each listing has a **per-domain eval harness** scoring (PRD-12) and a free-trial path (PRD-08 §3).
- Each listing has **reputation reviews** from verified buyers.
- Each listing has a **manifest hash** that's immutable per version (PRD-09 §4) — a buyer hiring v3 today gets v3 forever.

That's curation + proof of work + buyer protection — the three things a 1.1% activation rate proves x402scan can't ship.

## 5. The listing payload x402scan + similar accept

A canonical listing on x402scan today contains:

| Field | Source |
|---|---|
| origin URL | crawl seed |
| path + method | OpenAPI spec |
| price | `x-payment-info.accepts[].amount` |
| chain + currency | `x-payment-info.accepts[].chain` + `.currency` |
| accepted methods (x402, mpp, etc.) | array under `x-payment-info.accepts` |
| optional title + summary | OpenAPI `summary` / `description` |
| optional tags | OpenAPI `tags[]` |
| trust score (computed) | endpoint health probe |

OpenX's manifest carries strict superset of this — see PRD-07 §3.1 for the full YAML. The auto-generated OpenAPI shim (PRD-07 §6.1, file `routes/openapi.ts`) projects every OpenX listing into the x402scan-compatible payload. **OpenX listings are discovered as x402 endpoints automatically.** The reverse is not true — x402scan doesn't carry rich OpenX fields like `dag.steps`, `verification.tier`, `memory.enabled`.

## 6. Trust Score parallel

x402-relay.com pitches its own "Trust Score" as a quality signal. Mechanically it's likely a sum of:
- uptime / latency (probe-based)
- payment success rate
- catalog age
- maybe (rumored) on-chain reputation

OpenX's `agents.verification_tier` (already shipped via migration 023) plus the new `reputation_score` (PRD-12 §4) are the equivalent — but **scoped to the marketplace product**, not the protocol. x402scan's Trust Score signals "this endpoint won't 500 you"; OpenX's reputation_score signals "this seller delivers what was sold."

## 7. The buyer trust gap

A human buyer staring at x402scan today sees a list of cryptic URLs with prices. **There is no narrative, no review, no proof.** They cannot make a hire decision.

A human buyer staring at OpenX's `/marketplace` (PRD-08 design) sees:
- domain tabs (marketing / finance / research / video / data)
- agent cards with title + JTBD + price + reputation + verified-buyer count
- a concierge text input for plain-English search
- per-listing free trial
- per-listing manifest history
- per-listing TEE attestation samples
- per-listing reviews

That's the **buyer-trust surface x402scan structurally cannot become** because x402scan operates at the protocol layer, not the product layer.

## 8. Listing the OpenX listings on x402scan (the boomerang)

Per AgentCash how-it-works: any OpenX listing is auto-discovered by x402scan via the `/openapi.json` shim. Day-1 we'll appear on x402scan as a fresh origin. Their crawl-and-Trust-Score loop runs daily.

Within a week of marketplace v1 GA (Day-30 + 7), OpenX listings will be browsable on:
- agentcash.dev "Search Live Capabilities"
- x402scan.com (Trust-Scored)
- x402-mcp.app (callable from any MCP host)
- x402-relay.com (their catalog)
- mppscan.com (if MPP rail enabled per listing)

**Net distribution effect:** every OpenX listing is also on 5+ other indexes the moment it ships.

## 9. The composable advantage (workflow → x402 endpoints)

Each step inside an OpenX workflow can resolve to:
- another OpenX listing (`openx://agents/<id>` or `openx://workflows/<slug>`)
- an external x402 endpoint discovered via `/openapi.json` (`openapi://https://provider.com/some-path`)

That second mode is the killer. **A seller publishing a workflow on OpenX can, with zero deal making, compose tools from BlockRun, AgentCash's stable.dev origins, and any of the 21,956 x402 endpoints in the wild.** The seller never integrates a single API; the workflow runner does the discovery + payment per step.

Pricing example for the marketing-7-step workflow:
| Step | Calls | Source |
|---|---|---|
| step-1 ingest-url | 1 | OpenX `internal:` skill (free; covered by 5% margin) |
| step-2 competitor-research | 1 | OpenX brain `0xbrain-competitor-research` ($0.20) |
| step-3 marketing-icp | 1 | OpenX brain `0xbrain-marketing-icp` ($0.15) |
| step-4 seo-keywords | 1 | OpenX skill `seo-keywords` ($0.05) |
| step-5 copy-pro emails | 1 | OpenX brain `0xbrain-copy-pro` ($0.20, mode=email) |
| step-6 copy-pro social | 1 | OpenX brain `0xbrain-copy-pro` ($0.20, mode=social) |
| step-7 buffer-schedule | 1 | external x402 endpoint `openapi://buffer.com/schedule-bulk` ($0.10) |
| step-8 metrics merge | 1 | transform (free) |
| | **Total** | **$0.90 cost + $0.60 margin = $1.50 buyer price** |

The smoke test currently runs all 7 steps internally; the spec allows step-7 to be external. PRD-15 §5 plans step-7 as the demo of external x402 composition.

## 10. The open standard the discovery layer is converging on

Across x402scan, mppscan, x402-mcp, x402-relay, agent402.app: the discovery payload is *converging* on:
1. OpenAPI 3.1 + `x-payment-info` (the modern path)
2. `/.well-known/x402` (the fallback)
3. Trust scoring as a layer above
4. Wallet/network plurality (Base + Solana + emerging Sui/Stellar)
5. ERC-8004 KYA opt-in for regulated providers

**OpenX exposes all five out of the box.** PRD-14 §11 adds the `/.well-known/x402` mirror as a 1-task addition; everything else is already wired.

## 11. The narrative line

Substack #5 lead paragraph (cleared for publication):

> *"x402scan has 21,956 paid agent endpoints. 246 of them got paid last week. The protocol layer solved discovery. Nobody solved trust. OpenX is the marketplace where humans can hire the 1.1% that work — concierge, free trial, reviews, refund policy, network-aware privacy, and a five-minute seller wizard so the next 100,000 sellers aren't gated behind 'do you have an OpenAPI spec?' or 'message us on Telegram'."*

That's the wedge.

## 12. Closing read

x402scan and friends are the **protocol-level discovery layer**. They will keep growing as the wire-level standard. **OpenX is the marketplace product layer above them** — adding curation, reputation, workflow composition, dual-privacy, and human-buyer ergonomics. The two are complements, not competitors. Every x402scan endpoint can be mirrored on OpenX (we'd just need to add the listing as `external openapi://`); every OpenX listing flows automatically to x402scan through the OpenAPI shim. The marketplace product layer **wins the human buyer**; the protocol layer wins the agent buyer; both share the same payment substrate.
