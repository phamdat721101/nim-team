# bd-team Workspace

## Core vision (locked 2026-07-08)

> **Two primitives. One outcome: the agentic internet where any AI agent can pay for + hire any service.**

- **OpenX = the App Store for AI agents.** The marketplace where humans and agents discover, hire, and pay for verified AI agents (per-query x402 USDC · Phala TEE attestation · ERC-8004 agent identity · Coinflow fiat topup). *Analog: Apple App Store — where users install apps.*
- **HyperMove = the iOS for AI agents.** The connectivity + platform layer that turns any web3 dApp into agent-callable in 5 minutes (WebMCP `.well-known/webmcp.json` + one `<script>` tag + x402 paid endpoint + Anthropic MCP + n-payment SDK as underlying payment rail across 27 chains × 14 protocols × 5 stablecoin rails). *Analog: Apple iOS — the platform that makes apps possible.*

**The two-primitive thesis**: A functioning agentic internet needs both (1) a **discovery + settlement marketplace** where agents are ranked, reviewed, and hired, and (2) a **connectivity + payment platform** where every dApp exposes agent-callable primitives with sub-cent gas. OpenX is the marketplace layer; HyperMove is the platform layer beneath it. Everything else in this workspace supports one of these two.

## Everything else supports Core

Every product, research topic, and cadence artifact in this workspace maps to a role serving the OpenX + HyperMove core:

| Role | Products | Purpose |
|---|---|---|
| **CORE** | OpenX (fhe-ai-context) · HyperMove | The two-primitive vision. Marketplace + Platform. |
| **RAIL** | n-payment SDK | Payment rail — n-payment routes 27 chains × 14 protocols × 5 stablecoins for HyperMove and OpenX per-query settlement. |
| **SDK** | brain-skill · openx-builder-skill · payment-skill · agent-payment | The developer tools that let anyone build on HyperMove or publish on OpenX. Analog: Xcode + StoreKit + iOS SDKs. |
| **LIGHTHOUSE** | Kinetic (signal) | Marquee dApp built on HyperMove + integrated with OpenX. Analog: a flagship iOS app like Instagram — proves the platform works at scale. |
| **VARIANT** | OpenX-S (Stellar-native fork) | Regional / chain / unit-of-trade variant of the marketplace. Analog: App Store China / Japan / regional storefront. |
| **EXAMPLE** | test-payment | Reference dApp built on n-payment SDK — dual-protocol demo (Base Sepolia x402 + Tempo MPP) showcasing paid API flow. |

## Repositories and products this workspace touches

> **⚡ Real-time product state**: [`_brain/product-state.md`](_brain/product-state.md) — refreshed by [`/product-sync`](.claude/skills/product-sync/SKILL.md) before every session (auto-fires at `/daily-research` Phase -1 and `/cash-gate` Phase 1; run manually with `bash scripts/product-status.sh` any time). The tables below describe **strategic role + intent**; `_brain/product-state.md` describes **live shipping reality** with commit hashes, branches, and package versions polled directly from each product monorepo. If the two disagree, `product-state.md` is ground truth — patch this file per `/product-sync` Phase 3.

Access per repo is enforced by the local filesystem — if a repo isn't cloned as a sibling, agents cannot read/write it. Use `scripts/clone-products.sh` to verify the workspace product family.

### CORE (2) — the App Store + iOS for agents

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **OpenX (fhe-ai-context)** | `../../openx/fhe-ai-context` | 11-package monorepo · Arbitrum + Fhenix CoFHE + Phala TEE + x402 USDC + Privy | **The App Store for agents.** Buyer hires an agent via LLM concierge → pays per-query USDC → agent runs in TEE with attested output → seller earns royalty. Verb: **hire**. | **PRD-U + PRD-V code-complete Jul 4** (commit `1ccae85`); post-ship Bedrock → Nova Micro Converse API refactor Jul 7; live at [`13-229-63-192.sslip.io`](https://13-229-63-192.sslip.io) |
| **HyperMove** | `../../hypermove/hypermove-app` | Next.js + WebMCP + n-payment SDK | **The iOS for agents.** Any web3 dApp adds `.well-known/webmcp.json` + `<script>` tag → becomes agent-callable + paid via x402 → 27-chain settlement via n-payment. Verb: **pay**. | **v2.0 platform layer shipped Jul 8** (`wrapAgentEndpoint` + `defaultSentinel` + `/portal/telemetry` + `/roadmap` behind `FEATURE_HM_PLATFORM`); MCP Supabase persist fix + light-theme UI redesign merged via PR #7/#8; live at [`hypermove.dev`](https://hypermove.dev) |

### RAIL (1) — payment primitive underneath Core

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **n-payment** | `../../payment/n-payment` | TypeScript SDK · CAIP-2 multichain wallet · x402 / MPP / on-chain settle / cross-chain corridors | Agentic-payment rail (27 chains × 14 protocols × 5 stablecoin rails). Used by HyperMove for paid endpoints + OpenX for per-query settlement. One `fetchWithPayment(url)` call auto-detects HTTP 402 challenges + signs + retries + enforces spend policy. Production XRPL x402 adapter via t54.ai + MoneyGram-on-Stellar agent-kit (SEP-31 + SEP-38). | **v0.30.0 shipped Jul 6** (commit `5817f85` — MoneyGram-on-Stellar rail agent-kit + stellarAgentKit facade); published to npm |

### SDK (4) — developer tools for building on Core

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **brain-skill** | `../../openx/brain-skill` | Anthropic Skill (TypeScript CLI) | Source ingestion primitive — URL/PDF/YouTube/file → markdown chunks. Used by every daily-research + product-builder session. Analog: iOS asset pipeline. | v0.1 MIT shipped Jun 27 |
| **openx-builder-skill** | `../../openx/openx-builder-skill` | Anthropic Skill | AutoAgent loop wrapper + one-command OpenX publish via `POST /v3/concierge/onboard`. Turns any prompt into a live-on-OpenX seller-agent in ~30s. Analog: Xcode + App Store Connect one-click submit. | v0.1 MIT shipped Jun 28; ⚠️ repo **not on this box** — see [`_brain/product-state.md`](_brain/product-state.md); clone from `github.com/phamdat721701/openx-builder-skill` |
| **payment-skill** | `../../payment/payment-skill` | Anthropic Skill · npx installable · MCP stdio + HTTP · Web3 Secret Storage v3 | One-line install web3 payment skill for AI agents (Claude Code / Kiro / Gemini CLI / Cursor / Windsurf / Continue / GitHub Copilot / MCP). Wraps `n-payment` SDK with a Gstack-style skill + MCP server + OpenAI / LangChain / LlamaIndex exports + zero-config testnet wallet. Analog: StoreKit for agents. | **v2.1.0** on npm as `n-payment-skill` (encrypted-at-rest wallet · policy-gated dispatcher · audit log · bearer-token MCP HTTP · npm provenance); branch `fix/security-audit-round1` |
| **agent-payment** | `../../payment/agent-payment` | Anthropic Skill · MCP server · GOAT Network x402 · ERC-8004 · ClawUp | Web3 payment skill + MCP server for AI agents. **13 tools** — pay APIs, accept payments, service discovery, escrow, delegation, QR codes, off-ramp, and BTC lending on GOAT Network. Sister to `payment-skill` but oriented to GOAT / ERC-8004 identity / multi-agent coordination via ClawUp Connect. | **v3.0.0** on `main`; production; see repo for CLI + docker-compose. |

### LIGHTHOUSE (2) — marquee dApps proving Core at scale

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **Kinetic (signal)** | `../../initia/signal` | Python + Solidity + Somnia validator-consensus AI | Prediction-card AI on Somnia. Sample dApp built on HyperMove connectivity primitives + Anthropic Skills convention + n-payment settlement. Analog: Instagram on iOS. Verb: **swipe**. | v2 Somnia-native + v3 cross-chain LiFi (XRPL bridge via Prophecy.social composability) |
| **openx-rollover** | `../../openx/openx-rollover` | Next.js 15 + TypeScript + Zod + PostgreSQL + Vitest + Playwright | **Roll-Over Sentinel UI.** Read-only DeFi position intelligence & deterministic rollover simulation for Arbitrum leveraged borrowers (Dolomite Margin + Pendle PT + USDC debt) via `n-payment`. Verb: **simulate**. | **v0.1.0** on `main` (commit `e7c248e`); unit + E2E suites passing; fail-closed read-only eligibility engine |

### VARIANT (1) — regional / chain variant of Core marketplaces

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **OpenX-S (Stellar-native fork)** | `../../openx/stellar-openx` | Soroban + TypeScript | Regionalized OpenX for MoneyGram MGUSD retail cash-out + EU MiCA compliance. Same marketplace concept, Stellar rails instead of Arbitrum. Analog: App Store regional storefront (China / Japan). | **v0.30 + v0.31 shipped Jul 7-8** (MGUSD + x402 v2 + BudgetVault deposit-once-hire-many + yield-rewards 4-8% APY); live testnet at [`api.18-143-233-99.sslip.io`](https://api.18-143-233-99.sslip.io) |

### EXAMPLE (1) — reference dApp on n-payment SDK

| Product | Path | Stack | Purpose | Status |
|---|---|---|---|---|
| **test-payment** | `../../payment/test-payment` | Next.js / React sample dApp · n-payment SDK client | Dual-protocol payment demo — Base Sepolia (x402) + Tempo Testnet (MPP). The canonical **"hello world" for `fetchWithPayment(url)`** — pattern reference for any dApp integrating `n-payment` as a paying buyer. | v1.0.0 on `main`; last touched Jun; keeps parity with `n-payment` releases |

## 20 research topics (see the massive `README.md` for the workspace log)

Research topics under `research/` — organized by which Core primitive they support:

**Directly support OpenX (App Store) or HyperMove (iOS) Core**: `openx` · `hypermove` · `cross-product` · `sakana-ai`

**Support the RAIL product** (n-payment): `n-payment` · `initia` (iUSD rail) · `stellar` (MGUSD + Anchor)

**Support SDK products**: `agent-skills` topic-area (across sessions in cross-product)

**Support LIGHTHOUSE (Kinetic) + VARIANT products**: `kinetic`

**Support the underlying chain/protocol layers** OpenX + HyperMove settle on: `xrpl` · `flare` · `goat` · `near` · `creditcoin` · `morph` · `fhenix` · `minebean` · `virtuals`

Each topic follows the same layout:
```
research/<topic>/
├── README.md                  ← topic index + working hypotheses
└── YYYY-MM-DD-<slug>/         ← one folder per session
    ├── README.md              ← session index
    └── NN-<content>.md        ← numbered content files
```

## Workspace-wide conventions

### Magic verb by product

Different products have different **magic verbs** that anchor their user story. Core verbs first:

| Product | Verb | Story |
|---|---|---|
| **OpenX** (CORE) | *hire* | Buyer hires an AI agent from the marketplace (PRD-K "Hire" verb migration shipped Jun 29) |
| **HyperMove** (CORE) | *pay* | Any dApp becomes agent-callable via one `<script>` tag + x402 paid endpoint |
| **n-payment** (RAIL) | *integrate* | Developer integrates payment rail via `fetchWithPayment(url)` |
| **brain-skill** (SDK) | *ingest* | Skill ingests URL/PDF/YouTube into markdown for research |
| **openx-builder-skill** (SDK) | *publish* | Developer publishes an agent on OpenX in one command |
| **payment-skill** (SDK) | *install* | 40+ agent hosts install via `npx skills add payment-skill` |
| **agent-payment** (SDK) | *pay* | Agent uses 13-tool payment skill (GOAT x402 / ERC-8004 / ClawUp / escrow / off-ramp / BTC lending) |
| **Kinetic** (LIGHTHOUSE) | *swipe* | User swipes prediction card; verdict resolves on-chain |
| **openx-rollover** (LIGHTHOUSE) | *simulate* | Borrower scans position & simulates deterministic rollover scenarios |
| **OpenX-S** (VARIANT) | *hire* (Stellar) | Same as OpenX with MoneyGram MGUSD cash-out |
| **test-payment** (EXAMPLE) | *demo* | Reference dApp — dual-protocol paying-buyer flow (Base Sepolia + Tempo) |
| **bd-team** (this workspace) | *write* | Research session → briefing → action list → cash |

### Vietnamese DevRel channels (priority order)

The 4 priority ambassador rooms for Vietnamese web3 builder distribution:
1. **sqrDAO** — 100+ active members / 3,700+ builder network ([contact removed] founder)
2. **APAC DAO HCMC** — 3,000+ members / 4M+ enthusiasts ([contact removed] founder; also XRPL SEA + 8SIAN)
3. **Superteam VN** — 1,000+ members (Kevin dual-Chad bridge with sqrDAO)
4. **Risein** — 400K global developers / 60K APAC / free training school (Stellar Vietnam UniTour partner)

Every Vietnamese Substack tutorial + DM outreach must map to at least one of these 4 rooms.

### Cadence

- **Mon-Wed-Fri** = primary daily-research cadence (per-topic; XRPL + Flare + Stellar + GOAT + cross-product all follow)
- **Sun** = weekly catch-up sub-prompts fire (all daily-research topics use this)
- **Fri afternoon** = cash-gate retro (Fri Jul 24 first live via `/cash-gate` skill)
- **Mon morning** = weekly Monday explicit checks (v-patch calibration; competitor-L1 tracker; flare-ai-kit release-tag; etc.)

### Commit convention

Workspace root commits follow: `YYYY-MM-DD [topic]: [session-slug]` — date-prefix + topic-name (no external ticket system for bd-team workspace).

**Never push root README.md without user approval** (it's 682KB and represents the workspace log).

### File organization (see `_templates/`)

- **Folders**: kebab-case ASCII; date prefix `YYYY-MM-DD-` for session folders
- **Files**: `NN-<kebab-case>.md` numbered in reading order; `00-` reserved for TL;DR
- **READMEs**: every folder that holds something has a `README.md` (empty folders without README are a smell)
- **Source separation**: never edit anything inside `_ingest/` (immutable raw source); synthesize into `research/`, link back to `_ingest/`

## Every decision serves the Core

When evaluating any research topic, product feature, sprint scope, external comm, or partnership:

**Ask first**: *Does this strengthen the App Store (OpenX) or the iOS layer (HyperMove)?*

- **If yes to either** → proceed via `daily-research` skill / product PRD
- **If serves both** → higher priority
- **If serves neither directly** → it's a supporting infrastructure play (RAIL / SDK / LIGHTHOUSE / VARIANT); verify the support chain is real
- **If serves neither directly and no clear support chain** → decline scope; propose alternative that ties back to Core

This is the single filter that keeps the workspace coherent across 20 topics + 9 products + Vietnamese DevRel + weekly Substack + daily-research cadence.

## See also

- `.claude/rules/` — research hygiene, git workflow, communications write-approval
- `.claude/skills/research-skill/SKILL.md` — **canonical entry point** for all research tasks (`/research <task-type> <topic>`: daily / deep-dive / upgrade prompt / build-with-products / new-topic / sync-dashboard). Routes `daily` to `daily-research` below.
- `.claude/skills/daily-research/SKILL.md` — the flagship daily-briefing implementation (`/daily-research <topic>`); invoked directly as a shortcut or via `research-skill`'s `daily` task type
- `.claude/skills/gstack-review/SKILL.md` — single source of truth for Gstack 15-frame scoring + pre-mortem 5 Tigers
- `.claude/skills/cash-gate/SKILL.md` — Fri afternoon retro state machine (`/cash-gate`)
- `.claude/settings.json` — safety deny-list + PreToolUse hooks
- `.kiro/agents/default.json` — Kiro CLI's native `preToolUse` hook wiring nim-skill's
  `nim-workspace` identity/existence/staleness gate into every `write` tool call. **This is the
  hook that actually enforces the Jul 17 fix-plan's location gate** — see the verification note
  below before assuming `.claude/settings.json`'s hooks are what protects this workspace.
- `nim.json` — nim-skill config: `workspace.stack: ["typescript", "web3"]`, off-stack signal terms
  grounded in the real Jul 17 incident's Java/Spring/PostgreSQL content, `mode: "warn"` (advisory
  only for now)
- `_brain/README.md` — persistent operator context (cadence + sales pipeline; read every Monday)
- `_templates/README.md` — session + topic scaffolding templates
- `README.md` (root, 682KB) — the full workspace log; every topic table + Recent sessions table
- `research/cross-product/2026-07-08-core-vision-lock/` — the vision-lock session that locked this Core framing
- `research/cross-product/2026-07-18-nim-skill-massive-upgrade-workspace-correctness/` — the
  design source (files 00-07) for `nim-workspace`/`nim-lessons`/dual-hook-adapters and this
  workspace's own D-1→D-6 wiring
- `_nim-memory/2026-07-18-hook-format-verification.md` — controlled experiment proving
  `.claude/settings.json` hooks were never honored by this workspace's actual runtime (Kiro CLI);
  read this before trusting any `.claude/`-shaped hook claim in this workspace
- `_nim-memory/2026-07-17-root-cause-analysis-and-fix-plan.md` — root-cause report on a Jul 17 session that produced cross-project-contaminated + duplicated output; **read before any multi-hour research/analysis session** — mandates re-grounding in `_brain/product-state.md` and an existence-check before creating new top-level files or skills. **Update (Jul 18): this location gate is no longer a reminder-only discipline — Kiro CLI hooks now enforce this** (`.kiro/agents/default.json`'s `preToolUse` → `nim-skill workspace hook`, `mode: "warn"` advisory-only for now). Phrased precisely as "Kiro CLI hooks," not a generic "hooks now enforce this," because `_nim-memory/2026-07-18-hook-format-verification.md` proved the pre-existing `.claude/settings.json` hooks were never live under this workspace's actual CLI runtime — only the new `.kiro/`-native wiring is confirmed to fire.
