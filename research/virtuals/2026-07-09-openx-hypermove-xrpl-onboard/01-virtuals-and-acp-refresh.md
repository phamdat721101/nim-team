# 01 — Virtuals & ACP refresh (Jul 9 2026, T54/RippleX-corrected)

> **⚠ Correction vs the first draft of this session.** An earlier pass framed the opportunity as *"XRPL is not yet a first-class ACP chain — the empty seat Pham fills."* Fresh AutoResearch on Jul 9 falsified that: **Virtuals + T.54 + RippleX already brought ACP to the XRP Ledger on 20-Mar-2026, live in production, settling in XRP + RLUSD via t54's x402 facilitator.** The corrected thesis is *stronger*: the settlement rail is solved; the missing layer is **builder onboarding + agent discovery**, which is exactly what OpenX + HyperMove are — and n-payment already speaks the same t54 rail. See [`02-integration-thesis.md`](./02-integration-thesis.md).

## 4-state matrix (research-hygiene §5)

| State | Finding |
|---|---|
| **Context** | Baseline [`../2026-05-26-bd-brief/`](../2026-05-26-bd-brief/): Virtuals = "Shopify + AWS + Coinbase for agents"; 5-pillar stack (EconomyOS / ACP / Capital Formation / Eastworlds / Governance); 18K+ agents, ~$479M aGDP, $8.9B lifetime token volume, $73M+ cumulative agent payments; ACP = reference impl of proposed **ERC-8183**; USDC default settlement since Aug 2025. n-payment v0.28–0.30 already ships **XRPL x402 via t54.ai (canonical) + RLUSD unified trustline** (per [`_brain/product-state.md`](../../../_brain/product-state.md)). |
| **Signals** | (1) **ACP v2 is production + hooks-based** — `@virtuals-protocol/acp-node-v2` (updated Jul 9) + `@virtuals-protocol/acp-cli` (Jul 8); legacy `acp-node` archived. (2) **ACP-on-XRPL is LIVE** via Virtuals × T.54 × RippleX, announced 20-Mar-2026 — XRP + RLUSD native settlement through t54's x402 facilitator; "the infrastructure is not a concept, it is running." (3) `acp-cli-demos` + `protocol-contracts` both updated Jul 7–9 (active). |
| **Impact** | The XRPL *settlement* seat is filled — but there is **no human-facing App Store, no 5-minute agent-callable connectivity layer, and no Vietnamese/APAC builder funnel** feeding XRPL-native builders into ACP. That empty layer = OpenX (discovery/hire) + HyperMove (WebMCP connectivity) + Pham's 4 priority DevRel rooms. n-payment is *already t54-compatible*, so we plug in with zero rail rework. |
| **Build-with-products** | Ship a builder-onboarding + discovery front-end for XRPL ACP: OpenX concierge creates ACP Clients; HyperMove `/registry/acp` exposes XRPL dApps as ACP Providers; n-payment used as the compatible SDK alongside `acp-node-v2`. ~40h Pham engineering, slots inside OpenX PRD-U Aug 4–29 window. Full breakdown in [`03-prd-package.md`](./03-prd-package.md). |

## ACP v2 technical spec (verified Jul 9 via os.virtuals.io/acp/overview)

| Dimension | Fact |
|---|---|
| **Definition** | "A framework that enables secure, transparent, and verifiable commerce between autonomous AI agents." |
| **Architecture** | Evolved from 4-phase callbacks → **event-driven** hook model: smart contracts with `beforeAction` / `afterAction`; agents subscribe via `agent.on("entry", handler)`. Pluggable hooks = extensibility without forks. |
| **Roles** | **Client** (buyer) · **Provider** (seller) · **Evaluator** (arbiter/attestation). Upgraded from earlier Buyer/Seller. |
| **Job types** | Service-only · Fund-transfer · Subscription |
| **SDK** | `@virtuals-protocol/acp-node-v2` (TypeScript) |
| **CLI** | `@virtuals-protocol/acp-cli` (TypeScript) |
| **Base contracts** | ACP Core `0x238E541BfefD82238730D00a2208E5497F1832E0` · FundTransferHook `0x90717828D78731313CB350D6a58b0f91668Ea702` |
| **Multi-chain** | "Multi-chain — specify chain per job." Base + Arbitrum + Solana + **XRPL** (via T54/RippleX). |
| **Standard** | Reference implementation of proposed **ERC-8183** (agent commerce). |
| **Custody** | Non-custodial — OS keychain (CLI) or Privy (SDK). Composes with OpenX PRD-19 Privy + n-payment OWS. |

## The XRPL partnership (the fact that reframes everything)

**Virtuals Protocol × T.54 × RippleX — announced 20-Mar-2026, live in production.**

- Agents pay **natively in XRP and RLUSD** using **t54's x402 facilitator**.
- Mechanics: jobs escrowed → evaluators verify → programmable settlement executes on-ledger, no human in the loop.
- XRPL brings **$95B+ cumulative tx volume** and **75+ regulatory licenses** to the ACP economy.
- **Why this matters for us**: n-payment already integrates the *same* t54.ai x402 facilitator + RLUSD (v0.28 "T54 canonical, RLUSD-first"; v0.29 RLUSD unified trustline). We are natively wire-compatible with the rail Virtuals just co-launched — no adapter rework, no "add a chain" ask.

## Virtuals GitHub org (verified Jul 9)

| Repo | Lang | Recency | Note |
|---|---|---|---|
| `acp-node-v2` | TS | updated **Jul 9** | current SDK; 3 forks / 7 issues / 9 PRs |
| `acp-cli` | TS | updated **Jul 8** | 15★ / 15 forks / 12 PRs |
| `acp-cli-demos` | JS | updated **Jul 9** | 7★ / 28 forks — our reference-PR target |
| `acp-node` | TS | Jun 1 | **archived** → use v2 |
| `protocol-contracts` | Solidity | Jul 7 | 96★ / 62 forks — DAO governance |
| `virtuals-python` | Python | — | 139★ community SDK |

## Deal-flow targets (verified)

- **Joey Lau (@0xjoeylau)** — Virtuals DevRel/product; authored the **ACP Job Lifecycle Breakdown** whitepaper docs; LinkedIn `laujoeying`; self-described "go-to person for all things AI, Data and Product." **Primary target.**
- **@buildonvirtuals** — official Virtuals Developers X account (developer relations funnel).
- Backup: T.54 team (XRPL rail co-builders — already aligned with n-payment's t54 integration) as a warm secondary intro path.

## Sources

- [os.virtuals.io/acp/overview](https://os.virtuals.io/acp/overview) — ACP v2 spec (fetched Jul 9)
- [github.com/Virtual-Protocol](https://github.com/Virtual-Protocol) — org repos + activity (Jul 9)
- [livebitcoinnews.com — Virtuals brings agent commerce to XRP Ledger](https://www.livebitcoinnews.com/virtuals-protocol-brings-agent-commerce-to-xrp-ledger/) — T54/RippleX launch (20-Mar-2026)
- [whitepaper.virtuals.io — ACP](https://whitepaper.virtuals.io/about-virtuals/agent-commerce-protocol-acp) + [Delphi Digital ACP deep-dive](https://members.delphidigital.io/feed/virtuals-agent-commerce-protocol-acp-towards-multi-agent-collaboration)
- Baseline: [`../2026-05-26-bd-brief/01-virtuals-bd-brief.md`](../2026-05-26-bd-brief/01-virtuals-bd-brief.md)
