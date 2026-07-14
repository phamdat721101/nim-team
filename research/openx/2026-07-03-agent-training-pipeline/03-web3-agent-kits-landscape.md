# 03 · Web3 agent-kits landscape Jul 2026

**AutoResearch synthesis for the 7 seed kits in PRD-T1 registry + market context.**

## The 7 seed kits (Day-1 registry)

| # | Kit | Owner | State | LOC | Distribution | Priority |
|---|---|---|---|---:|---|---:|
| 1 | **n-payment SDK** | Pham | 🟢 v0.29.1 (Jun 21 npm) | ~20 758 | ~765 weekly npm DLs | ⭐⭐⭐⭐⭐ |
| 2 | **payment-skill** | Pham | 🟡 Monolithic 24KB → splitting Jul 3-11 (bd-team Jul 2 session) | 800 (pre-split); post-split 8×~150 | npx-installable | ⭐⭐⭐⭐⭐ |
| 3 | **agent-payment / ClawUp** | Pham | 🟢 SKILL.md-quality (Pocock-passing per bd-team Jul 2 audit) | 250 | GitHub MIT | ⭐⭐⭐⭐ |
| 4 | **brain-skill** | Pham | 🟢 v0.1 MIT (Jun 27 $3K-in-24h plan shipped) | 31 TS files, ~1 500 LOC | 8-host installer via npx | ⭐⭐⭐⭐ |
| 5 | **openx-builder-skill** | Pham | 🟢 v0.1 MIT (Jun 28 $3K-in-24h plan shipped, wraps Alfonso AutoAgent) | ~2 330 LOC total | phamdat721701/openx-builder-skill GitHub | ⭐⭐⭐⭐⭐ |
| 6 | **xrpl-builder** | Pham | 🟢 23 MCP tools (Jun 15 audit); v0.26 adds 4 tools (Jun 30 build-with-all-products) → 27 tools | separate repo | GitHub | ⭐⭐⭐⭐ |
| 7 | **OWS (Open Wallet Standard)** | Pham (via 2026-06-12 v0.27 overhaul PRD) | 🟡 Sprint Sep 22-28 2026 (spec-ships-first; wallet integration ships later) | ~2 480 LOC | via `@open-wallet-standard/core` v1.3.2 | ⭐⭐⭐ |

**Aggregate**: 6 of 7 kits are already Pham's own products; 1 (OWS) is Pham's contribution to open spec. **Zero external dependencies** for Day-1 registry.

**Day-30+ external contribution targets** (kits we'd love to see registered but don't ship ourselves):
- **Coinbase AgentKit** (sunsets Nov 30 2026 = migration cohort) — see below
- **Anthropic Skills Catalog** partners (Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry — 149K stars on `anthropics/skills` doubled since Feb 2026)
- **thirdweb Nebula** — thirdweb's agentic wallet SDK
- **MoonPay onramp adapter** — fiat onramp for agent-side wallets
- **LangChain crypto tools** — LangChain's web3 tool library
- **Vercel AI SDK crypto extension** — Vercel's web3-aware Chat SDK
- **Mastra crypto plugin** — Mastra framework's blockchain integration

Any of these external contributions clears F4 Gstack frame to 3/3 (leader-in-growing-space validation from external ecosystem).

## Coinbase AgentKit sunset — the primary migration wedge

### The facts
- **Announcement Jun 3, 2026** via openai.com/index/introducing-agentkit
- **Sunset date Nov 30, 2026** — T-150 days as of Jul 3
- Coinbase's advisory: *"For workflows that should continue as code, we recommend the Agents SDK"*
- **Coinbase for Agents** launched Jun 11 as follow-up product (direct agent-crypto integration)
- AgentKit customers currently active: unknown exact number, but public commentary suggests **thousands of workflows** built on AgentKit + Evals
- Migration path from AgentKit to OpenAI Agents SDK is NOT trivial (different API + different eval framework + different agent lifecycle)

### The OpenX opportunity
Pham's Jul 2 agent-skills upgrade session already flagged this as the primary Q3-Q4 distribution wedge:
- Ship `openx-migrate-agentkit` skill (part of PRD-T2 auto-generation)
- Skill takes AgentKit-defined agent spec + auto-converts to OpenX SKILL.md
- Migration is **one-command** for the developer
- **Timing**: sprint ships Aug 15; leaves 3.5 months (Aug 15 → Nov 30) to capture cohort
- **Positioning**: *"AgentKit is sunsetting Nov 30. Migrate to OpenX in one command — keep your Evals, gain training loop + TEE-attested execution + per-query settlement."*

### Named migration paths (2026 landscape)
Per bd-team AutoResearch Jul 3 web searches:
- **OpenAI Agents SDK** — Coinbase's recommended path (but requires re-architecting)
- **Vercel AI SDK v6** — 25.0k GitHub stars; native streaming + tool calls + structured outputs; "for most production workloads built before mid-2025, the honest answer is [migrate]"
- **Mastra** — 25.2k stars; agent + workflow-first framework
- **LangChain.js** — 17.8k stars (declining momentum)
- **Firebase Genkit** — 6.1k stars
- **Claude Agent SDK** — new entrant Q2 2026
- **OpenAI Codex CLI** — coding-agent focus
- **Pydantic AI** — Python-first typed agent framework

### OpenX's positioning vs these alternatives
| Feature | OpenX Agent Training Pipeline | Vercel AI SDK | Mastra | LangChain | Coinbase Agents SDK |
|---|---|---|---|---|---|
| Native web3-kit registry | ✅ 7 kits Day-1 | ❌ | ❌ | Some via plugins | Coinbase-only |
| SKILL.md format | ✅ | ⚠️ partial | ⚠️ partial | ❌ | ❌ |
| TEE-attested execution | ✅ Phala | ❌ | ❌ | ❌ | ❌ |
| Per-query settlement | ✅ x402 + credits | ❌ (dev pays) | ❌ | ❌ | ⚠️ Coinbase-only |
| DGM training loop | ✅ (via Sakana PRD-S2) | ❌ | ❌ | ❌ | ⚠️ Evals only |
| Cross-chain agent-kits | ✅ EVM + XRPL + Solana + XLM + BTC + Sui | ❌ | ❌ | ❌ | Coinbase-chains-only |
| Buyer-side marketplace | ✅ OpenX marketplace | ❌ (dev tool) | ❌ (dev tool) | ❌ (framework) | ❌ (framework) |

**Only OpenX has 7 of 7 checks.** Coinbase AgentKit customers migrating to OpenX get more than a framework replacement — they get a marketplace + monetization + training loop.

## Anthropic Skills Catalog Jul 2026

Per rywalker.com research + agentman.ai 2026 report:

- **149K GitHub stars** on `anthropics/skills` (doubled since Feb 2026)
- **Partner directory added**: Atlassian, Canva, Cloudflare, Figma, Notion, Ramp, Sentry
- **Cross-vendor standard**: ~40 host clients now natively read SKILL.md
- **Millions of published skills** across catalog + skillsmp.com + partner ecosystems
- **9-month adoption**: "In under nine months, agent skills went from a single Claude feature to a cross-vendor standard"
- **Key finding**: *"Distribution is solved, but quality and security are not"*

### PRD-T2 quality gate directly addresses Anthropic's identified gap
The Matt Pocock 4-pillar audit gate + LLM auto-generation + Pocock-passing skills = **OpenX ships the quality layer that Anthropic Skills Catalog doesn't have**.

### Distribution path
PRD-T2 skills submit to:
1. skillsmp.com (2M+ SKILL.md files indexed)
2. Anthropic Skills Catalog (149K stars; partner directory)
3. Cursor MCP registry
4. Kiro skills catalog
5. LobeHub agents directory
6. Any of the 40 host clients

**Distribution multiplier**: single well-audited skill on OpenX → published to 6 catalogs → potential ~1K downloads/skill in Day-90.

## The 6 canonical web3 tasks (PRD-T5 eval harness)

These are the 6 tests every "web3 agent" should pass. Locked based on Pham's product portfolio + Jul 2-3 sessions:

| # | Task | Kit(s) used | Expected duration | Passing criterion |
|---|---|---|---:|---|
| 1 | **Pay $0.01 USDC to a paid MCP endpoint via x402** | n-payment | ~2s | Endpoint returns 200 OK + payment tx hash |
| 2 | **Mint a Multi-Purpose Token (MPT) on XRPL** | xrpl-builder + n-payment | ~5s | MPT issuance ID returned + on-chain confirmation |
| 3 | **Transfer 1 USDC from wallet A to wallet B** | payment-skill + OWS | ~3s | Transfer confirmed on-chain (Base or Arbitrum-Sepolia) |
| 4 | **Query XRPL for account balance** | xrpl-builder | ~1s | XRPL account data returned |
| 5 | **Fetch RLUSD balance across 6 chains** | n-payment + Wormhole NTT | ~4s | All 6 chain balances returned |
| 6 | **Call a paid MCP tool via `paidTool` primitive** | agent-payment / ClawUp | ~2s | Tool result returned + payment processed |

**Total eval run**: ~17 seconds; auto-runs weekly for every agent; badge shown on marketplace.

**Extension path** (Day-90+): add tasks 7-15 (multi-corridor Batch swap once XLS-56 activates + XLS-65 SAV deposit + XLS-66 lending + Confidential Token issuance on Stellar Protocol 27 + FCC-attested inference on Flare + Sui Move Object mint + solana SPL transfer + Cosmos IBC message).

## The kit metadata schema (Pocock-quality template)

Every kit registered in PRD-T1 has this SKILL.md-quality metadata:

```yaml
---
name: n-payment
version: 0.29.1
description: Agentic payment SDK for web3 — 27 chains, x402 + RLUSD + MPT + XLS-65 vault + Wormhole NTT
homepage: https://github.com/phamdat721701/n-payment
license: MIT
authors: [pham]

# Matt Pocock 4-pillar metadata
trigger_type: user           # user | model
leading_word: fetchWithPayment
lines_of_skill: 80
line_count_reference: 420
context_pointers:
  - ./reference/x402-flow.md
  - ./reference/rlusd-multichain.md
  - ./reference/mpt-issuance.md

# Capabilities (structured for PRD-T3 introspection)
capabilities:
  - id: x402-payment
    name: Pay via x402 protocol
    chains: [base, arbitrum-sepolia, xrpl, solana, ...]
    stablecoins: [USDC, RLUSD, USDT, iUSD, MGUSD]
  - id: mpt-issuance
    name: Mint Multi-Purpose Token on XRPL
    chains: [xrpl-mainnet, xrpl-testnet]
  - id: xls-65-vault
    name: Deposit into Single Asset Vault
    chains: [xrpl-devnet]           # mainnet activation pending validator vote
  # ... etc

# Cost model
cost:
  install: free                # npm install
  per-use: variable            # depends on chain gas + protocol fee

# Eval-harness references
eval_tasks: [pay-x402, mint-mpt, transfer-usdc, query-xrpl, fetch-rlusd, call-paidtool]

# Skill audit (Matt Pocock rubric)
audit:
  passes_all_4_pillars: true
  audit_score: 0.94
  last_audited: 2026-07-01
  auditor: brain-skill audit v0.1
---

# n-payment SDK

Use `fetchWithPayment(url)` to pay for any URL that returns HTTP 402.

## Steps

1. Import `import { fetchWithPayment } from 'n-payment'`
2. Set wallet: `fetchWithPayment.setWallet(privateKey)`
3. Call: `const res = await fetchWithPayment(url)` — auto-pays if 402
4. Use response: `res.data`

For advanced flows (RLUSD, MPT, XLS-65), see reference files.

## When to use

- Any agent that needs to pay for an API call
- Any agent that receives payments (server-side `createPaywall`)
- Any agent doing cross-chain settlement

## When not to use

- Agents that need only synchronous chain reads (use `xrpl-builder` MCP directly)
- Agents that need wallet management (use `OWS` for lifecycle)
```

## The registry API surface (PRD-T1)

Sellers browse kits via UI at `/kits` OR agents introspect via MCP:

- `GET /v3/kits` — list all registered kits (public)
- `GET /v3/kits/:kit_id` — kit details + full metadata
- `GET /v3/kits/:kit_id/versions` — version history
- `GET /v3/kits/:kit_id/capabilities` — structured capability list
- MCP tool `openx_list_kits` — enumerate for agent
- MCP tool `openx_get_kit_details` — fetch details for agent

## Cross-references

- **n-payment SDK v0.30 sprint** (Jul 1-Sep 21) — adds `paidTool().publishTo([])` federator; registered kit updates automatically
- **payment-skill splits** (bd-team W1 Jul 3-11) — 8 sub-skills each registered separately
- **Coinbase AgentKit migration cohort** — `openx-migrate-agentkit` skill in PRD-T2 auto-generation
- **Sakana PRD-S2** — provides `agentImprovementService.ts` primitive reused by PRD-T4
- **Anthropic Skills Catalog** — target distribution channel for OpenX-hosted skills

## The market state summary sentence

*"Nine months into the SKILL.md era, distribution is solved (149K GitHub stars + 40 host clients + millions of published skills) but quality is not (Anthropic's own report). Coinbase AgentKit sunsets in 5 months creating a captive migration cohort. Vercel AI SDK v6 + Mastra + LangChain + Firebase Genkit + Claude Agent SDK + OpenAI Agents SDK + Pydantic AI compete for the framework layer without any of them shipping (a) native web3-kit registry, (b) TEE-attested execution, (c) per-query settlement, (d) DGM training loop, (e) 6-canonical-web3-task eval harness. OpenX ships 7 web3 kits registered Day-1 (100% owned by Pham; zero external dependencies), Matt Pocock quality-gated skill ingest, DGM training loop reusing Sakana PRD-S2, and 6-canonical-task eval harness — becoming the only agent marketplace that combines quality skills + web3-kit distribution + training pipeline in a single product."*
