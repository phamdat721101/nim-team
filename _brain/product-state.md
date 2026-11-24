# bd-team · product state snapshot

> **Refreshed**: 2026-11-24 13:25 +07 (2026-11-24T06:25:48Z)
> **Generator**: [`scripts/product-status.sh`](../scripts/product-status.sh) — machine-authored, do not hand-edit
> **Purpose**: live mirror of workspace product monorepos so `/daily-research`, PRD sessions, and `/cash-gate` retros read real-time shipping state instead of stale `CLAUDE.md` claims
> **Regen cadence**: Mon-Wed-Fri primary + Sun weekly + ad-hoc via [`/product-sync` skill](../.claude/skills/product-sync/SKILL.md)

## Summary — 13 products

| Role | Product | Version | Branch | Last commit date | Last commit subject |
|---|---|---|---|---|---|
| CORE | ✅ n-payment | `0.31.0` | `main` | 2026-09-19 | chore: bump version to 0.31.0 |
| CORE | ✅ HyperMove | `0.1.0` | `main` | 2026-11-22 | feat(flashloan): data-only cycle quote with event-sourced state and hi |
| CORE | ✅ OpenX | `—` | `main` | 2026-07-25 | format answer to be more friendly |
| VARIANT | ❌ OpenX-S | — | — | — | **MISSING at `/Users/phamdat/openx/stellar-openx`** |
| LIGHTHOUSE | ❌ Kinetic (signal) | — | — | — | **MISSING at `/Users/phamdat/initia/signal`** |
| LIGHTHOUSE | ✅ openx-rollover | `0.1.0` | `main` | 2026-09-26 | first commit |
| SDK | ❌ brain-skill | — | — | — | **MISSING at `/Users/phamdat/openx/brain-skill`** |
| SDK | ❌ openx-builder-skill | — | — | — | **MISSING at `/Users/phamdat/openx/openx-builder-skill`** |
| SDK | ✅ payment-skill | `2.1.0` | `main` | 2026-09-23 | feat: add read-only DeFi position backtester |
| SDK | ✅ agent-payment | `3.0.0` | `main` | 2026-05-11 | upload first version of payment skill |
| EXAMPLE | ✅ test-payment | `1.0.0` | `main` | 2026-05-16 | upgrade Stellar Tutorial |
| LIGHTHOUSE | ❌ openx-deep-research-analyst | — | — | — | **MISSING at `/Users/phamdat/openx/openx-deep-research-analyst`** |
| COMMUNITY | ✅ OverGuild Page | `0.0.0` | `main` | 2026-08-24 | upgrade portfolio page |

---

## Per-product detail

### ✅ n-payment (CORE)

- Path: `/Users/phamdat/payment/n-payment`
- Blurb: Chain-agnostic SDK for agentic payments — one fetchWithPayment(url) call across 27 chains × 14 protocols × 5 stablecoin rails
- Branch: `main`
- Package version: `0.31.0`
- Last commit: `03021c0` on **2026-09-19** — chore: bump version to 0.31.0

Recent 10 commits:

```
03021c0 chore: bump version to 0.31.0
ec004db feat(research): add OnchainLendingResearchService + AutonomousDeFiAllocationVault (v0.31.0)
3da4f73 feat(xrpl): export T54 x402 facilitator surface (XrplFacilitatorClient + envelope codecs)
5817f85 v0.30.0 — MoneyGram-on-Stellar payment rail agent-kit (SEP-31 + SEP-38 + stellarAgentKit facade)
df4e3f8 fix RLUSD type error
0cd5cd6 v0.29.0 — XRPL RLUSD unified trustline (buyer + merchant)
63157ea v0.28.0 — XRPL x402 (T54 canonical, RLUSD-first)
5af71e3 docs(v0.27.1): chain-agnostic agentic-payment positioning
16886d7 v0.27.0 — OWS multichain wallet overhaul (CAIP-2-native + full lifecycle)
dd9b61d v0.25.0 — Celo CIP-64 fee abstraction + Mento corridor + Agent Visa
```

### ✅ HyperMove (CORE)

- Path: `/Users/phamdat/hypermove/hypermove-app`
- Blurb: iOS-for-agents: any web3 dApp becomes agent-callable via WebMCP + x402
- Branch: `main`
- Package version: `0.1.0`
- Last commit: `000f807` on **2026-11-22** — feat(flashloan): data-only cycle quote with event-sourced state and historical gas (M8 / PRD-D)

Recent 10 commits:

```
000f807 feat(flashloan): data-only cycle quote with event-sourced state and historical gas (M8 / PRD-D)
ff9c67d feat(flashloan): public arb universe tool with directed cycles and depth bands (M7 / PRD-B)
dbe31f5 feat(flashloan): arb ground truth job with verified tier and ordered event dataset (M6 / PRD-C)
bca21e6 feat(flashloan): topic scans, emitter authentication and persistent V4 Initialize index (M5b)
6e40306 feat(flashloan): arb contracts S1-S6, shared artifact cache and per-kind proof TTL (M5a)
033617c feat(flashloan): Morpho Blue lender, Pancake V3 callback and V3-flash self-route lock (M4 / A8)
929451d feat(flashloan): CREATE2-proven sizing, settled multicall reads and quote capability matrix (M3)
e4f41c0 feat(flashloan): reviewed Arbitrum discovery registry block (5 venues, 0-fee lenders)
4c2112b fix(flashloan): keep verified pools when the final canonicality check cannot run
a486a27 chore(flashloan): commit deployed v7/v8 working-tree baseline
```

### ✅ OpenX (CORE)

- Path: `/Users/phamdat/openx/fhe-ai-context`
- Blurb: App-Store-for-agents: per-task marketplace on Arbitrum + Fhenix + Phala TEE
- Branch: `main`
- Package version: (workspace monorepo — per-package versions inside `packages/*/package.json`)
- Last commit: `21ae8f7` on **2026-07-25** — format answer to be more friendly

Recent 10 commits:

```
21ae8f7 format answer to be more friendly
0875b2e simplify the process to run tasks after search
c05e818 refactor wallet credit
ad13d1f upgrade search resp to direct to agent detail
b4a163b refactor UI/UX to simplify for new user
9ec792e refactor db connect
dc9e627 refactor agent key
9dc91cd migrate to new server
d992b72 refactor(bedrock): switch text LLM path to Converse API + Amazon Nova Micro
5d512a9 refactor(bedrock): route model through BEDROCK_MODEL env var with cheapest default
```

### ❌ OpenX-S — MISSING (VARIANT)

- Expected path: `/Users/phamdat/openx/stellar-openx`
- Blurb: Stellar-native fork · MoneyGram MGUSD + BudgetVault + ZK Groth16
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ❌ Kinetic (signal) — MISSING (LIGHTHOUSE)

- Expected path: `/Users/phamdat/initia/signal`
- Blurb: Prediction-card AI on Somnia (marquee dApp)
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ✅ openx-rollover (LIGHTHOUSE)

- Path: `/Users/phamdat/openx/openx-rollover`
- Blurb: Roll-Over Sentinel UI — read-only DeFi position intelligence & deterministic rollover simulation on Arbitrum
- Branch: `main`
- Package version: `0.1.0`
- Last commit: `57b69a8` on **2026-09-26** — first commit

Recent 10 commits:

```
57b69a8 first commit
```

### ❌ brain-skill — MISSING (SDK)

- Expected path: `/Users/phamdat/openx/brain-skill`
- Blurb: URL/PDF/YouTube/file ingest primitive · Anthropic Skill · npx installable
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ❌ openx-builder-skill — MISSING (SDK)

- Expected path: `/Users/phamdat/openx/openx-builder-skill`
- Blurb: AutoAgent loop wrapper + one-command OpenX publish
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ✅ payment-skill (SDK)

- Path: `/Users/phamdat/payment/payment-skill`
- Blurb: One-line install web3 payment skill wrapping n-payment SDK (npm: n-payment-skill; MCP stdio + HTTP for 40+ agent hosts)
- Branch: `main`
- Package version: `2.1.0`
- Last commit: `270b322` on **2026-09-23** — feat: add read-only DeFi position backtester

Recent 10 commits:

```
270b322 feat: add read-only DeFi position backtester
059133a fix: bump CLI and MCP version to 2.1.0, align Flare spec test
3a360d9 Merge remote-tracking branch 'origin/fix/security-audit-round1'
ef1f678 Merge pull request #3 from phamdat721101/fix/security-audit-round1
1923cc3 upgrade faucet & working log
26042da feat: add read-only defi rollover decision engine
103ecd1 Merge pull request #2 from phamdat721101/fix/security-audit-round1
eaeceb9 feat: add read-only DeFi research tools (Aave, XRPL vault, Morpho, Pendle)
7e196ae Merge pull request #1 from phamdat721101/fix/security-audit-round1
789674c fix(deps): override ws to 8.21.0, 0 production vulns (F-06). Dev deps vitest 3.x kept stable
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

### ❌ openx-deep-research-analyst — MISSING (LIGHTHOUSE)

- Expected path: `/Users/phamdat/openx/openx-deep-research-analyst`
- Blurb: Google 'All Things Agentic' Hackathon wrapper app — Gemini 3.5 ADK orchestrator that composes HyperMove MCP + nim-skill + n-payment (XRPL RLUSD x402) for autonomous paywalled DeFi research
- Fix: clone the repo per `scripts/clone-products.sh` help text

### ✅ OverGuild Page (COMMUNITY)

- Path: `/Users/phamdat/overguild/overguild_page`
- Blurb: Web3 quest board & builder community portal for OverGuild HCMC (Retro RPG aesthetic + technical deep-dives on x402, EIP-3009, OWS, CDP)
- Branch: `main`
- Package version: `0.0.0`
- Last commit: `99f6e2f` on **2026-08-24** — upgrade portfolio page

Recent 10 commits:

```
99f6e2f upgrade portfolio page
d73125f fix build error
0c253d2 refactor page structure & share OpenX
c7835a5 publish content about OWS without key
44e18fc publish eip-3009 content
0def9c4 publish solver content
b47fea6 publish header data content
64775c7 publish to learn right wallet
5778583 publish content about x402 & browser-harness
a8a84d8 publish content about virtual address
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
