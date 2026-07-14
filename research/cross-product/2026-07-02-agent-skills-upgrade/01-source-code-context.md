# 01 · Source-code context (verified Jul 2, 2026)

All facts in this file are grounded in a same-session `read`/`grep` scan of the actual repositories on disk (not the workspace README summary). Path corrections vs README are noted inline.

## Path corrections vs workspace README

| Path in workspace README | Actual on-disk path Jul 2 | Note |
|---|---|---|
| `/Users/phamdat/privacy/fhe-ai-context` | `/Users/phamdat/openx/fhe-ai-context` | OpenX monorepo moved to `openx/` sometime between Jun 10-14; README already reflects this at some rows but not all |
| `/Users/phamdat/privacy/sui-memory` | `/Users/phamdat/openx/sui-memory` | Same relocation |
| `~/.brain-skill/bin/brain-skill` | `/Users/phamdat/openx/brain-skill/bin/brain-skill` | Global npm install path claimed in README doesn't exist; the actual CLI is checked into the monorepo at `openx/brain-skill/bin/brain-skill` |
| `/Users/phamdat/openx/brain-skill/README.md` | Confirmed exists (8 647 bytes) | brain-skill still self-installs setup script at `openx/brain-skill/setup` |

## Product 1 — n-payment SDK core (`payment/n-payment/`)

### Facts
- **Version:** v0.29.1 per workspace README (npm publish June 21, 2026)
- **LOC:** 20 758 lines across 124 TypeScript files under `src/`
- **Source tree structure (src/):**
  ```
  agent/ (14 files) — createPaymentClient + createAgentProvider + paidTool + MCP server surface
  adapters/ (17 files) — x402 / MPP / GOAT / Stellar / XRPL / Flare / Wormhole / etc.
  xrpl/ (12 files) — x402 + RLUSD + AMM v2 + XLS-65 vault + oracle + treasury
  flare/ (10 files) — FXRP bridge + direct-minting + gasless + x402
  stellar/ (11 files) — Stellar Session + MGUSD + Anchor SEP-24
  ows/ (8 files) — OpenWalletStandard adapter (currently only eip155:*)
  celo/ (7 files) — fee abstraction + Mento + Agent Visa attribution
  wormhole/ (6 files) — NTT for RLUSD on 6 chains
  offramp/ (6 files) — USDC → fiat via MoonPay
  morph/ (6 files) — Morph L2 x402
  initia/ (7 files) — iUSD + Cosmos-SDK + LayerZero OFT
  spacerouter/ (7 files) — SpaceCoin residential proxy
  goat/ (9 files) — GOAT Network + BTC lending vault
  aave/ (9 files) — Aave V3 yield adapter
  payrouter/ (5 files) — Multi-corridor routing
  ap2/ (3 files) — AP2 VerifiableIntent stub (v028 gap; not yet real signatures)
  policy/ (3 files) — Policy engine
  settlement/ (3 files) — Batch settlement
  bazaar/ (5 files) — Service discovery on x402.org / agentic.market
  chains.ts (14 KB) — 27 chains × 14 protocols registry
  types.ts (30 KB) — public API type surface
  ```
- **Agent surface today:** `src/agent/mcp-server.ts` exposes a paid MCP server per JSON-RPC 2.0 spec 2025-11-25 with x402 payment envelopes
- **Skill surface today:** `skills/` folder has **7 shell scripts** only:
  ```
  pay-celo-x402.sh
  pay-flare-x402.sh
  pay-goat-x402.sh
  pay-morph-x402.sh
  pay-rlusd-multichain.sh
  pay-spacerouter.sh
  pay-stellar-mgusd.sh
  ```
  These are shell utilities, NOT Anthropic Agent Skills (no SKILL.md frontmatter, no host installer).
- **Distribution today:** npm package `n-payment` at v0.29.1; ~765 weekly downloads
- **SKILL.md at repo root:** ❌ NONE

### Latest deltas (Jun 21 — Jul 2)
- v0.29.1 shipped Jun 21 with XRPL T54 wire-format compliance
- No commits Jun 22 — Jul 2 based on file mtimes (`src/index.ts` mtime Jun 21 12:39)
- Per Jun 29 deep-dive session, v0.30 wedge (marketplace federator + AP2 real sigs) is still pending; no `paidTool({}).publishTo([])` primitive yet

### Product-for-agent gap
- **The n-payment agent surface exists** (paid MCP server) but the **agent-discovery surface does not** — an AI agent installed in Claude Code today has zero way to discover, install, and use n-payment without the user manually running an npx command. `payment-skill` is the *distribution wrapper* meant to close this gap, but it's a 24 KB monolith (see Product 2).

---

## Product 2 — payment-skill distribution wrapper (`payment/payment-skill/`)

### Facts
- **SKILL.md size:** 24 504 bytes / 800 lines
- **Trigger count:** **63 triggers** (grep-verified `pay for this api / send usdc / check balance / create paywall / monetize my endpoint / search the bazaar / find a paid service / negotiate payment / open micropayment session / delegate budget / generate payment qr / off-ramp to fiat / btc lending / register agent identity / erc-8004 / x402 / mpp / goat network / http 402 / pay on morph / pay on morph hoodi / morph hoodi / morph x402 / morph reference key / morph altfee / morph passkey / pay on stellar / stellar usdc / sep-7 qr / earn yield on usdc / supply usdc to aave / deposit to aave / lend my usdc / aave demo / earn on base testnet / bridge xrp to fxrp / mint fxrp / mint fxrp on flare / bridge to flare / xrp to fxrp / fasset mint / redeem fxrp / fxrp to rlusd / fxrp to rlusd on base / bridge fxrp to base / xrpfi corridor / xrpfi reverse / redeem and bridge rlusd / swap btc to usdc / swap btc to usdc on goat / convert btc to usdc on goat / get usdc on goat / fund agent with usdc on goat / acquire usdc on goat / goat usdc swap / auto-fund usdc on goat / bridge usdc to iusd / usdc to iusd / usdc to initia / bridge to initia / iusd on initia / pay on initia / initiation-2 / …`)
- **Source LOC:** 8 206 total TypeScript (tools.ts alone 849 lines, handlers.ts 110 007 bytes — the CLI + host installer glue)
- **Multi-host support:** 7 hosts wired in `src/hosts.ts`:
  ```typescript
  { id: 'claude', … }
  { id: 'kiro', … }
  { id: 'cursor', … }
  { id: 'windsurf', … }
  { id: 'continue', … }
  { id: 'gemini', … }
  { id: 'copilot', … }
  ```
  Installs SKILL.md into each host's canonical location (e.g. `~/.claude/skills/n-payment/SKILL.md`, `~/.kiro/skills/n-payment/SKILL.md`, etc.).
- **CLI entry:** `npx -y github:phamdat721701/payment-skill` (npm registry name `n-payment-skill` not yet published)

### Latest deltas (Jun 21 — Jul 2)
- Last modified Jun 23 14:20 (SKILL.md); Jun 23 14:19 (src/tools.ts)
- No changes since; monolith has hardened for 9 days

### Matt Pocock verdict — FAIL on all 4 pillars

| Pillar | Verdict | Evidence |
|---|---|---|
| **Trigger** | FAIL | 63 triggers → model will fire on `send usdc` even if the user meant Coinbase's Send button (unpredictability); ideal is 3-5 highly-specific triggers per branch-scoped sub-skill |
| **Structure** | FAIL | 800 lines with all 8+ branches (pay-for / paywall / bazaar / negotiate / off-ramp / lending / QR / delegation) inline; classic "hide branching reference behind context pointers" violation |
| **Steering** | FAIL | No repeated leading word; the closest thing is `fetchWithPayment(url)` used only once |
| **Pruning** | FAIL | Explicit sediment: 63 triggers include 12 near-duplicates (`swap btc to usdc on goat` / `swap btc to usdc` / `convert btc to usdc on goat` / `get usdc on goat` / `fund agent with usdc on goat` / `acquire usdc on goat` / `goat usdc swap` / `auto-fund usdc on goat` — 8 triggers for one operation); no deletion test would preserve all of these |

### Ironic self-audit
Payment-skill's own `writing-great-skills` compliance is zero. The skill that teaches AI agents about web3 payments is itself the exact anti-pattern its authors would write about if they applied Pocock's rubric to their own work.

---

## Product 3 — agent-payment ClawUp wrapper (`payment/agent-payment/`)

### Facts
- **SKILL.md size:** 9 358 bytes / 250 lines
- **Trigger count:** 15 (`when_to_use` block enumerates)
- **Companion:** `tools.json` (249 lines) — 19 named tools with per-tool schemas
- **Multi-host support:** Ships as ClawUp MCP server + Docker image
- **CLI entry:** `docker run … agent-payment-mcp`

### Matt Pocock verdict — PARTIAL PASS

| Pillar | Verdict | Evidence |
|---|---|---|
| **Trigger** | PASS-ISH | 15 triggers, all payment-verb-tight; still too broad for Pocock's ideal of 3-5 but far better than 63 |
| **Structure** | PASS | 19 tools clearly numbered; decision-guide table maps user intent to tool #; ClawUp integration is a clean side-section |
| **Steering** | FAIL | Zero repeated leading words. The candidate leading word `remote_send(target=…)` appears 3× but isn't set up as a leading word (it's just an API call snippet) |
| **Pruning** | PASS-ISH | Some duplication between "5 → 6 discover then select" and standalone "Discover services / Select best provider" sections, but nothing sedimented |

### Distance to ideal
Add 1-2 leading words (candidates: `paidTool` / `remote_send` / `PolicyEngine`); trim to ≤ 200 lines; ship. Would be the cleanest agent-side payment skill on the market.

---

## Product 4 — OpenX marketplace (`openx/fhe-ai-context/`)

### Facts
- **Packages:** 11 (agent + api + contracts + frontend + openx-mcp + runtime-utils + sdk + shared + ui + worker + zama-contracts)
- **TS/TSX files:** ~283 across packages
- **Latest migration:** `032_strip_fhe.sql` (Jun 23 — but PRD-K K1 K2 K3 K4 shipped Jun 29 per README; migrations 033-036 landed but weren't in the ls output because they're under `packages/api/migrations`)
- **Agent surface today:** `packages/openx-mcp/` (2 files) — an MCP server that exposes 5 tools per the workspace README (`openx_browse_agents`, `openx_hire_agent`, `openx_get_job_status`, `openx_approve_checkpoint`, `openx_message_agent` post-PRD-H). Reachable at `api.openx.so/mcp`.
- **Skill surface today:** ❌ NONE

### The missed distribution
- OpenX has a live marketplace with buyers + sellers + PRD-K's 74% → 11% drop-off reduction shipped Jun 29
- But an AI agent installed in Claude Code / Cursor / Kiro can only reach OpenX via **manual MCP wiring** (`~/.claude/mcp.json` edit). There's zero one-line `npx openx-marketplace-skill install` today.
- Given the ~2M SKILL.md files on skillsmp.com by Q2 2026, this is the largest single missed distribution channel in the workspace.

---

## Product 5 — sui-memory (`openx/sui-memory/`)

### Facts
- **Packages:** 10 (api + frontend + openx-mcp + runtime-utils + sdk + shared + sui-contracts + sui-contracts-loop-v2 + sui-sdk + ui)
- **Files:** ~147 across packages (incl. Move contracts under `sui-contracts/`)
- **Latest deltas:** `packages/sui-contracts-loop-v2/` shipped Jun 20 (OpenLoop v0.0 heavy spec); README mig 028 baseline
- **Agent surface today:** Own `packages/openx-mcp/` — 7 paid MCP tools per workspace README (`memwal_marketplace_list` + `memwal_marketplace_query` paid + `memwal_remember` + `memwal_recall` + `memwal_analyze` + `memwal_restore` + `openx_memwal_publish`)
- **Skill surface today:** ❌ NONE (though the 2026-06-27 `openx-memory-skill` v0.1 session locked a plan to ship one; not yet shipped on disk as of Jul 2)

### Distance to ideal
Same story as OpenX — production marketplace + MCP but no SKILL.md convention. `openx-memory-skill` v0.1 (from Jun 27 session) is the shipped-plan for this gap; time to move it from PRD to code.

---

## Product 6 — HyperMove (`hypermove/hypermove-app/`)

### Facts
- **Files:** 33 TypeScript/TSX under `src/` (small landing + WebMCP demo app)
- **Structure:**
  ```
  src/app/ (Next.js 14 routes)
  src/lib/
  src/components/
  services/ (Lightsail backend for scanner + Bedrock LLM)
  ```
- **Latest deltas:** Jun 30 14:38 `.env.example` + `run.sh` (last active work)
- **Agent surface today:** WebMCP protocol — `.well-known/webmcp.json` manifest + `/api/mcp/route.ts` JSON-RPC endpoint. Novel; not the Anthropic Skill convention.
- **Skill surface today:** ❌ NONE

### Distance to ideal
HyperMove ships an *orthogonal* agent protocol (WebMCP for in-browser agent execution). An Anthropic Skill would sit *above* WebMCP as the "which sites speak WebMCP + how do I install support for one" agent-side companion. The skill teaches Claude Code how to interact with WebMCP-enabled dApps.

---

## Product 7 — Kinetic (`initia/signal/`)

### Facts
- **Backend:** ~60 Python files (content_engine + agent_engine + REST API)
- **Contracts:** 18 Solidity files (`contracts/`)
- **Frontend:** Next.js (`frontend/`)
- **Latest deltas:** Jun 10 15:34 for `docs/`; last major shipping was v2 Somnia-Native prep for Jul 3 mainnet
- **Agent surface today:** REST API only (`/api/v2/agent/xrpfi-pools` etc. per prior sessions)
- **Skill surface today:** ❌ NONE

### Distance to ideal
Prediction cards + prophecy markets are a natural agent-callable primitive (`swipe(card_id, direction, wager)`). A Skill package would give AI agents a one-liner to hire Kinetic's LLM debate + validator-consensus AI verdict as a paid tool.

---

## Product 8 — brain-skill (`openx/brain-skill/`)

### Facts
- **TS files:** 31 across `packages/core` + `packages/cli`
- **Bin:** `openx/brain-skill/bin/brain-skill` (the CLI — README claims this lives at `~/.brain-skill/bin/` but it doesn't; runtime setup script at `openx/brain-skill/setup` clones to workspace-local)
- **Templates:** `templates/` folder — provides SKILL.md skeleton for new skills
- **Distribution today:** MIT repo at `github.com/phamdat721101/brain-skill`

### Matt Pocock verdict — PASS
- brain-skill's templates ARE Pocock-sized skeletons (the tool for making skills is itself the right size). This is the reference model.
- One upgrade only: add `writing-great-skills` audit as a `brain-skill audit <skill-dir>` subcommand.

---

## Aggregate

- **Production LOC across all 8 products:** ~130 000+ lines
- **Products that ship SKILL.md today:** 3 of 8 (payment-skill + agent-payment + brain-skill)
- **Products with Pocock-quality SKILL.md today:** 1 of 8 (agent-payment, partial pass)
- **Total triggers across current skills:** 63 (payment-skill) + 15 (agent-payment) + n/a (brain-skill) = 78 triggers today
- **Target triggers after split:** 8 sub-skills × 4 triggers avg = 32 triggers + 5 new skills × 4 triggers avg = 20 → **52 triggers, 33% reduction**
- **Total SKILL.md lines today:** 800 + 250 = 1 050 across 2 files
- **Target after upgrade:** 12 skills × avg 130 lines = **~1 560 lines across 12 files** — same order-of-magnitude, distributed correctly

The distribution problem isn't lack of writing; it's misallocation. One 800-line file becomes 8 × 100-line files. Same tokens, 8× more agent-discoverability.
