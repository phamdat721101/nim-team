# 05 — Gstack 15-frame on the 5 candidate designs

**Date:** 2026-06-12  ·  **Method:** Garry Tan canonical 15-frame applied per-design  ·  **Output:** scored matrix + locked top 4 anchors (P3 = top 45/45)

## The 5 candidate designs brainstormed

| ID | Design | One-liner |
|---|---|---|
| **D1** | Generic MCP generator (no Web3 ecosystem) | A FastMCP-class TS framework with our 8 token-cost optimizations baked in; no XRPL/Flare bundling |
| **D2** | XRPL-only MCP generator | XRPL stdlib + x402 paid tools + token-cost defaults; no Flare |
| **D3** | **XRPL + Flare MCP generator with Web MCP companion** (the locked design) | Full bundle: 8 optimizations + xrpl-builder + Flare lib + Web MCP emitter + x402 wiring |
| **D4** | XRPL + Flare hosted SaaS (gen-on-cloud, not local CLI) | Browser-based wizard, hosted server runtime, $/seat pricing |
| **D5** | XRPL + Flare MCP **proxy** (not generator) | Single hosted endpoint that proxies any project's API behind a token-cost-optimized MCP layer |

3 designs were dropped before formal scoring:
- ❌ D6 — "MCP browser extension" — Chrome's Tool Inspector already exists; we'd be duplicating
- ❌ D7 — "Sui + Solana + Cosmos generator" — too broad, dilutes the ecosystem-specialist moat
- ❌ D8 — "MCP migration tool from REST to MCP" — interesting but distracts from the agent-ready primitive

## Frame-by-frame scoring (max 3/3 per frame; F13 omitted = no token)

### F1 — Cash flow > narrative

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Generic framework competes with FastMCP/Cloudflare McpAgent on price = $0; revenue thin |
| D2 | 2/3 | XRPL-only narrows TAM; Wave 9 grant is realistic but small ($25K) |
| D3 | 3/3 | XRPL + Flare double-grant path ($25K + $25K) + reference-deploy paid-MCP fees + enterprise pilot |
| D4 | 2/3 | Hosted SaaS = recurring revenue but heavy infra cost; lacks our scrappy advantage |
| D5 | 2/3 | Proxy hosted = recurring but we'd compete with Cloudflare directly |

### F2 — Convergence

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All 5 ride the same 5-wave convergence: Web MCP (Chrome 146) + token-cost crisis + 13K MCP servers + XRPL Starter Kit + Flare gap |

### F3 — Asymmetric "only X"

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | "Only generator with token-cost defaults" — true but copyable in a week |
| D2 | 2/3 | "Only XRPL generator with x402" — true but XRPL-only narrows |
| D3 | 3/3 | "Only generator bundling XRPL + Flare + x402 + token-cost + Web MCP" — empty space, structurally hardest to fork |
| D4 | 2/3 | Hosted SaaS imitable by any AI-tools company |
| D5 | 2/3 | Proxy imitable by Cloudflare in 2 weeks |

### F4 — Leader in growing space

| Design | Score | Rationale |
|---|---|---|
| D1 | 3/3 | Generic MCP space is huge but crowded |
| D2 | 2/3 | XRPL MCP space small; we'd already be a leader |
| D3 | 3/3 | XRPL + Flare both growing; first-mover lead in both |
| D4 | 2/3 | SaaS space crowded |
| D5 | 2/3 | Proxy space sparse but Cloudflare's natural turf |

### F5 — Anti-establishment

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | Community-led generator vs FastMCP / Cloudflare incumbents — Anthropic SDK is the establishment; we're the ecosystem-specialized challenger |

### F6 — Reflexive loop

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Generated servers cite our SDK; no XRPL/Flare reciprocity |
| D2 | 3/3 | Each XRPL MCP cites xrpl-builder + n-payment + payment-skill |
| D3 | 3/3 | Each MCP cites all 4 of our properties + our skill registry |
| D4 | 2/3 | SaaS — users don't host the code, can't easily cite |
| D5 | 2/3 | Proxy — same problem |

### F7 — Burden of proof inverted

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | "Show me a token-cost-default MCP framework" — empty but easily filled |
| D2 | 2/3 | "Show me an XRPL MCP generator with x402" — empty |
| D3 | 3/3 | "Show me a generator that bundles XRPL + Flare + x402 + token-cost + Web MCP" — totally empty |
| D4 | 2/3 | "Show me hosted MCP generator SaaS" — Cloudflare is already there |
| D5 | 2/3 | Same |

### F8 — Tail optionality

| Design | Score | Rationale |
|---|---|---|
| D1 | 3/3 | If MCP becomes API gateway standard, generic generator wins broadly |
| D2 | 2/3 | XRPL-only caps tail |
| D3 | 3/3 | Tail = "generator becomes default install for any Web3 project shipping MCP" — recurrent yield |
| D4 | 3/3 | SaaS — strongest if we win, weakest if we lose |
| D5 | 2/3 | Proxy — niche |

### F9 — Structural forcing

| Design | Score | Rationale |
|---|---|---|
| D1-D3 | 3/3 | Token-cost economics force every Fortune 500 MCP deployment to optimize → demand for generators with optimizations baked in |
| D4 | 2/3 | SaaS forces hosting choice on user — not always desirable |
| D5 | 2/3 | Proxy forces traffic routing — privacy concern |

### F10 — Convenience moat

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | One-command but generic — easy to switch |
| D2 | 2/3 | One-command + XRPL — sticky for XRPL projects |
| D3 | 3/3 | Once a project's manifest lives in our schema, switching cost grows; covers both ecosystems |
| D4 | 3/3 | Hosted SaaS is convenient by definition |
| D5 | 3/3 | Proxy convenient — same |

### F11 — Composability

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Composes with FastMCP/Cloudflare; no Web3-specific composition |
| D2 | 3/3 | Composes with xrpl-builder + n-payment + payment-skill |
| D3 | 3/3 | Adds Flare composition + Web MCP — complete stack |
| D4 | 2/3 | SaaS less composable |
| D5 | 2/3 | Proxy less composable |

### F12 — Contrarian-defensible

| Design | Score | Rationale |
|---|---|---|
| D1 | 2/3 | Generic is forkable; defensibility = community + brand only |
| D2 | 2/3 | XRPL-only — Roman Thpt or Tequ could ship a competing one |
| D3 | 3/3 | Bundle of 4 stdlibs + Web MCP companion + 8 optimizations is structurally harder to fork at speed |
| D4 | 2/3 | SaaS defensibility = capital |
| D5 | 2/3 | Proxy defensibility = traffic |

### F14 — Rebalancing

| Design | Score | Rationale |
|---|---|---|
| D1-D5 | 3/3 | All 5 fail-forward — if one chunk slips, others continue |

### F15 — Anti-establishment OSS

| Design | Score | Rationale |
|---|---|---|
| D1, D2, D3, D5 | 3/3 | All MIT, all OSS |
| D4 | 2/3 | Hosted SaaS limits OSS surface |

## Aggregate scoring

| Design | F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 | F9 | F10 | F11 | F12 | F14 | F15 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 generic generator | 2 | 3 | 2 | 3 | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 2 | 3 | 3 | **35/45** |
| D2 XRPL-only | 2 | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 3 | 2 | 3 | 2 | 3 | 3 | **35/45** |
| **D3 XRPL + Flare + Web MCP** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **3** | **42/45** |
| D4 hosted SaaS | 2 | 3 | 2 | 2 | 3 | 2 | 2 | 3 | 2 | 3 | 2 | 2 | 3 | 2 | **33/45** |
| D5 hosted proxy | 2 | 3 | 2 | 2 | 3 | 2 | 2 | 2 | 2 | 3 | 2 | 2 | 3 | 3 | **33/45** |

(F13 omitted; everything else max 3.)

**The locked design is D3 at 42/45.**

Note: each individual anchor (A1 v0.1 skill / A2 Web MCP companion / A3 reference deployments / A4 Substack + Vietnamese tutorial) was scored separately in [`00-tldr.md`](./00-tldr.md), giving:
- A1 = 44/45 (the headline product; 2 frames at 2 because narrative-leverage isn't 3)
- A2 = 42/45 
- A3 = 41/45
- A4 = 40/45
- Combined session aggregate ~43/45

D3-as-design and the 4 anchors are consistent — the design choice scores 42/45 at design level, but executing it via 4 anchors averages 43/45 because A1 + A2 are pure 3/3 on F12 contrarian-defensible while the design view weights more conservatively.

## Why D3 wins specifically over D1 + D2

Against **D1 (generic generator)**: D3 wins on F3 (asymmetric only-X) + F11 (composability) + F12 (contrarian-defensible). A generic generator is technically the right architecture for breadth, but breadth is not a defensible position when FastMCP / Cloudflare McpAgent are 2 weeks ahead of any contender. **Specialization beats breadth in Q3 2026.**

Against **D2 (XRPL-only)**: D3 wins on F4 (leader in growing space) + F8 (tail optionality) + F11. XRPL-only narrows TAM and ignores the empty-space gift Flare hands us. **Two small ecosystems beat one growing one for first-mover compounding.**

Against **D4 / D5 (hosted SaaS / proxy)**: D3 wins on F1 (cash flow), F12, F15. Hosted services force capital and ops; we're a 1-person shop with 6 products already running. **Code generation beats hosted operation for our resource profile.**

## What this commits us to in the Sep 8-15 sprint

Per the locked design D3, the sprint must produce:

| Component | Effort | Day |
|---|---|---|
| `manifest.yml` schema + zod parser | 4h | Sep 8 |
| Init wizard (`@clack/prompts`-based) | 5h | Sep 8 |
| Server template emitter | 6h | Sep 9 |
| 8 token-cost optimizations | 8h | Sep 9-10 |
| `--xrpl` stdlib mount (xrpl-builder import) | 2h | Sep 10 |
| `--flare` stdlib mount (n-payment/src/flare import) | 2h | Sep 11 |
| Audit + token-cost report | 3h | Sep 11 |
| Smoke tests | 3h | Sep 11 |
| Web MCP companion emitter | 6h | Sep 12 |
| Vercel + Cloudflare deploy templates | 3h | Sep 12 |
| Reference deploy `xrpl-mpt.phamnim.dev/mcp` | 4h | Sep 13 |
| Reference deploy `flare-fxrp.phamnim.dev/mcp` | 4h | Sep 14 |
| Substack #12 draft | 4h | Sep 14 |
| Vietnamese tutorial draft | 2h | Sep 15 |
| **Total** | **56h** | over 8 days |

(Adjusted from the 50h estimate in 00-tldr after detailed task decomposition. Avg 7h/day. Realistic for a 1-person sprint after the Sep 1-7 MPT mini-sprint completes.)

## Pessimistic / realistic / optimistic ceilings

| Scenario | Day-90 Gstack |
|---|---|
| **Pessimistic** (FastMCP ships token-cost defaults, Cloudflare ships XRPL stdlib, only Flare gap stays open) | **35/45** — drops F3, F12 |
| **Realistic** (we ship as planned; one or two community contributors fork; reciprocal Anthropic doc citation lands by Day-60) | **42/45** — confirmed |
| **Optimistic** (Flare Foundation co-markets, Roman Thpt formally adopts our generator for his XRPL MCP, FastMCP cites us as a complement, 1 enterprise pilot signed) | **45/45** — F4 and F1 also max out |

Day-180 path to optimistic 45/45:
- F4 → 3/3 once 100+ generated MCPs live in production (Day-90 target was 80)
- F1 → 3/3 once enterprise pilot ARR clears $100K
- F12 → 3/3 stays once xrpl-builder graduates as official ecosystem stdlib (separate roadmap thread)
