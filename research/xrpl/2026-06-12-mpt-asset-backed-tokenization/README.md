# 2026-06-12 — XRPL MPT (Multi-Purpose Token) deep-dive + asset-backed tokenization + technical comparison

**Date:** 2026-06-12  ·  **Owner:** Pham  ·  **Topic:** XRPL  ·  **Methodology:** Gstack 15-frame (Garry Tan) + AutoResearch + create-prd skill  ·  **Builds on:** [`../2026-06-11-xrpl-developer-ecosystem-pipeline/`](../2026-06-11-xrpl-developer-ecosystem-pipeline/) (Tequ playbook + XLS-x402 + 90-day pipeline)

## Why this session exists

Yesterday we locked the **how** for becoming an XRPLF org member (Tequ playbook → XLS-x402 + Vietnamese tutorials + rippled C++ patch). Today we go one layer deeper: **what tokenization primitive should the XLS-x402 standard ride on?**

The user pointed at two URLs:

1. [`xrpl.org/docs/use-cases/tokenization/creating-an-asset-backed-multi-purpose-token`](https://xrpl.org/docs/use-cases/tokenization/creating-an-asset-backed-multi-purpose-token) — practical "how to issue a T-bill MPT" guide
2. [`xrpl.org/docs/concepts`](https://xrpl.org/docs/concepts) — the conceptual hub (consensus + ledger + transactions + tokens + accounts + sidechains)

Then asked three questions:

- How is MPT being built in Web3 finance state Q2 2026, and which projects are using it?
- Understand XRP technically — how is it different from other blockchains?
- Apply Gstack 15-frame to identify integration plays

This package answers all three with primary-source grounding and ties the answer back to our existing portfolio (n-payment v0.6.0 → v0.23.0 + xrpl-builder + xrpl-cli-ng + payment-skill + the 2026-06-11 XLS-x402 90-day pipeline).

## The single discovery that changes everything

**Source-code re-scan revealed: `XrplVaultClient.getVaultInfo` already returns `sharesMPTId: v.MPTokenIssuanceID`.** Our `n-payment/src/xrpl/vault.ts` (XLS-65 single-asset vault client) is **already touching MPT primitives in production code** — vault shares ARE issued as MPTs under the hood. We just don't expose MPT issuance to consumers yet.

That means we are **closer to MPT-native shipping than we thought** — closer than any other agentic SDK in the market. The integration plays in this session are not a greenfield build, they are a 5-day exposure layer over code we already ship.

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 4 anchor moves + Gstack aggregate | ~250 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | What we already ship (vault.ts touches MPT IDs!) | ~200 |
| 2 | [`02-mpt-deep-dive.md`](./02-mpt-deep-dive.md) | XLS-33 + XLS-89 + XLS-94 + XLS-85 + XLS-96 mechanics | ~400 |
| 3 | [`03-mpt-adoption-state.md`](./03-mpt-adoption-state.md) | Q2 2026 web3 finance state + named projects (Ripple/Archax/FortStock) | ~280 |
| 4 | [`04-xrpl-concepts-deep-dive.md`](./04-xrpl-concepts-deep-dive.md) | Consensus + Ledger + Accounts + Sidechains + Storage | ~320 |
| 5 | [`05-technical-comparison.md`](./05-technical-comparison.md) | XRPL vs Ethereum/Solana/Sui/Cosmos/Bitcoin/Stellar — 11-row matrix | ~340 |
| 6 | [`06-gstack-integration-plays.md`](./06-gstack-integration-plays.md) | 5 plays × 15-frame + locked top 3 | ~340 |
| 7 | [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants | ~250 |

**Total ~2 380 lines.** Net new engineering effort over the 2026-06-11 plan: **~22h** (5-day MPT-issuance SDK module + XLS-89 metadata helper + 1 demo + 1 Vietnamese tutorial); the rest of the package is documentation/positioning that strengthens the existing 90-day XRPLF-membership pipeline without adding a sprint.

## Locked sentence (memorize)

> *MPT activated on XRP Ledger mainnet October 1, 2025 with 28 of 38 validators voting yes — the first protocol-native fungible-token standard purpose-built for institutional RWA tokenization with on-chain compliance, immutable on-chain JSON metadata (XLS-89), and a 192-bit issuance ID. n-payment is the only agentic-payment SDK whose vault module already returns `MPTokenIssuanceID` for vault shares (XLS-65 ↔ XLS-33 composition); we are five engineering days away from being the first agentic SDK in the world that can both (a) call `MPTokenIssuanceCreate` from `fetchWithPayment` autosweep and (b) settle x402 paywalls in MPT-denominated yield-bearing T-bill tokens. The XLS-x402 standard from yesterday's session rides on MPT as its asset-encoding layer; the technical-comparison section locks why no other L1 has the same compliance-on-token + sub-cent-fee + 3-5s-finality envelope.*

## How this composes with the rest of the workspace

| Surface | What this session unblocks |
|---|---|
| **n-payment v0.24** (XRPL AMM v2 — Jul 6 ship) | Adds MPT support to the AMM v2 swap path; T-bill MPT can be a quote asset on `RLUSD/T-BILL` pools |
| **n-payment v0.25** (Celo × x402 — Jul 16 ship) | No direct dependency; Celo and XRPL ship in parallel |
| **XLS-x402 standard** (2026-06-11 session) | Locks MPT as the asset-encoding layer for the standard envelope: x402 paywall denominated in any MPT, not just RLUSD |
| **OpenLoop** (Sui sister, Jul 1-30) | No XRPL dependency; runs in parallel |
| **arb-loop v0.0** (Jun 16 — Jul 15 sprint) | No XRPL dependency; runs in parallel |
| **xrpl-builder MCP** | Add 4 MPT tools (`mpt_issue` + `mpt_authorize` + `mpt_send` + `mpt_query`); one weekend |
| **payment-skill** | Add `MPTokenIssuanceCreate` recipe; one evening |
| **3 Vietnamese tutorials** (XRPL session) | One Vietnamese tutorial on "phát hành token bảo chứng tài sản trên XRPL bằng MPT" — slot in as week 5 of the 12-tutorial plan |

## Sub-PRD outputs land in n-payment

The integration plays in [`06-gstack-integration-plays.md`](./06-gstack-integration-plays.md) ship into n-payment as **v0.26 PRD package** (target ship: Jul 22, 2026 — six days after v0.25 Celo lands).

## What this session does NOT do

- ❌ Replace the 2026-06-11 XLS-x402 / Tequ-playbook / 90-day pipeline (this session **strengthens** that pipeline by anchoring it on MPT as the asset layer)
- ❌ Ship code (this is the spec package; engineering happens in n-payment v0.26 PRD package follow-up)
- ❌ Cover XLS-94 Dynamic MPT in depth (logged for v0.27 once XLS-94 advances past Draft)
- ❌ Replace the OpenLoop / arb-loop main sprints (XRPL is the side-channel pipeline)
