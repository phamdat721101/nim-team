# 01 — Source-code context: what we ship today (the credentials we walk into APAC rooms with)

The APAC web3 community has one explicit currency for trust: **shipped code at a public meetup**. Decks lose. npm versions, Sui Move modules, deployed contracts, working MCP servers, and Substack walkthroughs win. This file is the inventory of credentials we already have when we DM [contact removed] / [contact removed] / Kevin / Tu / [contact removed] / Tugce in the next 30 days.

## n-payment SDK (the agentic-payment rail)

Re-scanned `/Users/phamdat/payment/n-payment/src/` on 2026-06-13. Tree:

```
src/
├── ows/        (6 files: index, types, cli-driver, wallet, lifecycle, caip2 — shipped Jun 12 as v0.27 plan)
├── celo/       (5 files: fee-abstraction, mento, mento-broker, agent-visa, index — v0.25 shipped Jun 10)
├── initia/     (5 files: index, corridor, client, assets, types — v0.23 iUSD on Initia)
├── xrpl/       (9 files: client, wallet, connection, payments, swap, treasury, vault, oracle, utils — vault.ts already returns MPTokenIssuanceID)
├── flare/      (8 files: bridge, direct-minting, gasless, x402, state, client, abis, index — fXRP / FAssets corridor)
├── stellar/    (10 files: session, kya, asset-router, assets, signer, channels-client, escrow-manager, trustless-work, wallet — SCF v7 ready)
├── wormhole/   (4 files: ntt-client, deployments, types, index — RLUSD multichain on 6 chains)
├── spacerouter/ (6 files: gateway, client, escrow, signer, index — Creditcoin / Spacecoin agent proxy)
├── morph/      (4 files: client, facilitator, eip3009, auth — Morph payments hackathon track)
├── adapters/   (16 files including x402.ts, celo-fee-abstracted, initia-iusd, rlusd-exact, wormhole-ntt, stellar-mpp, stellar-x402, morph-x402, goat, xrpl, aave-gho, spacerouter, solana-x402, circle-gateway, mpp)
├── agent/      (mcp-server.ts paid MCP + paid-tool.ts + card.ts + delegation.ts + reputation-router.ts + negotiator.ts + escrow.ts + session.ts + pricing.ts + types.ts — paid agent SDK)
├── goat/       (paths, acquisition, lending, identity, client, auth, types — GOAT Network agentic BTC lending)
├── aave/       (index, delegation, flash, vault, gho, yield, client — Aave V4 idle-escrow yield)
├── ap2/        (Agent Protocol 2)
├── policy/     (delegation policies)
├── settlement/ (multi-rail settlement engine)
├── bazaar/     (paid-MCP discovery client)
└── offramp/    (stellar-anchor SEP-24 + mock-moonpay)
```

**Counted reach:** 27 named chains × 14 protocol families (x402, MPP-Tempo, Wormhole NTT, EIP-3009, GOAT BTC lending, Stellar SEP-24, AMM, CIP-64 fee abstraction, Mento, LayerZero OFT, Cosmos MsgSend, OWS CAIP-2, Spacecoin gateway, x402-MCP) × **5 stablecoin rails** (USDC, RLUSD, iUSD, MGUSD, frxUSD coming v0.26+) × 36 published npm versions (v0.6.0 → v0.25.0 / ~765 weekly downloads).

**For an APAC DAO ABC track demo**: `fetchWithPayment(url)` is the one-liner. We can demo it on Solana (Superteam VN room), on XRPL via RLUSD (APAC DAO + XRPL SEA room), on Sui via Coin\<USDC> (Sui Vietnam room), and on Avalanche C-Chain (Team1 VN room) — same SDK, same call.

**Killer differentiator vs every other Vietnamese / APAC web3 dev**: nobody else in the APAC web3 builder graph ships a multichain agentic-payment SDK with 27 chains × 14 protocols, because the work is too horizontal. The few who try (e.g., Coinbase MPP, AgentCash, BlockRun) are not in the Vietnamese builder graph at all. We have the **only "Pham builds the rail"** narrative inside the Vietnamese geography.

## signal/ (Kinetic — agentic prediction-card product)

Re-scanned `/Users/phamdat/initia/signal/`. Highlights:

- **`backend/app/`**: 60+ Python files including `content_engine.py` (5-stage card pipeline), `agent_engine.py` (5-agent Bedrock debate), `prophecy_card_pipeline.py` (Prophecy.social composability), `lifi_intent_relay.py` (cross-chain LiFi swipe), `goat_x402_smoke.sh` (paid-MCP smoke). 12 backend modules.
- **`contracts/src/`**: 18+ Solidity contracts including `KineticProphecyBridge.sol` (Jun 9), `KineticCardNFT.sol`, `SomniaSignalAgent.sol`, `KineticReactiveResolver.sol`. Already deployed Somnia testnet 50312 (4 contracts live).
- **`docs/PRDs/`**: 14 PRDs including v2 Somnia-Native + v3 LiFi cross-chain prediction-card.
- **Hackathon footprint**: 4 active hackathon submissions (Morph + Somnia Dreamathon + SoSoValue Buildathon + Somnia × LiFi cross-chain).

**Why APAC cares**: every chain-localizer surface (Team1VN Avalanche, SuiNetwork_VN Sui, Superteam VN Solana, base_vietnam) has a "show us a flagship dApp on our chain" problem. Kinetic is the cross-chain prediction-card flagship — it can demo on any of those rooms with a single contract redeploy. It's also a natural W3BS / DAVAS demo-day candidate.

## fhe-ai-context/ (OpenX + OpenLoop + arb-loop monorepo)

Re-scanned `/Users/phamdat/privacy/fhe-ai-context/packages/`. 13 packages:

- `api/` (FastAPI backend with 26 SQL migrations including `026_chain_ops_queue` Jun 10)
- `worker/` (workflow runner — `smoke-marketing-workflow.ts` passes at $0.90 / 7 attestations / <90s)
- `frontend/` (`/openx`, `/openloop`, `/arbloop` routes — chat-driven discovery shipped at `/`)
- `sui-sdk/` + `sui-contracts/` (OpenLoop Move modules + MemWal namespace)
- `sdk/` + `runtime-utils/` + `openx-mcp/` + `agent/` + `contracts/` + `zama-contracts/` + `shared/` + `ui/`
- 15 production smoke scripts in `scripts/`

**For APAC**: OpenX is the Sui-native marketplace + Sui Builder House HCMC has been a recurring event since Mar 2023. OpenLoop and arb-loop are the EVM-side pieces. Single ship-able artifact across Sui Vietnam (SuiNetwork_VN) + Base Vietnam (`base_vietnam`) + Avalanche (Team1VN) + Solana (Superteam VN) communities — every chain-localizer can co-launch the same product.

## bd-team workspace

This workspace itself. Re-scanned `/Users/phamdat/biz-team/bd-team/`:

- 14 active research topics across [`research/`](../../) — cross-product, openx, kinetic, n-payment, openloop, arb-loop, xrpl, near, stellar, fhenix, morph, virtuals, minebean, creditcoin
- 50+ `_ingest/` folders (~22 from May 2026, ~28 from Jun 2026)
- 14 sessions in `cross-product/` alone after this one ships
- bd-team is its own product per the 2026-06-09 AI-native upgrade plan + 2026-06-11 Jake Brookman cross-product upgrade — internal proof-of-pattern harness

**For APAC**: every research session is a publishable artifact. APAC DAO + Risein + sqrDAO Web3 Builders' Voice all run podcasts / content channels — we can pitch any of these markdown files as a Substack post or a podcast topic.

## External shipped artifacts (verified in prior 30-day pipeline)

- **Substack** `phamnim.substack.com` — 3 XRPL guides, more queued in 12-week Vietnamese tutorial pipeline (Anchor C of 2026-06-11 XRPL session)
- **xrpl-builder** (separate repo) — 23 → 27 MCP tools post-v0.26 MPT
- **xrpl-cli-ng** (270-commit fork)
- **payment-skill** (npx-installable)
- **OverGuild HCMC** (lighthouse customer endpoint `ai.overguild.com`)
- **Cardano Vietnam Builder Series #1-#8** (already in audience)
- **n-payment npm package** v0.25 just shipped Jun 10 with Celo fee abstraction; v0.26 MPT ships Sep 7 2026; v0.27 OWS multichain wallet ships Sep 28 2026

## What this means for the APAC ambassador play

Walking into [contact removed]'s DM with: "I'm Pham, I ship n-payment SDK with 27 chains × 14 protocols. We deployed on Somnia testnet on Jun 9. xrpl-builder has 23 MCP tools. v0.25 shipped to npm two days ago. Here's a 60-second demo of `fetchWithPayment` paying for a Solana API in RLUSD on XRPL." — that's a Day-1 opener that walks past 99 % of the Vietnamese builder noise, because almost nobody in the graph ships at this velocity. The 2025 sqrDAO numbers (3,700+ builders attended events, 58 events) are the relevant denominator: out of ~3,700 builders, maybe 5-10 ship npm packages with comparable velocity. **We are inside the top 1 % of the Vietnamese builder graph by shipped-code-per-month — we just haven't shown up at the in-person rooms yet.**

That's the gap this session closes.

## Anchor mapping: every product → the APAC room that should hear about it first

| Product | Best APAC room | Why |
|---|---|---|
| n-payment v0.25 Celo | Superteam VN + base_vietnam | Celo + Solana = Talent Layer overlap; Base also EVM-friendly |
| n-payment v0.26 XRPL MPT | APAC DAO + XRPL SEA | XRPL APAC ambassador surface, runs the 4-city tour |
| n-payment v0.27 OWS multichain | sqrDAO + Risein | Generalist multichain SDK fits sqrBUIDL + Risein curriculum |
| Kinetic | W3BS / DAVAS + Network School Solana Build Station | Demo-stage products; Kinetic prediction-card matches Solana Network State residency vibe |
| OpenX (Sui) | SuiNetwork_VN + Sui Builder House HCMC | Direct Sui ecosystem alignment |
| OpenLoop (Sui) | SuiCommunity (global ambassador) + suifam.io | Sui-native loop primitive — global Sui audience |
| arb-loop (Arbitrum) | base_vietnam + Team1VN | Closest EVM-builder rooms in Vietnam |
| xrpl-builder MCP | XRPL SEA + APAC DAO | XRPL-specific |
| mcp-generator skill | Risein + Anthropic Skills Catalog | Curriculum-friendly |
| payment-skill | Network School (cross-product distribution) | npx-installable skill = Network School tasks-for-crypto candidate |

This is the **routing table** the 30-day action list (`06-30-day-action-list.md`) executes against.
