# 03 — Gaps to build next (Gstack-scored)

> The next-build queue, re-ranked around the locked revenue play ([`04`](./04-revenue-play-agent-payout-rail.md)) rather than the Jun 29 federator play. Each gap scored on the Gstack frames that most discriminate it.

## The re-ranked gap queue

| # | Gap | Composes | Effort | Revenue-critical? | Status |
|---|---|---|---|---|---|
| **G-A** | **Agent-earning ledger + `agentPayout()` + rake accounting** (NEW) | `paidTool` (earn) + `stellarAgentKit` (cash out) + `policy/AuditLog` (record) | ~30h | **YES — this IS the money** | Not built (glue over shipped pieces) |
| **G-B** | **Real AP2 / ERC-8004 signatures** (was G1) | `ap2/index.ts` + `goat/identity.ts` (ERC-8004) | ~20h | Yes — unlocks compliance tier | Placeholder (line 123-125) |
| **G-C** | **Settlement-asset choice** (`asset: XRP\|RLUSD\|USDC\|XLM\|MGUSD`) | `xrpl/x402-scheme` + `stellar/asset-router` + adapters | ~12h | Partial — makes payout asset-aware | Not built |
| **G-D** | **Unified onramp adapter** (offramp already shipped) | `offramp/` pattern mirrored for fund-in | ~16h | Partial — closes fund→earn→cashout loop | Onramp not built; offramp done |
| **G-E** | **Framework wrappers + AgentKit migrator** | thin wrappers over `PaymentClient` + `paidTool` | ~18h | No (distribution) | Not built |
| G-F | Marketplace federation primitive (`publishTo`) — was Jun 29 PRIMARY | `paidTool` + registry adapters | ~30h | **Demoted to distribution lever** (red-ocean revenue) | Not built |
| G-G | AdapterRegistry DX refactor (was G5) | `client.ts` | ~24h | No (DX/maintenance) | Not built |

## G-A — Agent-earning ledger + `agentPayout()` + rake (the revenue primitive)

**What it is**: the accounting/payout glue that turns the already-built earn side (`paidTool`) and cash-out side (`stellarAgentKit` MGUSD off-ramp) into a monetizable rail.

```ts
import { AgentEarningLedger, agentPayout } from 'n-payment';

// Every paidTool call an agent serves is recorded as an earning
const ledger = new AgentEarningLedger({ agentId, rakeBps: 75 }); // 0.75% platform rake

// Agent (or operator) cashes out — multi-rail, asset-aware
const receipt = await agentPayout({
  agentId,
  amount: ledger.available(),          // net of rake
  method: 'moneygram',                 // 'moneygram' | 'stablecoin' | 'fxrp-vault'
  asset: 'MGUSD',                       // settlement-asset choice (G-C)
  recipient: { country: 'VN', ... },    // SEP-31 fiat payout
});
```

- Records earnings per agent across all 27 chains (the `AuditLog` Merkle chain already exists in `policy/`).
- Deducts a **platform rake** (the revenue) before payout.
- Routes cash-out through `stellarAgentKit` (MGUSD/MoneyGram), a stablecoin transfer, or the Flare FXRP yield vault.

**Gstack discriminators**:
- **F1 cash flow: 3/3** — this is the *only* gap that directly creates revenue (the rake).
- **F3 asymmetric only-X: 3/3** — no competitor has multi-chain earn + physical-fiat cash-out in one primitive.
- **F10 convenience moat: 3/3** — one `agentPayout()` call vs hand-rolling settlement + off-ramp + accounting.
- **F11 composability: 3/3** — pure glue over shipped `paidTool` + `stellarAgentKit` + `AuditLog`.

## G-B — Real AP2 / ERC-8004 signatures

**What it is**: replace the djb2 placeholder in `ap2/index.ts` `sign()` with real EIP-712 (EVM) / Ed25519 (non-EVM) signing, keyed off `AP2Config.signingKey`, and dual-emit an ERC-8004 attestation via `goat/identity.ts`.

- **Why now**: AP2 is now FIDO-Alliance-governed (see [`02`](./02-market-intelligence.md)); real signatures are what make n-payment credible in the authorization layer the market is standardizing on — and they unlock the **compliance-as-a-service** revenue tier (verification + audit export).
- **Well-scoped**: the placeholder even names the intended impl (*"EIP-712 or Ed25519"*).

**Gstack discriminators**:
- **F7 burden-of-proof inverted: 3/3** — real signatures + audit export let n-payment *prove* an agent was authorized, inverting the trust question for enterprise buyers.
- **F9 structural forcing: 3/3** — FIDO governance + the Jun 12 26,000-agent supply-chain attack (prior workspace research) make attested authorization table-stakes, not optional.
- **F1: 2/3** — enables a revenue tier but isn't itself the primary rake.

## G-C — Settlement-asset choice

**What it is**: expose `asset: 'XRP' | 'RLUSD' | 'USDC' | 'XLM' | 'MGUSD'` as a first-class per-call parameter, defaulting intelligently by size/frequency (native token for high-frequency micropayments; stablecoin for invoices; MGUSD for cash-out). Driven by today's XRPL Rule #33 (agents rotating to native XRP).

**Gstack discriminators**:
- **F2 convergence: 3/3** — three chains' daily findings today (XRPL rotation, Flare FXRP, Stellar MGUSD) all point at asset-choice.
- **F10 convenience: 3/3** — the SDK picks the cheapest/fastest asset per payment.
- **F1: 1/3** — enables, doesn't monetize directly.

## G-D — Unified onramp adapter

**What it is**: mirror the shipped `offramp/` pattern for fund-in (Coinflow + Privy + MoonPay + Transak + Coinbase Onramp), completing the fund → earn → cash-out loop. OpenX PRD-K proved the impact (74% → 11% buyer drop-off with card-to-USDC).

**Gstack discriminators**:
- **F10 convenience: 3/3** — buyers fund with a card; agents earn; operators cash out — all in one SDK.
- **F1: 2/3** — indirect (drives volume that the G-A rake monetizes).

## G-E — Framework wrappers + AgentKit migrator

**What it is**: thin `/langchain`, `/vercel-ai`, `/crewai`, and `/agentkit-migrator` wrappers. The migrator is the timely one — OpenAI's AgentKit sunset (Nov 30 2026) creates a captive migration cohort asking "which payment SDK do I plug into?"

**Gstack discriminators**:
- **F4 leader-in-growing-space: 2/3** — captures a migration cohort but is a distribution move, not a moat.
- **F8 tail optionality: 3/3** — cheap wrappers that open multiple framework ecosystems.

## G-F — Marketplace federation primitive (demoted)

**What changed**: this was the Jun 29 PRIMARY. Given the crowded catalog layer ([`02`](./02-market-intelligence.md) §3), it's **demoted to a distribution lever** — ship `publishTo([...])` so n-payment-powered tools list everywhere (including Coinbase Agentic.Market + Cloudflare + Nevermined + Rail402), but do NOT build a hosted catalog to compete with them on discovery revenue. The revenue is the G-A rake on settlement, not a catalog rake.

- **F12 contrarian-defensible: 1/3 as a revenue play** (red ocean) but **3/3 as a distribution lever** (list everywhere, settle through n-payment).

## Recommended build order (v0.31 → v0.33)

1. **v0.31 — G-A** (`agentPayout()` + earning ledger + rake) + **G-C** (settlement-asset choice). *The revenue primitive + the asset-awareness it needs. ~42h.* Wire **OpenX as lighthouse.**
2. **v0.32 — G-B** (real AP2/ERC-8004 signatures) → unlocks the compliance-as-a-service tier. *~20h.*
3. **v0.33 — G-D** (onramp) + **G-E** (framework wrappers + AgentKit migrator) → close the loop + capture the migration cohort. *~34h.*
4. **G-F** (`publishTo` as distribution lever) folded in opportunistically — not a dedicated release.

**Total ~96h across 3 releases** — within a Q3 cadence at ~15h/week, and every hour composes shipped primitives rather than adding new chains.
