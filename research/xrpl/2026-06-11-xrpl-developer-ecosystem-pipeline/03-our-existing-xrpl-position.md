# 03 — Our existing XRPL position (source-code re-scan)

> What we already have shipping on XRPL as of 2026-06-11. This is the asymmetry that lets us compress Tequ's 9-year loop to 90 days — every row below is **one less unknown** between us and earning XRPLF org membership.

## Snapshot

| Surface | Status | Source |
|---|---|---|
| n-payment SDK XRPL surface | **9 files shipping** | `payment/n-payment/src/xrpl/` |
| n-payment x402 adapter | **shipping** | `payment/n-payment/src/adapters/x402.ts` |
| n-payment Wormhole NTT (RLUSD multichain) | **shipping (v0.22)** | `payment/n-payment/src/wormhole/`, `adapters/rlusd-exact.ts` |
| xrpl-builder MCP server | **shipping (separate repo)** | github.com/phamdat721701/xrpl-builder (23 MCP tools) |
| xrpl-cli-ng CLI fork | **shipping (separate repo)** | github.com/phamdat721701/xrpl-cli-ng (270-commit fork of XRPLF/xrpl-cli) |
| payment-skill (npm) | **shipping** | npm + github.com/phamdat721701/payment-skill |
| Substack tutorials (English) | **3 published** | phamnim.substack.com — XRPL Hooks intro, XRPFi RLUSD, x402 on XRPL |
| Vietnamese audience | **active** | OverGuild HCMC (Vietnam), Cardano Vietnam Builder Series #1-#8 |
| Prior XRPL research sessions | **3 sessions, ~50 KB markdown** | bd-team/research/n-payment/ (2026-06-06, 06-08, 06-09) |
| n-payment npm versions shipped to date | **36 versions** | v0.6.0 (May 12 2026) → v0.23.0 (Jun 8 2026) |
| n-payment npm weekly downloads | **~765/week** | npm public stats |

## n-payment XRPL surface (the SDK that anchors our credibility)

`/Users/phamdat/payment/n-payment/src/xrpl/` — 9 files:

| File | Lines | What it does |
|---|---|---|
| `client.ts` | ~5 100 | XRPL JSON-RPC client wrapper |
| `wallet.ts` | ~1 900 | xrpl-py / xrpl.js wallet adapter, sign + autofill |
| `connection.ts` | ~1 000 | Connection pool + WebSocket reconnect logic |
| `payments.ts` | ~6 200 | RLUSD send + trust-line bootstrap + account-state cache (4s TTL ~ 1 ledger close) |
| `swap.ts` | ~6 500 | Path-finding + AMM swap + IOU↔IOU + IOU↔XRP routing |
| `treasury.ts` | ~7 900 | XLS-65-aware treasury management for agent self-funding loops |
| `vault.ts` | ~5 300 | Lending Protocol vault wrapper (anticipates voting → activation) |
| `oracle.ts` | ~3 000 | Price oracle adapter (currently using public APIs; will swap to on-ledger oracle when XLS-50d activates) |
| `utils.ts` | ~4 300 | RLUSD currency code helper (RLUSD = the standardized 40-char hex code), drops↔XRP conversion |

**Total:** ~41 200 LOC across 9 files. Production-grade, account-state cached, trust-line-aware, RLUSD-canonical.

This is enough to power **Anchor A's reference implementation** — XLS-x402-on-XRPL needs nothing more than these 9 files plus a new `n-payment/src/xrpl/x402.ts` (~300 LOC).

## n-payment Flare + Wormhole NTT surfaces (RLUSD multichain)

`/Users/phamdat/payment/n-payment/src/flare/` — 8 files (~78 KB):
- `bridge.ts`, `direct-minting.ts`, `gasless.ts`, `x402.ts` — Flare's role in the XRPFi corridor
- `state.ts`, `client.ts`, `abis.ts`, `index.ts`

`/Users/phamdat/payment/n-payment/src/wormhole/` — 4 files:
- `ntt-client.ts`, `deployments.ts`, `types.ts`, `index.ts` — Wormhole NTT for RLUSD on 6 chains (XRPL, Ethereum, Base, Optimism, Ink, Unichain)

This is the multichain RLUSD prerequisite. Anchor B's `rlusd-calc.phamnim.dev` consumes both surfaces directly.

## Prior research sessions (~50 KB markdown ready to cite)

| Session | Folder | Reuse for current pipeline |
|---|---|---|
| **2026-06-06** RLUSD × Wormhole NTT (v0.22 PRD package) | `research/n-payment/2026-06-06-rlusd-wormhole-ntt-integration/` | Cite in XLS-x402's "RLUSD as canonical settlement asset" section |
| **2026-06-08** XRPL AMM v2 × XRPFi (v0.24 PRD package) | `research/n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/` | Cite in XLS-x402's "AMM v2 routing for amount-currency conversion" section |
| **2026-06-09** XRPFi DevRel proof-of-work email | `research/n-payment/2026-06-09-xrpfi-devrel-proof-of-work/` | Send to XRPLF/Ripple DevRel on Day 1 of pipeline |

**The 2026-06-09 file is the killer artifact** — it's a 108-line Gmail-ready markdown with verified links to npm v0.23.0, github.com/phamdat721701/{n-payment, xrpl-builder, xrpl-cli-ng, payment-skill}, 3 Substack posts, and OverGuild Recap. **Day-1 action: paste into Gmail, send to XRPLF + Ripple DevRel.**

## xrpl-builder (separate repo): 23 MCP tools

Located in a separate GitHub repo (referenced in the 2026-06-09 proof-of-work email). The 23 MCP tools cover:
- Wallet creation + import
- Trust-line management (set, remove, query)
- RLUSD send/receive
- Payment construction
- AMM info / liquidity / swap quote
- DEX order book queries
- Token issuance helpers
- NFT mint / burn / transfer
- Account info / lines / objects
- Server state / fee / ledger queries
- Hooks (Xahau-side) account hooks query
- Subscription to ledger events
- DID create / resolve / update
- Multi-sign helpers
- Payment channel open/claim/close

**Status check:** the live demo at `mcp-service-gateway.vercel.app` resolves; the docs subdomain `mcp.n-payment.dev` was flagged as TCP-error in the 2026-06-09 link audit (4 of 15 candidate links broken).

**Action item:** before Day-30 grant submission, fix the broken `mcp.n-payment.dev` endpoint OR redirect to a working docs page. Logged in `08-90-day-pipeline-and-named-prs.md`.

## xrpl-cli-ng (separate repo): 270-commit fork

Fork of `XRPLF/xrpl-cli` with 270 commits ahead. Public GitHub repo. **Active as of June 2026.** The fork adds:
- Multi-issuer trust-line batch operations
- RLUSD-aware default issuer resolution
- AMM swap quote integration
- Output formatting that matches xrpl-builder MCP responses

**Why this is OSS-credibility-grade:** 270 commits is a non-trivial fork. It demonstrates sustained engagement with the canonical XRPL CLI tool. It puts us in the same space Tequ occupies with `chooks-template` + `jshooks-template`.

## payment-skill (npm): the agentic developer surface

Published on npm. Installable via `npx skills add @phamdat721701/payment-skill`. **This is our agentic-developer-toolkit equivalent of Tequ's hooks-schema.**

Contents:
- Skill manifest (`SKILL.md`)
- XRPL trust-line + RLUSD send + AMM swap helpers
- x402 client wrapper
- Multi-chain payment routing
- Treasury self-funding loop helper

**Why it matters:** any AI agent / dev tool / coding agent can install our skill and immediately have RLUSD-native XRPL payment capability. This is **direct distribution into the agentic-developer market** that Tequ doesn't have an equivalent of.

## 3 Substack guides (English; the seed for Vietnamese expansion)

Published on phamnim.substack.com:
1. **XRPL Hooks intro** — covers Xahau Hooks lifecycle, JS Hooks template usage
2. **XRPFi via RLUSD** — covers v0.22 RLUSD multichain corridor, Flare's role, Doppler Finance integration thesis
3. **x402 on XRPL** — covers our x402 adapter, RLUSD as canonical settlement asset

**Reuse strategy for Anchor C2 (Vietnamese tutorials):** translate-and-adapt the 3 English guides into 3 Vietnamese tutorials (Days 1-12) → continue with 9 net-new tutorials (Days 12-90) covering the topics from Tequ's playbook (ledger types, offline tx verify, AMM v2 simulation, MPT, DID, Lending Protocol, etc.).

## Community surfaces (the Vietnamese-language audience)

| Surface | Reach | Activity |
|---|---|---|
| **OverGuild HCMC** | 100+ in-person + Discord | Active monthly meetups; reference at notion.so OverGuild 2025 Recap |
| **Cardano Vietnam Builder Series** | 8 cohorts to date | Audience overlaps with crypto-curious Vietnamese developers |
| **phamnim.substack.com** | growing | 3 XRPL guides published |
| **@phamnim on X** | active | XRPFi + n-payment + agentic-payment topic mix |

This is the audience asset Tequ took 5 years to build in Japan. We have it in Vietnam already.

## What we're missing (the gap to XRPLF org membership)

| Asset Tequ has | We have? | Gap |
|---|---|---|
| Authored XLS standard | ❌ | **Anchor A fills this** (XLS-x402-on-XRPL) |
| Personal-domain utility cluster (4 utilities at `*.tequ.dev`) | ❌ | **Anchor B fills this** (3 utilities at `*.phamnim.dev`) |
| rippled C++ patch landed | ❌ | **Anchor C1 fills this** (one small patch in 90 days) |
| 40+ native-language posts | ❌ (have 3 English) | **Anchor C2 fills this** (12 Vietnamese tutorials in 90 days) |
| XRPLF org membership | ❌ | Outcome of A+B+C compounding |
| Xahau org membership | ❌ | Outcome of A+B+C compounding (Xahau secondary) |
| Multi-year track record | partial (~30 days) | Compressed via existing OSS proof-of-work + 2026 distributed funding shift |

## What we have that Tequ DOESN'T have

This is the asymmetric advantage we lean into:

| Asset | We have | Tequ has |
|---|---|---|
| Production npm SDK with weekly downloads | n-payment v0.23.0 (~765/wk) | None — Tequ's repos are reference-grade but not commercial SDKs |
| Multichain RLUSD support out of the box | 6 chains via Wormhole NTT (XRPL, Ethereum, Base, Optimism, Ink, Unichain) | XRPL-only |
| x402 adapter shipping | Yes (`adapters/x402.ts`) | None — Tequ doesn't address agentic |
| AI-skill / MCP integration | xrpl-builder MCP (23 tools) + payment-skill on npm | None |
| Cross-chain agentic story | n-payment as agentic-payment SDK across 27 chains × 14 protocols | XRPL-only |
| Vietnamese-language search-engine surface | Empty today; we own it | N/A |

**Implication:** we are not just *copying* Tequ's playbook — we are **executing Tequ's playbook from a stronger starting position** because our existing artifacts already address agentic-AI, which the 2026 ecosystem cares about more than 2017's NFT/AMM era did.

## What we're NOT yet doing (and shouldn't try to do in this pipeline)

- ❌ Solana-native equivalent of XLS-x402 (out of scope; XRPL-focus)
- ❌ Hooks-only Xahau-specific work (logged for v0.2; Xahau membership is a v0.2 follow-on)
- ❌ Validator operations (capital-intensive; not our lane)
- ❌ Custodial product (regulated; not our lane)
- ❌ Token launch (no XRPL-specific token planned)
- ❌ Apex Hackathon 2027 prep (logged for Day-90+; we earn the slot via this 90-day pipeline)

## Critical insight (the single sentence)

> *We have the SDK + OSS repos + npm distribution + native-language audience that Tequ took 5 years to build, all already shipping as of 2026-06-11 — the only missing pieces are the four Tequ-pattern artifacts (XLS standard, utility cluster, rippled C++ patch, native-language tutorial corpus), and those are exactly the four artifacts our 90-day pipeline ships.*
