# 02 — xrpl-ai.org deep-dive

**Owner:** t54 Labs Inc. (the same company behind `docs.t54.ai`, the `xrpl-x402.t54.ai` facilitator HyperMove already integrates for XRPL settlement). **Confirmed via footer**: "T54 Labs Inc. is an official launch partner of Mastercard's Agent Pay for Machines."

## Site structure (4 nav items, verified via direct fetch)

```
xrpl-ai.org/
├── Index       — the live tracker (homepage; per mexc.com "tracks live x402 payment activity")
├── Build       — /build (developer-facing quickstart, not deep-fetched this session)
├── Resources   — /resources (the toolkit — fully captured below)
└── Directory   — /directory (live services agents can consume — the marketplace side)
```

## The confirmed live-index numbers (Jul 2026)

Cross-sourced from 6 independent outlets (kucoin.com, techtimes.com, mexc.com ×2, coingape.com) all covering the same t54.ai launch event:

| Metric | Value | Source |
|---|---|---|
| Total agentic x402 payments on XRPL | **1,000,000+** | XRP Ledger Foundation-confirmed milestone, all 6 outlets |
| Active merchants registered | **121** | techtimes.com |
| % of tx volume via top-3 providers | **77%** | techtimes.com |
| Named top-3 providers | **Heurist Mesh, LucyOS, AskSurf** | techtimes.com |
| Trust layer | **Mastercard Verifiable Intent** — signed, consent-bound agent authorization, cleared through t54's x402 Secure risk checks before settling on XRPL | xrpl-ai.org homepage direct quote |

This is a genuinely *live, dynamic* index — not a static docs page. It is the single best candidate source for HyperMove's missing "trending insight" primitive (G4).

## The complete `/resources` toolkit (captured verbatim via direct fetch)

### Section 1 — Developer tools & SDKs

| Tool | Status | What it is | Install/access |
|---|---|---|---|
| **x402-xrpl (TypeScript SDK)** | live | Express middleware (`requirePayment`) + `x402Fetch` buyer client + currency helpers + Verifiable Intent | `npm i x402-xrpl` |
| **x402-xrpl (Python SDK)** | live | FastAPI/Starlette helpers + presigned-payment client, mirrors TS ergonomics | `pip install x402-xrpl` |
| **t54 x402 Facilitator** | live | Hosted verify + settle for XRPL presigned payments. No custody, no API keys. Mainnet + testnet | `xrpl-x402.t54.ai` |
| **x402 Secure — Verifiable Intent** | live | Know-Your-Agent credential + owner→agent delegation + per-payment risk gating (L1-L3), enforced before settlement | `t54.ai/x402-secure` |
| **Verifiable Intent (spec)** | external | Open specification for cryptographic agent authorization in commerce — tamper-evident delegation chains binding agent actions to human-approved scope | `verifiableintent.dev` |
| **Virtuals — Agent Commerce Protocol (ACP)** | external | Cross-agent commerce standard for discover/contract/settle between agents. Live on Base today; **XRPL support coming soon** | `os.virtuals.io/acp/overview` |
| **RLUSD CLI** | live | Multi-chain (XRPL + Ethereum + L2s): trust lines + payments, native XRPL DEX & AMM trading, Uniswap + Aave on EVM, Wormhole bridging, encrypted wallets, x402 paid requests, JSON output | `github.com/t54-labs/rlusd-cli` |
| **XRPL CLI — xrpl-up** | external | Ripple's own CLI for XRPL local dev: local sandbox with pre-funded accounts, run scripts, manage snapshots, hit testnet/devnet, **has a Claude Code plugin** | `npm i -g xrpl-up` (`github.com/ripple/xrpl-up`) |
| **RLUSD Skills** | live | Claude/MCP agent skills wrapping the RLUSD CLI, with per-transaction spend caps | `github.com/t54-labs/rlusd-skills` |
| **ClawCredit** | beta | Agent-native credit, underwritten by t54's risk engine | `claw.credit` |
| **XRPL agentic-transactions docs** | external | Official XRPL guide: Agent Wallet Skill, Payments Skill, security model | `xrpl.org/docs/agents/getting-started-with-agentic-transactions` |
| **XRPL Docs MCP Server** | external | Official MCP server giving agents grounded access to XRPL documentation | `xrpl.org/resources/dev-tools/ai-tools` |
| **XRPL Commons — xrpl-dev-skills** | external | Community-maintained agent skills for XRPL development | `github.com/XRPL-Commons/xrpl-dev-skills` |

### Section 2 — Ship faster (accelerators/grants)

| Program | Type | What it is |
|---|---|---|
| **XRPL Commons — Aquarium & HAKS** | Accelerator | Residency + hackathons, including an AI & Blockchain track |
| **Tenity — XRPL Accelerator** | Accelerator | Cohort-based acceleration for XRPL builders |
| **Brinc — XRPL Hong Kong Accelerator** | Accelerator | Hong Kong accelerator for XRPL startups |
| **XRPL Grants** | Grants | Funding for open-source projects building on XRPL |
| **Ripple Swell** (formerly Apex) | Program | Ripple's flagship summit, now folds in the developer programming previously run as Apex |

## The t54.ai architecture (per `docs.t54.ai/docs/xrpl/overview`)

t54 explicitly frames its own stack as **3 layers, not competing**:

```
Trustline           = the risk + underwriting engine (decides WHEN an agent action is acceptable)
                          ↕ (bound together by)
X402 Secure          = binds evidence + payment requirements + settlement receipts to Trustline decisions
                          ↕ (built on top of)
XRPL tooling         = RLUSD Skills + RLUSD CLI + XRPL x402 Facilitator (the practical rails)
```

Direct quote: *"XRPL tools make payment and RLUSD operations possible. Trustline decides when an agent-mediated financial action is acceptable. X402 Secure connects those layers for paid API and facilitator flows by binding evidence, payment requirements, and settlement receipts to Trustline risk decisions."*

**Design philosophy (relevant to how HyperMove should model its own tools):** t54's tools are deliberately **deterministic** — they "return structured JSON, generate reviewable plans, and fail safely when a trust line, wallet, issuer, or payment requirement is wrong." This is the same design discipline HyperMove's `HttpProvider` base already follows (`softEmpty`/`fail`/`ok` envelope, never fabricate). The alignment is structural, not coincidental — both projects converge on the same "agents need fail-safe deterministic tools" principle.

## What this means for HyperMove

1. **HyperMove already has the settlement integration** (T54 facilitator, in `npayment-rails.ts` + `xrpl.x402.status` tool) — this session's work is entirely on the *discovery* and *insight* side, not settlement.
2. **xrpl-ai.org/resources is the canonical toolkit list a builder needs.** HyperMove should expose this as structured MCP data (a tool, not a static doc) so an agent can query it programmatically — this is N3.
3. **The live-index numbers (1M+/121/77%) are exactly the "trending insight" HyperMove is missing** — this is N4.
4. **xrpl-ai.org itself doesn't compete with HyperMove** — it's a discovery/settlement hub for XRPL specifically; HyperMove is a cross-chain MCP gateway (XRPL + Flare + GOAT + Stellar + EVM). The reference-integration angle (HyperMove citing/complementing xrpl-ai.org, potentially even consuming its Directory as an upstream data source in a future version) remains the right BD framing, consistent with the Jul 15 predecessor's positioning.
