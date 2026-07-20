# 03 — XRPL: specific valuable MCP output for builders

**Research task 4.** Grounded in: HyperMove `providers/real.ts` (current 7 XRPL reads) + `xrpl-sources.ts` (18-entry corpus) + `npayment-rails.ts` (T54 RLUSD settlement) + verified web (ripple.com XRPL AI Starter Kit, xrpl.org agentic-payments-x402, docs.t54.ai) + workspace XRPL v4.14 (Jul 15, source-labeled).

## Verified XRPL state a builder needs to know (Jul 2026)

- **RLUSD dominates XRPL stablecoins** — 56.1% / 863.2M (thestreet); the flippening is **migration not growth** (Ethereum RLUSD peaked $1.25B Mar → $660M Jul, −47%, while total supply held ~$1.53B → rules out redemptions; beincrypto/bitget). A 2nd stablecoin is outgrowing RLUSD ("breakout trend is not RLUSD", coinmarketcal).
- **XLS-65 SAV / XLS-66 Lending in ACTIVE voting** — 22.86% / 20% (SOIL racing to be the first native app). **Not yet mainnet-callable** — a builder-critical gate.
- **RWA on XRPL = $4B** (Evernorth). **x402 on XRPL is official + governed** — Ripple is now a **Premier Member of the x402 Foundation under Linux Foundation** (alongside Visa + Mastercard, Jul 14, verified 247wallst/beincrypto); 1M+ agentic x402 payments; agents pay in **both XRP and RLUSD** (ripple.com).
- **Rule #33** — agentic settlement is rotating RLUSD → native XRP for high-frequency micropayments (no trustline, deterministic fee).
- **T54** (Ripple-backed) ships RLUSD Skills + RLUSD CLI + the XRPL x402 Facilitator (`xrpl-x402.t54.ai` — /verify + /settle, no API keys). HyperMove already integrates it for settlement.

## The 7 XRPL builder-valuable outputs (the upgrade beyond 7 generic reads)

| Tool | Tier | What it returns | Why a builder needs it |
|------|------|-----------------|------------------------|
| **`xrpl.mpt.issuance`** | R | Read a Multi-Purpose Token (XLS-33) issuance object: outstanding amount, flags (canLock/canClawback/canTransfer), on-chain metadata, holder count | Every RWA/stablecoin issuer on XRPL needs live issuance state; n-payment `vault.ts` already returns `MPTokenIssuanceID` |
| **`xrpl.vault.info`** | R | XLS-65 single-asset-vault state (shares = MPTs), supplied/liquid balances | Vault + lending builders; the XLS-65 vault backs RWA yield strategies |
| **`xrpl.lending.status`** | R | XLS-66 lending-protocol loan/broker state **+ amendment-vote status** (is XLS-65/66 live on mainnet yet? currently 22.86%/20% voting) | The build-gate read: "can I call this on mainnet TODAY?" — nothing else answers it |
| **`xrpl.amendments`** | R (**resource**) | Enabled/voting amendments (fixCleanup, XLS-65/66) as a subscribable MCP resource | Feature-gate awareness; subscribe to "notify me when XLS-66 activates" |
| **`xrpl.settlement.quote`** | S | Given an amount, compare cost/finality of settling in **RLUSD vs native XRP** (trustline required? fee? current agentic rotation per Rule #33) | The decision-ready output that turns raw reads into a settlement build choice; directly implements Rule #33 |
| **`xrpl.x402.status`** | R | T54 facilitator health + supported assets + the builder's own paid-endpoint readiness (RLUSD trustline present? treasury funded?) | HyperMove already talks to T54 on the settlement side — expose its status as a read for builders wiring x402-on-XRPL |
| **`xrpl.builder.brief`** | S (**prompt**) | Compose all of the above + the 18-entry corpus + news into a decision-ready brief | The synthesis tier — the user's literal ask |

## Example `xrpl.builder.brief` output (decision-ready, verify-gated)

> **XRPL builder state (2026-07-15, source-labeled):** RLUSD is the dominant stablecoin at 56.1% / 863.2M (thestreet) — but its lead is migration-driven, and a 2nd stablecoin is outgrowing it (coinmarketcal), so don't hard-code RLUSD-only. Settle via T54 x402 (`xrpl-x402.t54.ai`, no API keys) in **RLUSD for invoices, native XRP for high-frequency micropayments** (Rule #33: no trustline, deterministic fee). **MPT (XLS-33) is live** for RWA/token issuance. **XLS-65 vault / XLS-66 lending are NOT yet mainnet** (22.86% / 20% in amendment voting) — build against testnet, gate your mainnet path on activation. RWA on-ledger = $4B (Evernorth). x402 is now Linux-Foundation-governed with Ripple a Premier Member — building on the governed standard is a durability signal. *Every number above traces to a fetched source; the nim-enforcer verify gate blocks the brief from shipping if any on-chain read failed or a figure is unlabeled.*

## Differentiation vs Ripple's XRPL AI Starter Kit

Ripple's kit (verified ripple.com) is **Phase 1 = docs MCP + Claude skills + x402** on XRPL only. HyperMove v3.0 XRPL is **live state + amendment-gate + settlement-asset decision + synthesis + already-integrated T54 settlement**, and it aggregates XRPL alongside Flare + GOAT. Complementary, not competing: HyperMove can even consume the XRPL Docs MCP as an upstream corpus source. The reference-integration angle (HyperMove as a T54 / XRPL AI Hub partner surface) is the BD play (K3 in the build-with-products layer).

## Implementation note (feeds the PRD)

XRPL reads are keyless JSON-RPC (already wired). The 7 new outputs are: (a) 4 new methods on the existing `createXrpl()` provider (`account_objects` filtered to MPTokenIssuance + Vault; `ledger_entry` for amendments via the `feature`/`amendments` API; a synthetic `x402.status` that pings the T54 facilitator health endpoint), (b) `xrpl.settlement.quote` as a synthesis handler (reads trustline + fee + Rule #33 policy), (c) `xrpl.builder.brief` as a synthesis handler composing reads + corpus + news, cache-optimized via nim-cache. Amendment status via `feature` command (rippled admin) or the public `amendments` ledger entry.
