# 2026-06-10 — n-payment v0.25 × Celo x402 Integration

**Topic:** [n-payment](../README.md)
**Date:** 2026-06-10 (Wednesday)
**Owner:** Pham
**Status:** Research locked. Engineering sprint scheduled Jul 7 → Jul 16 (10 days, dual-shipped after v0.24 XRPL AMM v2 lands Jul 6).
**Methodology:** Gstack 15-frame + AutoResearch 8-segment + brain-skill ingest of 8 primary Celo sources.

---

## Locked sentence

> *Circle minted the dollar. Mento minted the world. Celo built the only L2 where an AI agent pays for an API in USDC and pays the gas in the same USDC — one balance, one transaction, sub-cent fees, one-second finality, ERC-8004 identity already on-chain. n-payment is the only agentic-payment SDK that exposes that primitive — `fetchWithPayment(url)` on Celo means the agent never holds CELO, never bridges, never fails for "out of gas," and qualifies for Celo Citizenship after 10 000 calls.*

---

## Three "first-and-only" claims

1. **First agentic SDK with native fee abstraction.** Every other chain in n-payment (Base, Arbitrum, Optimism, Ink, Unichain, BNB, Solana, Stellar, XRPL, Morph, GOAT, Initia, Flare) requires the agent to hold the chain's native gas token in addition to its payment asset. On Celo, one asset (USDC, USDT, or USDm) covers both gas and payment via the `feeCurrency` adapter address — a Celo-only L2 protocol primitive (CIP-64).
2. **First SDK with built-in Celo Agent Visa attribution.** Every `fetchWithPayment` call counts toward the agent's Tourist → Work → Citizenship tier. v0.25 ships an `agentVisa.txCount` + `agentVisa.volumeUsd` accumulator that mirrors the on-chain criteria, plus a `npx n-payment celo:visa-status` CLI surface.
3. **First SDK with composable Mento corridor.** The 25 Mento local-currency stables (cKES, cREAL, eXOF, etc.) become a stablecoin acceptance lane for merchants in 25+ countries. PayRouter v4 picks Mento → USDC via the on-chain Mento Broker when buyer holds a local stable but the merchant wants USDC.

---

## Files in this session

| # | File | Purpose |
|---|---|---|
| 00 | [`README.md`](./README.md) | This index |
| 01 | [`01-agentic-market-intelligence-2026-06-10-celo.md`](./01-agentic-market-intelligence-2026-06-10-celo.md) | AutoResearch 8-segment scan refresh with Celo angle |
| 02 | [`02-celo-stack-and-x402-teardown.md`](./02-celo-stack-and-x402-teardown.md) | Deep teardown of Celo's L2 + x402 + ERC-8004 + Mento + fee abstraction + Agent Visa |
| 03 | [`03-celo-integration-thesis.md`](./03-celo-integration-thesis.md) | Integration thesis, locked claims, three "first-and-only" math |
| 04 | [`04-prd-outline-v025-celo-x402.md`](./04-prd-outline-v025-celo-x402.md) | 5-PRD engineering outline (chains+adapter / fee abstraction / Mento corridor / Agent Visa accumulator / release+grants) |
| 05 | [`05-gstack-15-frame-celo-scorecard.md`](./05-gstack-15-frame-celo-scorecard.md) | Apply Gstack 15-frame methodology — scoring n-payment × Celo |
| 06 | [`06-30-60-90-plan-and-grants.md`](./06-30-60-90-plan-and-grants.md) | 30/60/90 rollout + Frontier Pool ($25K USDm) + Agent Visa Citizenship pursuit |

---

## Critical numbers

| Metric | Value | Source |
|---|---|---|
| Celo Mainnet chainId | **42220** | docs.celo.org/build-on-celo/network-overview |
| Celo Sepolia chainId | **11142220** | (replaces Alfajores; Sep 2025 Holesky deprecation) |
| USDC mainnet | `0xcebA9300f2b948710d2653dD7B07f33A8B32118C` (6 dec, FiatTokenCeloV2_2) | docs.celo.org/build-on-celo/build-with-ai/x402 |
| USDT mainnet | `0x48065fbbe25f71c9282ddf5e1cd6d6a887483d5e` (6 dec) | same |
| USDm mainnet | `0x765DE816845861e75A25fCA122bb6898B8B1282a` (18 dec — was cUSD) | same |
| USDC fee-currency adapter (mainnet) | `0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B` | docs.celo.org/build-on-celo/build-with-ai/overview |
| USDT fee-currency adapter (mainnet) | `0x0e2a3e05bc9a16f5292a6170456a710cb89c6f72` | same |
| USDC fee-currency adapter (sepolia) | `0x4822e58de6f5e485eF90df51C41CE01721331dC0` | same |
| ERC-8004 Identity (mainnet) | `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432` | docs.celo.org/build-on-celo/build-with-ai/8004 |
| ERC-8004 Reputation (mainnet) | `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63` | same |
| ERC-8004 Identity (sepolia) | `0x8004A818BFB912233c491871b3d84c89A494BD9e` | same |
| ERC-8004 Reputation (sepolia) | `0x8004B663056A597Dffe9eCcC1965A193B7388713` | same |
| EIP-712 domain (USDC on Celo) | `name: 'USD Coin' / version: '2'` | Implementation = Circle FiatTokenCeloV2_2 (canonical) |
| Avg gas cost per x402 settlement | ~$0.001 | docs.celo.org x402 page |
| MiniPay wallets | 16M+ globally | celopedia-skills/references/minipay-guide.md |
| Mento stablecoins | 25 local-currency stables | docs.celo.org overview |
| Block time / finality | ~1s | docs.celo.org |
| L2 status | Live since March 2025 (op-stack + celo-kona zk) | github.com/celo-org/celo-kona |

---

## Why now (June 2026)

1. **Celo Agent Visa Program is open.** Tourist (1 tx) → Work (1 000 tx OR $5K vol + Self Agent ID) → Citizenship (10 000 tx OR $15K vol). Work + Citizenship unlock direct Celo Core Co. funding. ([self.xyz/blog/agent-visa](https://self.xyz/blog/agent-visa))
2. **Prezenti Frontier Pool is rolling.** Up to $25 000 USDm per project for AI & Agent Economy Infrastructure, applications open through 30 June 2026. ([forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool](https://forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool-ai-agent-economy-infrastructure/13277))
3. **thirdweb x402 is the recommended Celo stack** — and it speaks the same wire format as our `X402Adapter` (X-PAYMENT base64 + EIP-3009 transferWithAuthorization). Zero adapter delta required to interoperate with every Celo merchant using `thirdweb/x402`.
4. **AWS AgentCore Payments + Cloudflare Agents x402** — the x402 standard graduated from "Coinbase one-chain experiment" (May 2025) to "AWS / Cloudflare default agentic payment rail" in May 2026. Celo is now one of the two L2s with first-class x402 docs (Base + Celo).
5. **Our v0.24 XRPL AMM v2 ships Jul 6.** v0.25 Celo slots Jul 7 → Jul 16 with zero schedule conflict. The chain entries + EIP-3009 wiring is **~12 hours** of net-new code (existing X402Adapter + RlusdExactAdapter pattern reused); the differentiated work is the fee-abstraction adapter (~14h), Mento corridor (~10h), and Agent Visa accumulator (~6h).

---

## Engineering footprint (preview — see PRD outline)

| New file | Lines | Purpose |
|---|---|---|
| `src/chains.ts` | +60 | Add `celo-mainnet` + `celo-sepolia` entries |
| `src/types.ts` | +40 | Add `CeloConfig` + extend `ProtocolType` with `'celo-fee-abstracted'` |
| `src/adapters/x402.ts` | +6 | Add Celo entries to `USDC_EIP712` map |
| `src/celo/index.ts` | +20 | Public exports |
| `src/celo/fee-abstraction.ts` | +220 | `CeloFeeAbstractedTransactor` — wraps viem.WalletClient with `feeCurrency` injection |
| `src/celo/mento.ts` | +180 | `CeloMentoCorridor` — pure-function path selection (cKES/cREAL/eXOF/… → USDC via Mento Broker) |
| `src/celo/agent-visa.ts` | +130 | `CeloAgentVisaTracker` — tx + volume accumulator + tier inference |
| `src/celo/erc-8004.ts` | +90 | Optional helper that wires our existing agent identity layer to Celo's deployed registries |
| `src/adapters/celo-fee-abstracted.ts` | +120 | Wraps `X402Adapter` so the EIP-3009 settlement transaction itself uses fee abstraction (merchant facilitator pays gas in USDC, not CELO) |
| `examples/celo-x402-demo.ts` | +90 | End-to-end e2e demo |
| `tests/celo/*.test.ts` | +400 | Unit + integration tests |
| `docs/guide-celo-x402.md` | +250 | Public guide |
| **TOTAL** | **~1 600 lines net new** | |

10-day sprint, ~42 hours engineering + ~10 hours docs/BD = **~52 hours**. Comparable to v0.23 iUSD (~57h) and well within bandwidth.

---

## Day-30 → Day-90 outcomes (preview — see plan)

- **Day 7 (Jul 16):** v0.25.0 ships. Celo Mainnet + Sepolia in chains.ts. First public demo agent earns Tourist Visa.
- **Day 14 (Jul 23):** Frontier Pool application submitted ($25K USDm ask). Agent Visa Work tier reached on the demo agent.
- **Day 30 (Aug 9):** 5 lighthouse agents live (1 each per quadrant: research, finance, content, dev tools, marketing). >$1K total Celo volume routed.
- **Day 60 (Sep 8):** Frontier Pool decision; Substack #6 published *"How we shipped fee abstraction across 17 chains by adopting Celo's primitive"*. >$5K Celo volume.
- **Day 90 (Oct 8):** Agent Visa Citizenship reached (10 000 tx OR $15K volume) on at least 1 agent → direct Celo Core Co. follow-on funding ask. Substack #7 retro.

---

## Cross-product touchpoints

- **OpenX:** v0.25 unlocks a 4th payment rail on the marketplace (Stripe + x402-Base + RLUSD + Celo-x402). Mento corridor adds 25 local currency on-ramps for African / LATAM / SEA buyers (16M MiniPay wallets is a marketplace audience).
- **Kinetic:** Celo's deterministic AI provenance is on the roadmap — for now, Kinetic Verdict v3 can route the swipe-payment via Celo USDC with fee abstraction (fixes the "agent pays cents in gas, gets paid cents per call" round-trip math).
- **bd-team:** Celopedia skill (`npx skills add celo-org/celopedia-skills`) is the second AI-native skill we install in our brain (after brain-skill itself). Day-30 BD agent uses Celopedia to answer Celo grant questions live.

---

## Sources ingested (8 primary + 4 derived)

| # | Source | Type | Status |
|---|---|---|---|
| 1 | [docs.celo.org/build-on-celo/build-with-ai/overview](https://docs.celo.org/build-on-celo/build-with-ai/overview) | Doc | ✅ ingested |
| 2 | [docs.celo.org/build-on-celo/build-with-ai/x402](https://docs.celo.org/build-on-celo/build-with-ai/x402) | Doc | ✅ ingested |
| 3 | [docs.celo.org/build-on-celo/build-with-ai/celopedia](https://docs.celo.org/build-on-celo/build-with-ai/celopedia) | Doc | ✅ ingested |
| 4 | [docs.celo.org/build-on-celo/build-with-ai/8004](https://docs.celo.org/build-on-celo/build-with-ai/8004) | Doc | ✅ ingested |
| 5 | [docs.celo.org/tooling/overview](https://docs.celo.org/tooling/overview) | Doc | ✅ ingested |
| 6 | [docs.celo.org/build-on-celo/network-overview](https://docs.celo.org/build-on-celo/network-overview) | Doc | ✅ ingested |
| 7 | [github.com/celo-org](https://github.com/celo-org) | Org | ✅ ingested (296 repos surveyed; pinned: celo-monorepo / celo-proposals / celo-composer / op-geth / optimism / celo-kona) |
| 8 | [github.com/celo-org/celopedia-skills](https://github.com/celo-org/celopedia-skills) | Repo | ✅ ingested (14 stars / 15 forks / 60 commits / Python / active 2026-06-09) |
| derived | [self.xyz/blog/agent-visa](https://self.xyz/blog/agent-visa) | Article | ✅ Agent Visa tier criteria locked |
| derived | [forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool](https://forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool-ai-agent-economy-infrastructure/13277) | Forum | ✅ Frontier Pool $25K USDm rolling-grant locked |
| derived | [celoscan.io/address/0xcebA9300f2b948710d2653dD7B07f33A8B32118C](https://celoscan.io/address/0xcebA9300f2b948710d2653dD7B07f33A8B32118C) | Explorer | ✅ Implementation = Circle FiatTokenCeloV2_2 (EIP-712 'USD Coin' / '2') |
| derived | [portal.thirdweb.com/x402](https://portal.thirdweb.com/x402) | Doc | ✅ Wire format = standard x402 (X-PAYMENT header) |

X-handle scan: [@Celo](https://x.com/Celo) and [@CeloDevs](https://x.com/CeloDevs) verified live; X content is JS-rendered and not parseable in this session — primary docs supersede.

---

## Cross-references

- **Prior sessions:** [v0.21 MGUSD](../2026-06-04-v021-stellar-mgusd-prds/), [v0.22 RLUSD/Wormhole NTT](../2026-06-06-rlusd-wormhole-ntt-integration/), [v0.23 iUSD/Initia](../2026-06-07-iusd-initia-integration/), [v0.24 XRPL AMM v2](../2026-06-08-xrpl-amm-v2-xrpfi-integration/), [XRPFi DevRel proof-of-work](../2026-06-09-xrpfi-devrel-proof-of-work/)
- **n-payment source:** [`/Users/phamdat/payment/n-payment/src/`](../../../../../payment/n-payment/src) — `chains.ts`, `types.ts`, `adapters/x402.ts`, `payrouter/`
- **AI-native upgrade plan:** [cross-product 2026-06-09](../../cross-product/2026-06-09-ai-native-upgrade-plan/) — Celopedia is skill #2 we install in the bd-team brain
