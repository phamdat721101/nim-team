# bd-team · product state snapshot

> **Refreshed**: 2026-07-16 09:04 +07 (2026-07-16T02:04:03Z)
> **Generator**: [`scripts/product-status.sh`](../scripts/product-status.sh) — machine-authored, do not hand-edit
> **Purpose**: live mirror of workspace product monorepos so `/daily-research`, PRD sessions, and `/cash-gate` retros read real-time shipping state instead of stale `CLAUDE.md` claims
> **Regen cadence**: Mon-Wed-Fri primary + Sun weekly + ad-hoc via [`/product-sync` skill](../.claude/skills/product-sync/SKILL.md)

## Summary — 10 products

| Role | Product | Version | Branch | Last commit date | Last commit subject |
|---|---|---|---|---|---|
| CORE | ✅ n-payment | `0.30.1` | `main` | 2026-07-12 | feat(xrpl): export T54 x402 facilitator surface (XrplFacilitatorClient |
| CORE | ✅ HyperMove | `0.1.0` | `main` | 2026-07-15 | upgrade output for MCP |
| CORE | ✅ OpenX | `—` | `main` | 2026-07-15 | upgrade search resp to direct to agent detail |
| VARIANT | ❌ OpenX-S | — | — | — | **MISSING at `/Users/phamdat/openx/stellar-openx`** |
| LIGHTHOUSE | ✅ Kinetic (signal) | `—` | `main` | 2026-06-10 | upgrade prediction card mode |
| SDK | ✅ brain-skill | `0.3.0` | `main` | 2026-05-17 | refactor to generate output to upload |
| SDK | ❌ openx-builder-skill | — | — | — | **MISSING at `/Users/phamdat/openx/openx-builder-skill`** |
| SDK | ✅ payment-skill | `2.1.0` | `fix/security-audit-round1` | 2026-07-03 | fix(deps): override ws to 8.21.0, 0 production vulns (F-06). Dev deps  |
| SDK | ✅ agent-payment | `3.0.0` | `main` | 2026-05-11 | upload first version of payment skill |
| EXAMPLE | ✅ test-payment | `1.0.0` | `main` | 2026-05-16 | upgrade Stellar Tutorial |

---

## Per-product detail

### ✅ n-payment (CORE)

- Path: `/Users/phamdat/payment/n-payment`
- Blurb: Chain-agnostic SDK for agentic payments — one fetchWithPayment(url) call across 27 chains × 14 protocols × 5 stablecoin rails
- Branch: `main`
- Package version: `0.30.1`
- Last commit: `3da4f73` on **2026-07-12** — feat(xrpl): export T54 x402 facilitator surface (XrplFacilitatorClient + envelope codecs)

Recent 10 commits:

```
3da4f73 feat(xrpl): export T54 x402 facilitator surface (XrplFacilitatorClient + envelope codecs)
5817f85 v0.30.0 — MoneyGram-on-Stellar payment rail agent-kit (SEP-31 + SEP-38 + stellarAgentKit facade)
df4e3f8 fix RLUSD type error
0cd5cd6 v0.29.0 — XRPL RLUSD unified trustline (buyer + merchant)
63157ea v0.28.0 — XRPL x402 (T54 canonical, RLUSD-first)
5af71e3 docs(v0.27.1): chain-agnostic agentic-payment positioning
16886d7 v0.27.0 — OWS multichain wallet overhaul (CAIP-2-native + full lifecycle)
dd9b61d v0.25.0 — Celo CIP-64 fee abstraction + Mento corridor + Agent Visa
a6767f7 chore(release): v0.23.0
60d4ff7 upgrade to support to work with iUSD
```

### ✅ HyperMove (CORE)

- Path: `/Users/phamdat/hypermove/hypermove-app`
- Blurb: iOS-for-agents: any web3 dApp becomes agent-callable via WebMCP + x402
- Branch: `main`
- Package version: `0.1.0`
- Last commit: `4a0d35e` on **2026-07-15** — upgrade output for MCP

Recent 10 commits:

```
4a0d35e upgrade output for MCP
a04b029 feat: single-model monetization + local-first agent-skills
890211e feat(xrpl): XRPL builder skills — free xrpl-search + paid xrpl-research-pro (Exa, RLUSD/x402)
31d9b73 docs: add MCP Gateway guide, docs index, and /llms.txt route
fcffc72 feat(tools): working /tools skill catalog + harness runtime + route rename + MCP hardening
6b45ade feat(ui): gradient hero-first homepage, auto-looping MCP demo, connect-page CTAs, hypermove.xyz rebrand
0e565b6 refactor: remove telemetry service and roadmap page
5e76063 feat(mcp): real MCP transport + Stellar/XRPL data + n-payment settlement + agentic tools
aa62fdf Merge pull request #9 from phamdat721101/fix/mcp-protocol-headers
ea9122f fix(mcp): add Mcp-Protocol-Version header + CORS expose for Streamable HTTP compliance
```

### ✅ OpenX (CORE)

- Path: `/Users/phamdat/openx/fhe-ai-context`
- Blurb: App-Store-for-agents: per-task marketplace on Arbitrum + Fhenix + Phala TEE
- Branch: `main`
- Package version: (workspace monorepo — per-package versions inside `packages/*/package.json`)
- Last commit: `ad13d1f` on **2026-07-15** — upgrade search resp to direct to agent detail

Recent 10 commits:

```
ad13d1f upgrade search resp to direct to agent detail
b4a163b refactor UI/UX to simplify for new user
9ec792e refactor db connect
dc9e627 refactor agent key
9dc91cd migrate to new server
d992b72 refactor(bedrock): switch text LLM path to Converse API + Amazon Nova Micro
5d512a9 refactor(bedrock): route model through BEDROCK_MODEL env var with cheapest default
2deb89e fix(studio-memory): filter no-op failed dream runs from history
ac21944 fix(skill-audit): auto-derive leading_word from name/endpoint_path
9dec099 fix(studio): remove double AppShell wrapper
```

### ❌ OpenX-S — MISSING (VARIANT)

- Expected path: `/Users/phamdat/openx/stellar-openx`
- Blurb: Stellar-native fork · MoneyGram MGUSD + BudgetVault + ZK Groth16
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ✅ Kinetic (signal) (LIGHTHOUSE)

- Path: `/Users/phamdat/initia/signal`
- Blurb: Prediction-card AI on Somnia (marquee dApp)
- Branch: `main`
- Package version: (workspace monorepo — per-package versions inside `packages/*/package.json`)
- Last commit: `24860fc` on **2026-06-10** — upgrade prediction card mode

Recent 10 commits:

```
24860fc upgrade prediction card mode
f66b730 upgrade to support GOAT testnet
b7a6da2 remove unused code
f3896b6 resolve sw to call api
2581700 upgrade to support to add Arb signal and Sodex vault
9bc0e36 refactor unused code
dbaba29 refactor x-layer integation
e824621 refactor gem scanner schema
532b69c upgrade to track Sodex history
fc15e2b upgrade to support to trade with Sodex
```

### ✅ brain-skill (SDK)

- Path: `/Users/phamdat/openx/brain-skill`
- Blurb: URL/PDF/YouTube/file ingest primitive · Anthropic Skill · npx installable
- Branch: `main`
- Package version: `0.3.0`
- Last commit: `39ca8d4` on **2026-05-17** — refactor to generate output to upload

Recent 10 commits:

```
39ca8d4 refactor to generate output to upload
76ff1fc upload first ingest version
```

### ❌ openx-builder-skill — MISSING (SDK)

- Expected path: `/Users/phamdat/openx/openx-builder-skill`
- Blurb: AutoAgent loop wrapper + one-command OpenX publish
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ✅ payment-skill (SDK)

- Path: `/Users/phamdat/payment/payment-skill`
- Blurb: One-line install web3 payment skill wrapping n-payment SDK (npm: n-payment-skill; MCP stdio + HTTP for 40+ agent hosts)
- Branch: `fix/security-audit-round1`
- Package version: `2.1.0`
- Last commit: `789674c` on **2026-07-03** — fix(deps): override ws to 8.21.0, 0 production vulns (F-06). Dev deps vitest 3.x kept stable

Recent 10 commits:

```
789674c fix(deps): override ws to 8.21.0, 0 production vulns (F-06). Dev deps vitest 3.x kept stable
0ec3922 fix(security): F-02 encrypted wallet only, F-03 confirm threshold enforcement, F-04 remove sudo from installer
ea0931f fix(security): F-01 signing guard, F-08 seeds, F-09 bind localhost, F-10 redaction, F-11 testnet safety
34f0226 v2.0: trust upgrade — encrypted keystore, policy gate, audit, bearer MCP
172e59e simplify document
c2efc29 feat(xrpl-rlusd): bump n-payment to ^0.29.1 + RLUSD x402 testnet demos
70dd39d feat(iusd): add iusd_bridge — USDC EVM → iUSD on Initia (n-payment v0.23)
3ed5374 feat(xrpfi): add xrpfi_redeem_bridge — FXRP→XRP→RLUSD via Wormhole NTT
f7a2c02 support to get faucet
9f859e6 feat(morph): unify morph_pay tool + bump n-payment to >=0.18.0
```

### ✅ agent-payment (SDK)

- Path: `/Users/phamdat/payment/agent-payment`
- Blurb: Web3 payment skill + MCP server for AI agents — 13 tools · GOAT Network x402 · ERC-8004 identity · ClawUp multi-agent coordination
- Branch: `main`
- Package version: `3.0.0`
- Last commit: `db82dbe` on **2026-05-11** — upload first version of payment skill

Recent 10 commits:

```
db82dbe upload first version of payment skill
```

### ✅ test-payment (EXAMPLE)

- Path: `/Users/phamdat/payment/test-payment`
- Blurb: Reference dApp using n-payment SDK — dual-protocol demo (Base Sepolia x402 + Tempo Testnet MPP); canonical hello-world for fetchWithPayment(url)
- Branch: `main`
- Package version: `1.0.0`
- Last commit: `6dbee8e` on **2026-05-16** — upgrade Stellar Tutorial

Recent 10 commits:

```
6dbee8e upgrade Stellar Tutorial
148ff89 upgrade to support test with stellar
bc6ab7d upload sample implementation
```

---

## How to read this file

- ✅ = git repo cloned + healthy
- 🟡 = directory exists but not a git repo (unusual; likely a symlink or WIP scaffold)
- ❌ = path missing on this box — cannot participate in `/daily-research` or PRD scoring accurately

**Staleness check.** When a product's *Last commit date* is more than 3 days older than *Refreshed* at the top, the product is either quiescent OR work is on a feature branch (check *Branch*).

**Drift check.** When `CLAUDE.md` describes a sprint as "planned" but this file shows commits landing that sprint's target already, the workspace log is stale — patch `CLAUDE.md` per `/product-sync` Phase 3.

**Do not hand-edit this file.** Regenerate before every daily-research session:

```bash
bash scripts/product-status.sh          # writes _brain/product-state.md
bash scripts/product-status.sh --diff   # diff against previous snapshot
```

## Cross-references

- `.claude/skills/product-sync/SKILL.md` — skill that invokes this script + prompts CLAUDE.md patches
- `scripts/clone-products.sh` — sibling verification (existence check only)
- `CLAUDE.md` — workspace context patched from this snapshot
- `_brain/README.md` — this file gets read into the Monday morning brain routine
