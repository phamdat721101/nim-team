# 2026-06-12 — OWS wallet v0.27 overhaul — multichain agent-wallet integration for n-payment SDK

**Date:** 2026-06-12 22:32 +07  ·  **Owner:** Pham  ·  **Topic:** cross-product (wallet substrate touches every chain n-payment supports)  ·  **Methodology:** Gstack 15-frame (Garry Tan) + AutoResearch + create-prd  ·  **Builds on:** 2026-06-12 mcp-generator + 2026-06-12 MPT + 2026-06-11 XLS-x402 + every prior n-payment chain session

## Why this session exists

The user pointed at three Open Wallet Standard surfaces:
- [`x.com/OpenWallet`](https://x.com/OpenWallet) (the project's account, run by MoonPay)
- [`github.com/open-wallet-standard/core`](https://github.com/open-wallet-standard/core) (Rust core + bindings, 344 ⭐ / 90 forks, v1.3.2 Apr 20 2026)
- [`docs.openwallet.sh/doc.html?slug=06-wallet-lifecycle`](https://docs.openwallet.sh/doc.html?slug=06-wallet-lifecycle) + [`07-supported-chains`](https://docs.openwallet.sh/doc.html?slug=07-supported-chains)

Then asked: **"learn deeply, find the missing point, update the OWS wallet service in n-payment SDK for the latest version, with a massive goal of making it simple to integrate any OWS-supported chain."**

Source-code re-scan (logged in [`01-source-code-context.md`](./01-source-code-context.md)) shows our current OWS integration at `n-payment/src/ows/wallet.ts` is **EVM-only and sign-only** — wraps `eip155:*` CAIP-2 namespace, exposes only `signTransaction` / `signMessage` / `transferERC20`. **Of OWS's 11 chain families and 11 lifecycle operations, we cover 1 chain family and 3 operations.** That's the gap.

OWS just hit two material milestones:

1. **MoonPay launched MoonAgents Desktop App on macOS** (Jun 3 2026) — "connect ChatGPT or Claude Account, give your AI agent the power to move value, set automations, use artifacts, and create skills"; first widely-distributed consumer surface for OWS wallets
2. **SEP-2752 proposal** (Neeraj Prasad / MoonPay, Jun 3 2026) — "make cryptographic proof-of-possession a first-class client authentication mechanism in MCP, via RFC 9421"

Plus the broader Q2 2026 numbers (logged in [`03-market-intelligence.md`](./03-market-intelligence.md)):
- **165M x402 transactions across 69 000 active agents** (Coinbase Apr 2026 disclosures)
- **Three-layer agent commerce stack** locked into production: Google A2A + Anthropic MCP + x402
- **Zerion CLI** (May 14 2026) ships agent-wallet CLI; **Pay.sh CLI** (Solana Devs May 11 2026) works with Gemini/Claude Code/Codex/Openclaw/Hermes; **Dawn Labs acquired by MoonPay** (May 11)

This is the convergence window for OWS to become the agent-wallet standard. **n-payment is the right SDK to bridge OWS-the-spec to every chain n-payment already speaks** — but only after we close the EVM-only gap.

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 4 anchor moves + Gstack aggregate | ~210 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | n-payment OWS surface today + CAIP-2 mapping table per chain | ~210 |
| 2 | [`02-ows-deep-dive.md`](./02-ows-deep-dive.md) | OWS spec — 11 chain families + 11 lifecycle operations + policy + key isolation | ~290 |
| 3 | [`03-market-intelligence.md`](./03-market-intelligence.md) | Web3 agentic Q2 2026 — x402 165M tx, 3-layer stack, OWS ecosystem moves | ~270 |
| 4 | [`04-gap-analysis.md`](./04-gap-analysis.md) | What we ship vs OWS spec — 7-row capability matrix | ~180 |
| 5 | [`05-design-and-gstack.md`](./05-design-and-gstack.md) | 5 candidate designs scored 15-frame; locked design + 4 anchors | ~280 |
| 6 | [`06-pre-mortem-and-roadmap.md`](./06-pre-mortem-and-roadmap.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + 90-day pipeline | ~230 |

**Total ~1 670 lines.** Net new engineering effort: **~52h over a 7-day sprint**, locked **Sep 22-28 2026** (after mcp-generator Sep 8-15 + a 1-week gap to absorb feedback).

## Locked sentence (memorize)

> *MoonPay open-sourced OWS on March 23, 2026 with PayPal + Ethereum Foundation + 15 contributors backing it; 165 million x402 transactions have cleared across 69 000 active agents (Coinbase April 2026); the three-layer agent commerce stack (Google A2A + Anthropic MCP + x402) is locked. **n-payment ships an OWS wallet adapter today that covers exactly 1 of OWS's 11 chain families and 3 of its 11 lifecycle operations** — `eip155:*` only, sign-only, no create / import / export / backup / restore / recover / rotate / discover / lock / unlock / policy / key. v0.27 closes the gap: a CAIP-2-native `OwsWallet` that auto-resolves any of the 11 OWS chain families to the right derivation path + signing interface, exposes the full lifecycle, and gives every n-payment caller one config flag (`ows: { wallet: 'agent-treasury' }`) to talk to EVM + Solana + XRPL + Sui + Bitcoin + Cosmos + Tron + TON + Spark + Filecoin + NEAR — every chain n-payment already supports plus three (Tron, TON, Spark, NEAR) we don't yet, automatically reachable as soon as the user installs `@open-wallet-standard/core`. We become the only agentic-payment SDK whose wallet primitive is the OWS spec rather than a per-chain hand-roll.*

## The four anchor moves

| Anchor | What ships | Sprint | Effort |
|---|---|---|---|
| **A1** `OwsWallet` v2 — CAIP-2-native multichain adapter | Replaces `n-payment/src/ows/wallet.ts` with a CAIP-2-resolving wrapper that calls into OWS's signing interface for any chain family | Sep 22-25 | ~20h |
| **A2** Full lifecycle exposure (create / import / export / backup / restore / recover / rotate / discover / lock / unlock + policy + key) | New `n-payment/src/ows/lifecycle.ts` exposing the 11 OWS lifecycle operations as a typed TS API | Sep 25-26 | ~12h |
| **A3** 11-chain reference demos + per-chain adapter mounts | One example per chain family showing `fetchWithPayment` → OWS-signed tx; new `n-payment/examples/ows/` directory | Sep 26-27 | ~12h |
| **A4** Substack #13 + Vietnamese tutorial + DM MoonPay/OWS DevRel | Post: "n-payment + OWS = one config flag, eleven chains, full lifecycle"; outreach to OpenWallet account + Neeraj Prasad + Kevin Arifin | Sep 27-28 | ~8h |

## Gstack 15-frame aggregate

**~43/45** — workspace 2nd-tier ship-ready, ties OpenLoop + Venice v0.27 + arb-loop heavy + MPT + mcp-generator. Detail in [`05-design-and-gstack.md`](./05-design-and-gstack.md). Locked design **D2+D5** (CAIP-2-native wallet + full lifecycle exposure) at 42/45 design-level.

## How this composes with the rest of the workspace

| Surface | What this session unblocks |
|---|---|
| **n-payment v0.22-0.25** (every chain rail) | Each existing rail (XRPL / RLUSD / iUSD / Stellar / Celo / Initia / Flare / Solana / Morph / SpaceRouter / Wormhole) gets OWS-wallet support automatically once v0.27 ships |
| **n-payment v0.26** (MPT — yesterday's session) | OWS-on-XRPL means the MPT issuance flow can use the user's OWS-managed XRPL wallet (no separate seed config) |
| **mcp-generator** (today's earlier session) | Generated MCP servers can default `ows: { wallet: ... }` for the buyer's wallet binding — fewer config knobs |
| **OpenLoop / arb-loop** | Both can offer "Sign in with OWS" as the buyer-side wallet primitive — single mnemonic across Sui (OpenLoop) + Arbitrum (arb-loop) |
| **payment-skill** (npm) | Cross-link in skill catalog: `ows` skill + `payment-skill` + `mcp-generator` form a 3-skill bundle |
| **2026-06-11 XLS-x402** | XLS-x402-on-XRPL spec gains a worked example: "buyer wallet = OWS xrpl-mainnet account" |
| **bd-team `_brain/`** | bd-team's own agent treasury becomes an OWS wallet (eats own dogfood) |

## What this session does NOT do

- ❌ Fork OWS or contribute to OWS core (we're consumers, not maintainers; aligning with the spec is the play)
- ❌ Replace MoonPay's CLI (`ows`); we wrap it via the existing CLI driver pattern
- ❌ Add policy authoring UX (defer to v0.28; v0.27 reads existing policies)
- ❌ Cover OWS Hardware Security Module / Secure Enclave bindings (defer until OWS core ships HSM bindings)
- ❌ Compete with MoonAgents Desktop App (we're the SDK layer; MoonAgents is the consumer surface)
- ❌ Wait for SEP-2752 (the MCP signature proposal) before shipping — we ship v0.27 against current OWS spec, then layer SEP-2752 in v0.28 if it lands

## Day-1 measure of success

After Day 1:
- Topic + session folder live ✅
- 4 anchors locked
- Three DMs drafted: @OpenWallet (cite our v0.27 plan as the SDK-binding showcase) + @neerajprasad (offer to be a SEP-2752 reference impl) + @kevarifin (Dawn Labs / MoonPay agents lead — partner DM)

After Week 1:
- v0.27 PRD package skeleton in `payment/n-payment/docs/v0.27/`
- CAIP-2 → OWS chain-family resolver spec in repo
- 1 working smoke test for the new `OwsWallet` v2 against testnet on at least 2 non-EVM chains

If those three artifacts ship by Jun 19, this session is a hit.
