# 30 days of XRPFi developer infrastructure — n-payment SDK + paid-MCP + FXRP bridge

**From:** Pham Nim — independent builder, OverGuild contributor (Ho Chi Minh City)
**To:** XRPL Foundation / XRPL Commons / Ripple Developer Relations
**Date:** 2026-06-09
**Suggested email subject:** *30 days of XRPFi developer infrastructure — n-payment SDK + paid-MCP + FXRP bridge*

---

Hi XRPL team,

I'm an independent builder based in Ho Chi Minh City. Over the last 30 days I shipped a small but complete XRPFi developer-infrastructure stack — an npm SDK, two GitHub tools, three published guides, and a community pipeline through OverGuild. This is a one-page summary so you can place it quickly. Every claim links to a public artifact.

## How an agent pays an XRPL paywall — the working flow

```typescript
import { createPaymentClient } from 'n-payment';

const client = createPaymentClient({
  chains: ['xrpl-mainnet'],
  ows:    { wallet: 'my-agent' },
  xrpl: {
    seed:           process.env.XRPL_SEED,
    autoSwap:       true,                          // XRP → RLUSD via native AMM if RLUSD short
    maxSlippageBps: 100,
    treasury: { autoYield: true, minIdleBalance: '10', autoCreate: true },  // XLS-65 vault
  },
});

await client.fetchWithPayment('https://api.example.com/data');
```

```
HTTP 402 (need 5 RLUSD)
   │
   ▼
ensureTrustLine → readAccountState → swap.swap (drops → RLUSD via XRPL native AMM)
   → sendRLUSD (Payment to merchant) → retry HTTP with x-payment-tx
   → schedule debounced sweep into XLS-65 vault
```

Same `fetchWithPayment(url)` also handles the round-trip to Flare via FAssets:

```
XRP-on-XRPL  ──mintFXRP──▶  FXRP-on-Flare  ──redeemXRP + swap──▶  RLUSD-on-XRPL
            (1 XRPL Payment + 32-byte memo,    (AssetManagerFXRP.redeem +
             executor + FDC, ~30-90 s)          poll, ~3-8 min)
```

## What's shipped (n-payment SDK on npm, MIT)

[npmjs.com/package/n-payment](https://www.npmjs.com/package/n-payment) — v0.23.0 live, 36 published versions, ~765 weekly downloads.

| Version | Date | XRPFi capability added |
|---|---|---|
| v0.6.0 | 2026-05-12 | RLUSD payment client + **XLS-65 single-asset vault** lifecycle + DIA Oracle reads |
| v0.14 | 2026-05-22 | XRP→RLUSD **atomic swap** via native cross-currency `Payment` (slippage-bounded, fail-closed) + treasury yield-parity + 402-paywall adapter with per-wallet mutex |
| v0.15 | 2026-05-23 | **FXRP direct-minting bridge** on Flare Coston2 — one XRPL Payment + 32-byte memo → FXRP credited to a deterministic PersonalAccount |
| v0.19 | 2026-05-30 | **Paid MCP server** for AI agents (Claude / Cursor / Bedrock) + Flare x402 facilitator + gasless FXRP via custom EIP-712 forwarder |
| v0.22 | 2026-06-12 | RLUSD multichain via Wormhole NTT — **XRPL native + Ethereum + Base + Optimism + Ink + Unichain** in one `fetchWithPayment(url)` |
| v0.22.1 | 2026-06-20 | **Unified XRPFi corridor** — `xrpfi-mint-fxrp` / `xrpfi-redeem-then-swap` / `xrpfi-redeem-swap-then-bridge` round-trip across XRPL ↔ Flare ↔ EVM |

The SDK is the only one on npm that natively speaks RLUSD on XRPL *and* RLUSD on EVM as a single asset — agents that learn `n-payment` learn XRPL by accident.

## Developer tooling for XRPL builders

- **[xrpl-builder](https://github.com/phamdat721101/xrpl-builder)** — AI dev assistant for the XRPL ecosystem. **23 MCP tools** across 5 milestones (WASM / EVM Sidechain / Native + Hooks / Cross-Chain / Orchestrator). Pre-built ChromaDB embeddings of xrpl.org docs + XLS specs + Hooks reference, so a builder pointing Claude or Cursor at this MCP server gets context-grounded code generation out of the box.
- **[xrpl-cli-ng](https://github.com/phamdat721101/xrpl-cli-ng)** — full CLI for the XRPL ledger (account / wallet / payment / trust / offer / channel / escrow / check / clawback / credential / nft / multisig / oracle / ticket / deposit-preauth / mptoken / permissioned-domain / vault / did / amm). 270 commits, fork of `9oelM/xrpl-cli-ng` extended with a Claude Code dev container and AI-host wiring; every command is `--dry-run` and `--json` capable so AI agents and humans share the surface.
- **[payment-skill](https://github.com/phamdat721101/payment-skill)** — `npx -y github:phamdat721101/payment-skill` and any AI host (Claude Code, Kiro, Cursor, Gemini CLI, Windsurf, Continue, GitHub Copilot) gets the `xrpl_to_fxrp_bridge` MCP tool plus 38 other payment tools.

## Technical guides published (Substack)

1. **[Building Payment Services & Vault Management on XRPL](https://phamnim.substack.com/p/building-payment-services-and-vault)** *(2026-05-12)* — RLUSD payment service, XLS-65 vault lifecycle, 402 payment gateway, DIA Oracle yield tracking, treasury bot. Five working code blocks.
2. **[Bridge XRP to FXRP in one prompt](https://open.substack.com/pub/phamnim/p/bridge-xrp-to-fxrp-in-one-prompt)** *(2026-05-25)* — single AI-tool call (`xrpl_to_fxrp_bridge`) auto-discovers operator XRPL via `MasterAccountController`, encodes the 32-byte FAssets reference, submits the XRPL Payment, polls FXRP balance until it ticks up.
3. **[Ship a Paid MCP on Flare in 60 Seconds](https://phamnim.substack.com/p/ship-a-paid-mcp-on-flare-in-60-seconds)** *(2026-06-02)* — `createPaidMcpServer` + `paidTool` + EIP-3009 against `X402Facilitator` + Caddy/Let's Encrypt VPS deploy + nip.io DNS, idle balance auto-yields on Aave. Live demo: [mcp-service-gateway.vercel.app](https://mcp-service-gateway.vercel.app).

## Community work

[OverGuild](https://www.notion.so/overguild/OverGuild-2025-Recap-Building-the-Web3-Frontier-2d9f04bb7c7a8042a3bbfc214f30d353) is a Ho Chi Minh City Web3 builder community I contribute to. Through 2025–2026 we ran multi-chain bootcamp programming (Cardano Vietnam Builder Series #1–#8, Morph Build In! Payments hackathon support, Stellar SCF coaching, rolling office hours). OverGuild's `ai.overguild.com/agent-api` endpoint is the lighthouse-customer 402-paywalled endpoint that every n-payment release is regression-tested against. The next bootcamp cohort scope is XRPFi-shaped: AMM v2 (XLS-547) curve-aware routing + agent-as-LP self-funding loop on RLUSD/USDC.

## What I'd like to ask the XRPL team for

1. **A reference for XRPL Grants Wave 9.** Submission target: `n-payment v0.24` — XRPL AMM v2 (XLS-547) curve-aware routing + Concentrated-Liquidity position SDK + first agent CL-LP self-funding loop on RLUSD/USDC, ~$75K. 9-day sprint slot reserved end of June 2026, ahead of `featureAMMCurves` activation. Application draft available on request.
2. **Co-marketing the three guides on Ripple / XRPL Foundation channels.** Especially the FXRP-in-one-prompt and the XRPL-RLUSD-vault piece — the agent-developer audience is small enough today that a single signal-boost compounds.
3. **A workshop-mentor invitation to the next XRPL Apex / XRPL Hackathon.** I want to put `xrpl-builder` (MCP), `xrpl-cli-ng` (CLI), and the n-payment XRPFi corridor into a 90-minute hands-on session where every participant walks out with a paid agent that pays RLUSD on XRPL and mints FXRP on Flare.

## Verifiable artifacts

| | Link |
|---|---|
| n-payment v0.23.0 on npm | https://www.npmjs.com/package/n-payment |
| n-payment GitHub source | https://github.com/phamdat721101/n-payment |
| xrpl-builder (23 MCP tools) | https://github.com/phamdat721101/xrpl-builder |
| xrpl-cli-ng (XRPL CLI) | https://github.com/phamdat721101/xrpl-cli-ng |
| payment-skill (npx-installable) | https://github.com/phamdat721101/payment-skill |
| Live paid-MCP demo | https://mcp-service-gateway.vercel.app |
| Substack #1 — XRPL RLUSD + XLS-65 vault | https://phamnim.substack.com/p/building-payment-services-and-vault |
| Substack #2 — Bridge XRP to FXRP in one prompt | https://open.substack.com/pub/phamnim/p/bridge-xrp-to-fxrp-in-one-prompt |
| Substack #3 — Paid MCP on Flare in 60 seconds | https://phamnim.substack.com/p/ship-a-paid-mcp-on-flare-in-60-seconds |
| n-payment XRPL example (`xrpl-swap-demo.ts`) | https://github.com/phamdat721101/n-payment/blob/main/examples/xrpl-swap-demo.ts |
| n-payment XRPFi round-trip example | https://github.com/phamdat721101/n-payment/blob/main/examples/xrpfi-roundtrip-demo.ts |
| OverGuild 2025 Recap | https://www.notion.so/overguild/OverGuild-2025-Recap-Building-the-Web3-Frontier-2d9f04bb7c7a8042a3bbfc214f30d353 |

Happy to share the v0.24 grant draft, jump on a call, or come on-site to any XRPL community event.

— Pham

*[contact: email + Telegram/Discord — fill in before sending]*
