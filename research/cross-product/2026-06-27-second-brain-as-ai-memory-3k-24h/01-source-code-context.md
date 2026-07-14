# 01 — Source Code Context (what's already shipped)

## brain-skill — the ingest layer (MIT, MIT, MIT)

**Path:** `/Users/phamdat/openx/brain-skill` · **Repo:** `phamdat721701/brain-skill` · **License:** MIT.

```
brain-skill/
├── README.md                  8.6K — full install + API + ingest matrix
├── bin/brain-skill            shell wrapper invoked by agents
├── setup                      auto-detects agent hosts + drops SKILL.md per host
├── templates/SKILL.md         the canonical Anthropic Agent Skill template
├── scripts/setup.mjs          9.5K — host detection + symlink installer
├── packages/core/             ingest logic (URL/file/PDF/YouTube/sitemap/image)
└── packages/cli/              CLI wrapper for the core
```

### What it does (verbatim from README)

> *"URL? File? PDF? YouTube transcript? Sitemap? OCR'd screenshot? Pipe it through `brain-skill ingest` and you get a tidy tree of markdown files under `./knowledge/`. Claude Code, Cursor, Gemini CLI, Codex CLI, OpenCode, Kiro, Hermes, and Factory Droid all read those files via their built-in Read / Glob / Grep tools — no MCP server, no API keys, no cloud."*

### The 8 supported hosts (lines 41-50 of README)

| Agent | Skill file installed |
|---|---|
| Claude Code | `~/.claude/skills/brain-skill/SKILL.md` |
| Cursor | `~/.cursor/skills/brain-skill/SKILL.md` |
| Gemini CLI | `~/.gemini/extensions/brain-skill/{gemini-extension.json, GEMINI.md}` |
| Codex CLI | `~/.codex/skills/brain-skill/SKILL.md` |
| OpenCode | `~/.config/opencode/skills/brain-skill/SKILL.md` |
| Kiro | `~/.kiro/skills/brain-skill/SKILL.md` |
| Hermes | `~/.hermes/skills/brain-skill/SKILL.md` |
| Factory Droid | `~/.factory/skills/brain-skill/SKILL.md` |

### Output format (relevant to V1 of Decoding AI's workshop)

```
./knowledge/                              ← outputDir (configurable)
├── INDEX.md                              top-level table of all sources
└── 2026-05-17-example-com-post/          per-source slug: <date>-<title-or-host>
    ├── README.md                         per-source frontmatter + chunk links
    ├── chunk-001.md                      per-chunk YAML frontmatter + body
    ├── chunk-002.md
    └── chunk-003.md
```

**Critical:** Each chunk carries `source`, `chunk`, `total_chunks`, `heading_path`, `content_hash`, `ingested_at` — exactly the provenance metadata Decoding AI's `index.yaml` references in V3 of their workshop.

### Ingest matrix (auto-detected)

| Source | Detection |
|---|---|
| URLs | `https?://…` |
| Raw HTML | `<html>` / `<body>` / `<p>` leading |
| Local file paths | path exists on disk |
| Plain text | fallback |
| PDFs | `*.pdf` via `pdf-parse` |
| YouTube videos | via `youtube-transcript` |
| Sitemaps | `*sitemap*.xml` |
| Images | `*.png`/`*.jpg` via `tesseract.js` |

**Verdict:** brain-skill = layer 1 ("V1 ingest") + layer 2 partial ("V2 second brain targeting") of Decoding AI's 3-layer system. Missing: the V3 wiki synthesis layer (concepts/entities/comparisons/notes generated from the raw index.yaml).

## sui-memory — the on-chain marketplace + 7 MCP tools (LIVE)

**Path:** `/Users/phamdat/openx/sui-memory` · **Repo:** `phamdat721701/privacy-context` (renamed to sui-memory) · **License:** MIT.

### Live endpoints

| | URL |
|---|---|
| 🌐 Public API | `https://api.openx.so` |
| ❤️ Health | `https://api.openx.so/health` |
| 🛒 MemWal catalog | `https://api.openx.so/v3/memory/marketplace` |
| 📋 Marketplace listings | `https://api.openx.so/v3/marketplace/listings` |
| 🔌 **MCP gateway** | `https://api.openx.so/mcp` |

### The 7 sui-memory MCP tools (from README "Drop into Claude Desktop / Cursor")

```jsonc
{
  "mcpServers": {
    "openx": { "url": "https://api.openx.so/mcp" }
  }
}
```

| Tool | Free / Paid | What it does |
|---|---|---|
| `memwal_marketplace_list` | free | List all published MemWalBrain shared objects |
| `memwal_marketplace_query` | **paid (x402 USDC)** | Query a seller's brain; receive TEE-attested answer + three-proof receipt (Sui digest + Walrus blob ID + Phala attestation) |
| `memwal_remember` | free | Write to L1/L2/L3 namespace in MemWal |
| `memwal_recall` | free | Lift L4 brain hits + per-buyer L4 hits (warm context) |
| `memwal_analyze` | free | Analyze content via MemWal `analyze` operation |
| `memwal_restore` | free | Restore from MemWal `restore` operation |
| `openx_memwal_publish` | free | Publish a new MemWalBrain on Sui (becomes a paid seller) |

**Paid tools return JSON-RPC `-32402 Payment Required`** — host pays via x402 receipt and retries.

### Proof of work (on-chain, verifiable)

| | Result |
|---|---|
| Live deployed Move packages on Sui testnet | OpenX main (11 modules) + OpenX Loop v1.1 + OpenX Loop v2 escrow + MemWal upstream |
| Move on-chain unit tests | **43 / 43** |
| Make-it-X binding gate (5 scenarios) | **22 / 22** |
| Postgres migrations | **22** applied additive-only |

### What L1-L5 means (from sui-memory README)

| Level | Namespace | Lives where |
|---|---|---|
| L1 | working (in-memory) | Active prompt + tool calls |
| L2 | `cog-l2-{agent}-{job}-{step}` | Per-step episodic memory |
| L3 | `cog-l3-{agent}-{job}` | Per-job long-term memory |
| L4 | `cog-l4-{agent}` + `cog-l4-{agent}-{buyer}` | **PARA-tagged brain (general + per-buyer slot)** |
| L5 | `cog-l5-{agent}` + `cog-l5-{agent}-{buyer}` | **Reflective critique → drives nightly persona auto-rewrite** |

**Critical:** L4 uses Tiago Forte's PARA method namespace — directly compatible with Decoding AI's Obsidian-PARA layout.

### What happens when an agent pays $0.05 USDC for one query (verbatim from README)

```
1. ⚡ Sui     buyer signs USDC PTB → OpenX records `PaidQueryRecorded`
2. 🧠 MemWal  recall lifts L4 brain hits + per-buyer L4 hits (warm context)
3. 🔐 Phala   TEE infers; attestation hash returned
4. 🐳 Walrus  response AES-encrypted + uploaded → blobId
5. 🔑 Seal    AES key wrapped under buyer-job IBE policy
6. 🧠 MemWal  L2/L3/L5 writes mirror to Walrus blob ids (auditable)
7. ⚡ Sui     settlement worker batches → `distribute<USDC>` → seller wallet
                                          (operator share volume-dials 5%→2%)
```

## OpenX fhe-ai-context — the Arbitrum + Fhenix sister marketplace

**Path:** `/Users/phamdat/openx/fhe-ai-context` · **Repo:** internal · **Status:** post-Sui-removal relaunch Jun 10-14.

### What it ships

- 31 surfaces (web routes + API routers + services + contracts + SDK + frontend).
- BrainKeyVaultV2 on Arbitrum Sepolia (`0x9a6BcBea…`) for FHE-wrapped symmetric keys.
- WrappedStablecoin + AgentBilling + SettlementLedger (FHE-pay) ready for v0.27.
- PRD-G-FAST (3-day sprint Jul 1-3) ships natural-language concierge onboard.
- PRD-H v2 buyer-agent communication (10-day sprint Jul 15-26).

**Relevance to second-brain thesis:** OpenX Arbitrum is the **encrypted-knowledge-marketplace sister** of sui-memory. For privacy-paranoid buyers (legal/finance/healthcare), OpenX FHE wraps the brain symmetric key on Fhenix — competitor for Decoding AI's Obsidian-on-disk model but with verifiable encryption.

## n-payment SDK — the payment rail (MIT)

**Path:** `/Users/phamdat/payment/n-payment` · **Repo:** `phamdat721701/n-payment` · **Version:** v0.29.1.

- 27 chains × 14 protocols × 5 stablecoin rails.
- x402 adapter in production.
- `createPaywall()` + `paidTool()` + `fetchWithPayment()` API.
- HyperMove × GOAT funded Jun 16.

**Relevance:** n-payment is the **rail underneath sui-memory's `memwal_marketplace_query` paid tool**. When an agent invokes a paid MCP tool against `api.openx.so/mcp`, the `-32402 Payment Required` envelope routes through n-payment's x402 adapter.

## payment-skill — the npx-installable agent payment skill (MIT)

**Path:** `/Users/phamdat/payment/payment-skill` · **Repo:** `phamdat721701/payment-skill` · **License:** MIT.

- Installs via `npx skills add payment-skill` into Claude Code / Cursor / Codex / etc.
- Wraps n-payment SDK into agent-callable functions.
- Compatible with all 8 brain-skill agent hosts.

## What's missing (the gap closing today)

| Decoding AI's V3 layer | Pham ships? |
|---|---|
| (V1) URL/file/YouTube ingest → markdown chunks under `./knowledge/` | ✅ brain-skill, MIT, 8 hosts |
| (V2) Second brain + public web deep research | ⚠️ partial — brain-skill ingests but no deep-research orchestrator |
| (V3) Wiki synthesis layer (raw + index.yaml + concepts/entities/comparisons/notes) | ❌ **the gap** |
| Paid per-query settlement | ✅ sui-memory MCP, USDC, on-chain receipt |
| PARA-method namespace | ✅ L4 `cog-l4-{agent}-{buyer}` slot |
| MCP-first distribution | ✅ `api.openx.so/mcp` + 7 tools live |

**The single missing primitive — V3 wiki synthesis — is what `openx-memory-skill` v0.1 ships in 4 hours**: the markdown-only synthesis layer that consumes brain-skill's `./knowledge/` output, generates an `index.yaml` + `wiki/` derivatives, and lets buyers PUBLISH that wiki onto sui-memory's marketplace as a paid-per-query MemWalBrain.
