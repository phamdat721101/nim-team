# 2026-06-04 — MemWal × OpenX deep integration (master PRD package)

> **Topic:** OpenX
> **Date:** 2026-06-04
> **Methodology:** Gstack 15-frame + AutoResearch competitive scan + brain-skill source ingest
> **Sources:** docs.wal.app/walrus-memory + /walrus-memory/mcp/overview + /walrus-memory/mcp/how-it-works + /walrus-memory/mcp/reference + /walrus-memory/sdk/api-reference + /walrus-memory/contract/overview + /walrus-memory/relayer/overview + /walrus-memory/fundamentals/concepts/memory-space + /docs/operator-guide + github.com/MystenLabs/walrus
> **Locked sentence:** *"MemWal owns the rails. OpenX owns the meter."*

## TL;DR

MemWal (Walrus Memory) shipped as a complete, production-grade portable agent-memory product on June 3, 2026 — Sui Move contract `memwal::account` for ownership, Seal for encryption, Walrus for blob storage, Rust+TS relayer for embedding/encryption/upload, MemWal SDK + MCP package as the developer surface. **OpenX cannot rebuild this.** OpenX must layer **above** it.

The integration thesis is a single sentence: **MemWal stores the memory. OpenX prices it, bills it, attests its execution, and federates it across agents.** This package contains 8 PRDs, 1 codebase-state map, 1 Gstack 15-frame scorecard, and 1 innovative-use-case brief. They land OpenX as the *only* commercial overlay for MemWal that does not duplicate MemWal — and turn every MemWal namespace into a billable, attestable, federatable, FHE-overlayable memory product.

## Why this session

- Sui Overflow 2026 Walrus track ($70K pool, June 21) submission depends on a credible integration thesis.
- Existing OpenX 2026-06-04 cognitive-memory-marketplace session locked the tri-marketplace pivot. This session is the **technical follow-through** — it answers "exactly how does OpenX talk to MemWal?".
- MemWal MCP package shipping is the *forcing function*: OpenX must declare its own boundary or be eaten.

## Files in reading order

| # | File | Purpose |
|---|---|---|
| 00 | [README.md](./README.md) | Index (this file) |
| 01 | [01-memwal-deep-dive.md](./01-memwal-deep-dive.md) | MemWal concept + architecture + tech solution + how it works with Walrus |
| 02 | [02-openx-current-state.md](./02-openx-current-state.md) | OpenX codebase map — integration surfaces |
| 03 | [03-gstack-15-frame-scorecard.md](./03-gstack-15-frame-scorecard.md) | OpenX × MemWal Gstack score (target 44/45) |
| 04 | [04-innovative-use-cases.md](./04-innovative-use-cases.md) | Top 10 innovative use cases (with FHE × MemWal as #1) |
| 05 | [05-prd-master-memwal-integration.md](./05-prd-master-memwal-integration.md) | Master integration PRD (vision, scope, dependency graph, KPIs) |
| 06 | [06-prd-memwal-adapter-package.md](./06-prd-memwal-adapter-package.md) | `@openx/memwal-adapter` SDK package PRD |
| 07 | [07-prd-fhe-encrypted-memwal-bridge.md](./07-prd-fhe-encrypted-memwal-bridge.md) | FHE-encrypted MemWal envelope (CoFHE × MemWal) PRD |
| 08 | [08-prd-brain-marketplace-memwal-tier.md](./08-prd-brain-marketplace-memwal-tier.md) | New marketplace product PRD: MemWal-backed brains |
| 09 | [09-prd-mcp-gateway-memwal.md](./09-prd-mcp-gateway-memwal.md) | OpenX MCP gateway PRD (layered above MemWal MCP) |
| 10 | [10-prd-cognitive-memory-l1-l5-memwal.md](./10-prd-cognitive-memory-l1-l5-memwal.md) | L1→L5 cognitive memory backed by MemWal namespaces PRD |
| 11 | [11-prd-operator-delegation-and-billing.md](./11-prd-operator-delegation-and-billing.md) | Delegation + per-call billing economics PRD |
| 12 | [12-prd-go-to-market-and-launch.md](./12-prd-go-to-market-and-launch.md) | 30/60/90 GTM + Sui Overflow + Tatum hackathon plan |

## Locked positioning sentences

1. **"MemWal owns the rails. OpenX owns the meter."** — primary positioning vs MemWal team.
2. *"Walrus Memory remembers. OpenX monetizes the remembering."* — primary positioning vs market (carried over from 2026-06-04 session).
3. **"MemWal is the SQL. OpenX is the Stripe."** — for VC audiences.
4. **"Memory has an owner. Now it has a price."** — for Twitter / Substack hooks.

## Key constraints (do not violate)

| Constraint | Source | Enforcement |
|---|---|---|
| **Do not duplicate MemWal** | MCP package officially shipping | Every PRD opens with "what we do NOT build" |
| **Layer above, never inside** | Trust-boundary fact: relayer sees plaintext | OpenX adds FHE *before* relayer for premium tier; relayer is unmodified |
| **Sui-only for trustless tier** | G1–G5 isolation guarantees in OpenX README | All MemWal touchpoints behind `tier === 'trustless'` |
| **Optional peer-dep** | G4 isolation guarantee | `@mysten-incubation/memwal` stays optional dep with clear error if missing |
| **Honor MemWal rate limits** | 60 pts/min, 500 pts/hr, 1GB/account | OpenX adapter implements its own back-pressure |
| **Honor Walrus encoding** | Red Stuff, testnet-v1.50.0 | Use `@mysten/walrus` SDK; never re-implement encoding |

## Cross-references

- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui: locked tri-marketplace + L1→L5 + 6-anchor pitch.
- Prior session 2026-06-01 tatum-walrus-memwal-prds: locked Walrus + Tatum + MemWal compose v1.
- OpenX repo: `/Users/phamdat/privacy/fhe-ai-context/` — packages/sdk + packages/openx-mcp + packages/api are the three integration surfaces.
- OpenX docs: `docs/PROJECT_CONTEXT.md` (engineering snapshot), `docs/prd/PRD-A through PRD-D` (already-shipped baseline).
- MemWal source-of-truth: `https://docs.wal.app/walrus-memory` and `https://github.com/MystenLabs/walrus`.
