# 05 — GOAT: specific valuable MCP output for builders + the missing GOAT rail

**Research task 6.** Grounded in: verified web (goat.network/news/the-goat-stack, /news/meet-hypermove, docs.goat.network/docs/agents/overview) + n-payment `goat/` module (paths+acquisition+lending+identity, per workspace) + workspace GOAT v3.8 (Jul 13, source-labeled). Current HyperMove GOAT = **ZERO data adapter + ZERO settlement rail**.

## The strategic fact: GOAT funds HyperMove, and HyperMove's MCP exposes none of it

Verified goat.network/news/meet-hypermove: *"HyperMove's n-payment SDK lets autonomous agents pay for APIs using Bitcoin as collateral — without ever touching a private key — in a single call. As the **second project in the GOAT AI Builder Grants Program**, it unifies x402 payments, ERC-8004 identity, BTC lending, and the Open Wallet Standard into one integration."*

So the funder's own chain is absent from the funded product's MCP gateway. Closing this is a product gap **and** a relationship/BD imperative. And n-payment already ships the `goat/` module (paths + acquisition + lending + identity), so ~70% of the code exists — the MCP just needs to surface it.

## Verified GOAT state a builder needs to know

- **GOAT Stack** (goat.network/news/the-goat-stack): *"value that settles on Bitcoin... reaches all the way up to a payment an agent makes in a single HTTP request."* 6 layers: Bitcoin L1 settlement → **BitVM2** (trust-minimized non-custodial zkRollup) → **zkMIPS/Ziren** proving → decentralized PoS sequencer + **goat-geth** EVM execution → **native BTC yield** → app layer (x402 + AgentKit/ERC-8004).
- **Real BTC-denominated yield** from real network activity (goat.network/, verified).
- **Agent Infrastructure** (docs.goat.network/docs/agents/overview): *"durable identity, machine-speed payments, and a practical runtime surface on top of Bitcoin-secured settlement."*
- **x402**: 165M payments / $50M / 69K agents (spring 2026, binance) — GOAT builds x402 for merchant payments + AgentKit/ERC-8004 for agent developers. Canton Validator Operator (workspace v3.8).

## The 7 GOAT builder-valuable outputs (all NEW)

| Tool | Tier | What it returns | Why a builder needs it |
|------|------|-----------------|------------------------|
| **`goat.chain.*`** | R | Generic goat-geth EVM reads (balance/block/tx) — GOAT is EVM-compatible | Immediate win: add `goat` to `EVM_CHAIN_IDS`, generic reads work with zero new code |
| **`goat.yield.rate`** | R | Native BTC-denominated yield rate + how it's generated (real network activity) | A builder parking treasury BTC on GOAT needs the live rate + source; n-payment `goat/lending.ts` already does BTC lending |
| **`goat.settlement.status`** | R | BitVM2 state / Bitcoin-settlement finality guarantee ("value settles on Bitcoin") | The GOAT Stack differentiator — is my payment truly Bitcoin-secured? |
| **`goat.identity`** | R | Agent ERC-8004 identity + reputation on GOAT (durable identity per Agent Infra docs) | Verify a counterparty agent before transacting; n-payment `goat/identity.ts` |
| **`goat.lending.position`** | R | BTC-collateral position + available USDC just-in-time borrow | The "pay for APIs with BTC-as-collateral, no private key" flow — expose its READ side; n-payment `goat/lending.ts` + `acquisition.ts` |
| **`payments.settle` (GOAT rail)** | **A** | Settle an MCP payment on GOAT (goat-mainnet, USDC or BTC-backed) | **The missing settlement rail** — makes HyperMove dogfood GOAT: funded by GOAT, settling on GOAT |
| **`goat.builder.brief`** | S (**prompt**) | Compose settlement-status + yield + identity + corpus + news into a decision-ready GOAT brief | Synthesis tier |

## The dogfood move: wire the GOAT settlement rail (Tier A)

Today `npayment-rails.ts` settles on EVM (base/arbitrum/optimism/polygon USDC) + XRPL (RLUSD via T54). **GOAT is EVM-compatible (goat-geth)**, so the GOAT rail is a new entry in the `USDC` map + `resolveEvmChain` map (~1 config change) plus wiring n-payment's shipped `goat/` module. The narrative payoff is exact: *HyperMove, the 2nd GOAT AI Builder Grant project, settles its own MCP payments on GOAT with Bitcoin-secured finality.* This is the single most defensible line in the whole package (F5 authenticity + F2 convergence: the funder relationship is real, dated, and verifiable).

## Example `goat.builder.brief` output

> **GOAT builder state (2026-07-13, source-labeled):** GOAT gives you **Bitcoin-secured settlement** — value settles on Bitcoin via BitVM2 + zkMIPS proving, and that guarantee reaches up to a single-HTTP-request agent payment (goat.network/news/the-goat-stack). Park treasury in **native BTC yield** from real network activity (`goat.yield.rate` for the live number). Pay for APIs with **BTC-as-collateral, no private key**, via n-payment in one call — HyperMove itself runs on this as the 2nd AI Builder Grant project. Durable **ERC-8004 identity + reputation** is built in. x402 has cleared 165M payments / $50M / 69K agents (spring 2026, binance). *Verify gate: settlement-finality claims require a live BitVM2/chain read, not a doc paragraph.*

## Implementation note (feeds the PRD)

1. Add `goat`/`goat-testnet` to `EVM_CHAIN_IDS` + `createGoat()` on the `HttpProvider` base (goat-geth RPC) → generic reads immediately.
2. GOAT-native methods (`yield.rate`, `settlement.status`, `identity`, `lending.position`) via `eth_call` to GOAT contracts + n-payment `goat/` module functions (already shipped: paths/acquisition/lending/identity) — dynamic-imported like the existing n-payment settlement path.
3. GOAT settlement rail: add `goat-mainnet` to the `USDC` map + `resolveEvmChain` in `npayment-rails.ts`; reuse the EIP-3009 path (goat-geth is EVM) OR n-payment's BTC-collateral path.
4. `goat-sources.ts` corpus (GOAT Stack, Agent Infra overview, x402 docs, BitVM2, native BTC yield) mirroring `xrpl-sources.ts`.
