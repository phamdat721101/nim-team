# 04 — `openx-memory-skill` v0.1 · Product Spec + Pricing

## What it is, in one sentence

**`openx-memory-skill`** is an Anthropic Agent Skill (MIT) that turns any Obsidian vault, Notion workspace, or markdown folder into a paid-per-query MemWalBrain published on `api.openx.so/v3/memory/marketplace`, with the seller earning USDC on every agent query through the 7 sui-memory MCP tools — installed with one command into 8 agent hosts (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory Droid).

## Repository layout (ships today at H+4)

```
openx-memory-skill/                          ← new MIT GitHub repo
├── README.md                                 hero animation + 1-line install + 3-step quickstart
├── LICENSE                                   MIT
├── package.json                              "openx-memory-skill" workspace package
├── bin/openx-memory-skill                    shell wrapper (forked from brain-skill/bin)
├── setup                                     auto-detects 8 hosts + drops SKILL.md
├── templates/
│   ├── SKILL.md                              Anthropic-format skill manifest
│   └── README.md                             knowledge folder README template
├── scripts/setup.mjs                         host detection + symlink installer (forked from brain-skill)
├── packages/
│   ├── core/                                 wiki synthesis engine + MCP tool wiring
│   │   └── src/
│   │       ├── ingest.ts                     wraps brain-skill ingest
│   │       ├── synthesize.ts                 generates wiki/{sources,concepts,entities,comparisons,notes}
│   │       ├── publish.ts                    calls `openx_memwal_publish` MCP tool on api.openx.so/mcp
│   │       ├── query.ts                      calls `memwal_marketplace_query` MCP tool with x402 payment
│   │       ├── remember.ts                   calls `memwal_remember` MCP tool
│   │       ├── recall.ts                     calls `memwal_recall` MCP tool
│   │       └── para.ts                       PARA-method namespace mapping
│   └── cli/                                  CLI wrapper for the core
└── examples/
    ├── obsidian-vault/                       sample input: Obsidian vault with 200 notes
    ├── single-pdf/                           sample input: 1 PDF
    └── youtube-playlist/                     sample input: 10 YouTube videos as a knowledge base
```

**Net new code ~600 LOC** (most of the setup script + ingest layer is forked verbatim from brain-skill; the new logic is 7 MCP tool wrappers + PARA mapping + synthesize.ts).

## The SKILL.md (Anthropic-format manifest)

```markdown
---
name: openx-memory-skill
description: |
  Turn any folder of markdown notes (Obsidian, Notion export, plain markdown)
  into a paid-per-query MemWalBrain on the on-chain memory marketplace at
  api.openx.so. Settle in USDC. Earn from agent queries.
  
  Use this skill when:
  - User says "publish my notes / vault / wiki to the memory marketplace"
  - User says "query the marketplace for X" (paid; settles in USDC)
  - User says "what did I save about Y" (free; reads local + MemWal L4 recall)
  - User says "remember / save this conversation" (free; writes MemWal L1/L2/L3)
  - User says "reflect on my recent work" (free; reads MemWal L5)
  
  Composes with:
  - brain-skill (for ingest of URLs/PDFs/YouTube into local knowledge folder)
  - payment-skill (for x402 USDC settlement on paid queries)
---

# openx-memory-skill

## How to use

### Step 1 — Ingest into local knowledge folder
Use brain-skill to ingest URLs, PDFs, YouTube videos, Obsidian vault into
`./knowledge/` first. (If brain-skill not installed, install it via
`npx github:phamdat721701/brain-skill setup`.)

### Step 2 — Synthesize wiki layer
Run `~/.openx-memory-skill/bin/openx-memory-skill synthesize ./knowledge ./wiki`
to generate `wiki/{index.yaml, sources/, concepts/, entities/, comparisons/, notes/}`
from the raw chunks. Uses Bedrock Claude (or local LLM fallback) for
extraction.

### Step 3 — Publish to marketplace
Run `~/.openx-memory-skill/bin/openx-memory-skill publish ./wiki --price 0.05`
to register the wiki as a MemWalBrain on api.openx.so/v3/memory/marketplace.
Returns a MemWalBrain ID, marketplace URL, and the agent-facing endpoint.

### Step 4 — Earn
Every time an AI agent calls memwal_marketplace_query against your brain ID
on api.openx.so/mcp, USDC settles to your Sui wallet automatically (95% to
you, 5% to platform — volume-dialed down to 2% above $1K/mo).

### Step 5 — Query other brains
Other sellers publish their brains too. Use the marketplace as the buyer:
- `marketplace_list` — browse available brains (free)
- `marketplace_query brain-id "your question"` — paid via x402 USDC

## MCP tools exposed (all paid tools route through n-payment x402 adapter)

| Tool name | Cost | Calls |
|---|---|---|
| `memwal_marketplace_list` | free | `GET api.openx.so/v3/memory/marketplace` |
| `memwal_marketplace_query` | $0.001-$5/call set by seller | `POST api.openx.so/v3/memory/brain/:id/query` with x402 USDC |
| `memwal_remember` | free | Write to L1/L2/L3 in your own namespace |
| `memwal_recall` | free | Read L4 warm context |
| `memwal_analyze` | free | Run analyze operation |
| `memwal_restore` | free | Restore operation |
| `openx_memwal_publish` | free | Publish a wiki as new MemWalBrain |

## Install

```bash
npx github:phamdat721701/openx-memory-skill setup
```

That drops the skill into your agent host(s) and adds api.openx.so/mcp as the
MCP server. Restart your agent and ask: _"publish my Obsidian vault to the
memory marketplace"_.
```

## Pricing tiers (seller controls)

| Tier | Per-query cost | Buyer comfort | Use case |
|---|---:|---|---|
| **Free preview** | $0.000 | Anyone can hit | Lead-magnet brains; published as marketing |
| **Micro** | $0.001 - $0.01 | Even GPT-4o-mini agents at scale | High-volume Q&A bots; FAQ memory |
| **Standard** | $0.05 - $0.10 | Mid-size agents | Personal research wikis; agent-engineering notes |
| **Pro** | $0.25 - $1.00 | Expert agents + corporate buyers | Domain expert wikis; legal/finance/healthcare PKM |
| **Enterprise** | $5.00 - $50.00 | Compliance-mandated | Audit-trail-required, TEE-attested research |

**Comparison to Mem0 / Zep (the SaaS competitors):**
- Mem0 Pro: $249/mo flat. At 100K queries/mo that's $0.00249 per query (cheaper per query but **vendor-locked**).
- Zep: $25 / 10,000 credits = $0.0025/credit. Credit = ~1 retrieval. Vendor-locked.
- **openx-memory-skill at $0.001/query**: same per-query economics as Mem0/Zep but **the seller earns 95% of the revenue, fully on-chain, MIT, portable, verifiable**.

**The fundamental shift:** Mem0/Zep are vendors who own the memory and charge the buyer. openx-memory-skill flips it: **the user owns the memory and earns from agent queries**.

## Hero use case (the Substack demo)

```
1. User has 5,000-note Obsidian vault on AI engineering research.
2. `npx github:phamdat721701/openx-memory-skill setup`
3. `openx-memory-skill ingest ~/obsidian-vault` (uses brain-skill underneath; takes 2 min)
4. `openx-memory-skill synthesize ./knowledge ./wiki` (LLM extracts concepts/entities/comparisons; takes 5 min via Bedrock)
5. `openx-memory-skill publish ./wiki --price 0.05` 
   → returns: "Published MemWalBrain 0xabc...123 at 
      https://openx.so/memory/0xabc...123. 
      Agents can query at api.openx.so/mcp tool memwal_marketplace_query 
      brain-id=0xabc...123. 
      You earn 95% of $0.05 per query = $0.0475 per query."
6. Demo: Paul Yushin's research agent (his AI Research OS) finds the brain 
   in marketplace, queries it 1,000 times in 24h about "agent harness 
   engineering", user earns ~$47 USDC.
```

## Why this is a 4-hour ship (not a 4-week ship)

| Component | Source | Ship effort |
|---|---|---|
| Repository structure + setup script | Fork `phamdat721701/brain-skill` 1:1, rename | 30 min |
| 8-host installer | Fork `brain-skill/scripts/setup.mjs` | 15 min |
| SKILL.md template | Write fresh from the spec above | 30 min |
| Core ingest (`ingest.ts`) | Wrap `brain-skill` core API | 20 min |
| 7 MCP tool wrappers (`publish.ts`, `query.ts`, etc.) | Each is a 20-line HTTP wrapper around `api.openx.so/mcp` | 90 min total |
| Synthesize.ts (the V3 wiki synthesis) | LLM extraction of concepts/entities/comparisons from `./knowledge/INDEX.md` via Bedrock Claude | 60 min |
| PARA mapping | Static map: Project → cog-l4-{agent}-{buyer}; Area → cog-l4-{agent}; etc. | 15 min |
| README + 3-step quickstart + demo gif | Adapted from brain-skill README | 30 min |
| GitHub repo creation + MIT LICENSE + push | git init + LICENSE + push | 10 min |
| **Total** | | **~4 hours** |

If H+4 misses (~25% probability per pre-mortem), `synthesize.ts` ships at H+6 stub-only (uses brain-skill INDEX.md verbatim as the wiki; defer the LLM concept extraction to v0.2).

## Why this composes (Pham's 6-product stack)

| Product | Role in openx-memory-skill |
|---|---|
| **brain-skill** | Ingest layer; npx-installable; sits underneath, wrapped |
| **sui-memory** | On-chain marketplace + 7 MCP tools + USDC settlement; **already live, no new work** |
| **n-payment** | x402 adapter under sui-memory's paid MCP tools; **already live** |
| **payment-skill** | Companion skill for the x402 receipt acquisition step |
| **OpenX (Arbitrum)** | Sister marketplace for FHE-encrypted brain custody (privacy-paranoid buyers) |
| **hypermove.dev** | Sprint 1 (Aug 1) ships memory-demo as the lighthouse paid MCP page |
| **bd-team workspace** | This research session; future case-study Substack content |
