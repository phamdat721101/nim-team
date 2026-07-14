# Session — CreditCoin × SpaceCoin × n-payment Grant Pitch Package

**Date:** 2026-06-03 (Wednesday)
**Topic:** [Creditcoin](../README.md)
**Owner:** Pham
**Methodology:** Gstack (Garry Tan framework) + brain-skill ingestion + AutoResearch + n-payment v0.19 source-code re-read

## Source

Full deep-research session covering the **Tae Oh / Gluwa stack** — Creditcoin (L1 + USC), Spacecoin (DePIN LEO satellites), SpaceRouter (residential-proxy network for agents) — and the **n-payment SDK integration thesis** that turns existing engineering work into a CEIP-grant-winning project.

- **Primary URLs:**
  - https://creditcoin.org/
  - https://spacecoin.org/
  - https://spacerouter.org/
  - https://docs.spacecoin.org/
  - https://docs.creditcoin.org/usc/
  - https://taelimoh.com/
  - https://x.com/taelimoh
  - https://x.com/spacecoin
- **Source ingests (brain-skill):**
  - [`_ingest/2026-06-03-creditcoin-the-layer-1-built-for-cross-chain-builders/`](../../../_ingest/2026-06-03-creditcoin-the-layer-1-built-for-cross-chain-builders/)
  - [`_ingest/2026-06-03-spacecoin-decentralized-satellite-internet-network-powered-b/`](../../../_ingest/2026-06-03-spacecoin-decentralized-satellite-internet-network-powered-b/)
  - [`_ingest/2026-06-03-spacerouter-decentralized-routing-for-ai-agents-and-private-/`](../../../_ingest/2026-06-03-spacerouter-decentralized-routing-for-ai-agents-and-private-/)
  - [`_ingest/2026-06-03-welcome-spacecoin/`](../../../_ingest/2026-06-03-welcome-spacecoin/)
  - [`_ingest/2026-06-03-x-com-taelimoh/`](../../../_ingest/2026-06-03-x-com-taelimoh/) (X.com bot-blocked, fallback via web_search + taelimoh.com)
  - [`_ingest/2026-06-03-x-com-spacecoin/`](../../../_ingest/2026-06-03-x-com-spacecoin/)
- **Source code re-read:** `/Users/phamdat/payment/n-payment/src/chains.ts`, `src/spacerouter/{client,escrow,gateway,signer,index}.ts`, `src/adapters/spacerouter.ts`, `package.json`

To re-fetch:

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://creditcoin.org/"
# (repeat for the rest of the URLs above)
```

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary — one-page version of the grant pitch | 4 min |
| 1 | [`01-n-payment-product-context.md`](./01-n-payment-product-context.md) | **Refreshed** product context for the agent — v0.19 surface area, Creditcoin + SpaceRouter modules, what changed since v0.11 | 8 min |
| 2 | [`02-web3-agentic-market-intel.md`](./02-web3-agentic-market-intel.md) | June 2026 market scan — payment rails, identity, A2A commerce, DePIN×AI×crypto thesis, residential-proxy market sizing | 10 min |
| 3 | [`03-creditcoin-deep-dive.md`](./03-creditcoin-deep-dive.md) | Creditcoin L1 + USC + CEIP + BUIDL CTC hackathon + ecosystem stack (PenguinBase, PenguinSwap, Credal) | 11 min |
| 4 | [`04-spacecoin-spacerouter-deep-dive.md`](./04-spacecoin-spacerouter-deep-dive.md) | Spacecoin DePIN constellation + $SPACE tokenomics + SpaceRouter Proxy / Onion / Bandwidth + agentic surface | 10 min |
| 5 | [`05-n-payment-integration-thesis.md`](./05-n-payment-integration-thesis.md) | **Gstack lens** — beachhead, ICP, value props, growth loops, defensibility, monetization, pre-mortem | 12 min |
| 6 | [`06-grant-pitch-and-90-day-plan.md`](./06-grant-pitch-and-90-day-plan.md) | **CEIP application package** — pitch deck outline, exact $ ask, 90-day milestones, KPIs, risk register | 10 min |

**Recommended reading order:**

- **Got 5 minutes:** read `00-tldr.md` only.
- **Got 30 minutes:** `00-tldr.md` → `05-n-payment-integration-thesis.md` → `06-grant-pitch-and-90-day-plan.md`.
- **Doing the application:** read everything in order; print `06-grant-pitch-and-90-day-plan.md` as the working spec.
- **Updating the SDK to win the grant:** read `01-n-payment-product-context.md` → `04-spacecoin-spacerouter-deep-dive.md` → `05-n-payment-integration-thesis.md` §B (engineering action list).

## Headline takeaways

1. **One founder controls both ecosystems.** Tae Lim Oh (@taelimoh) founded Gluwa, Creditcoin, AND Spacecoin. A win for n-payment on SpaceRouter naturally surfaces to Creditcoin's foundation. **Pitch one person, win one program.**
2. **n-payment is already integrated — the engineering proof exists.** v0.19 ships `creditcoin-mainnet`/`creditcoin-testnet` chains, full `src/spacerouter/` module (Client, EscrowClient, GatewayClient, ReceiptScheduler, Adapter), three signer flavors, EIP-712 receipt typing, smart Cloudflare-block fallback, auto-escrow auto-topup. Public Substack post (May 19 2026) demonstrates the flow end-to-end with mainnet contracts. **No other agent-payment SDK has this.**
3. **CEIP is the right grant — small ticket, big surface.** $25K-$250K equity, always-open, managed by Credit Labs. Selection criteria explicitly favor: cross-chain, real-world, transparent funds, live/clear roadmap, emerging-market benefit, sustainability. n-payment hits all six.
4. **Universal Smart Contracts (USC) unlock a second product axis.** USC v2 testnet (Jan 28 2026) makes Creditcoin a synchronous oracle for any chain. For agentic payments this means: a single Creditcoin contract reads ERC-8004 reputation on Base, verifies x402 settlement on Solana, validates AP2 mandate on Polygon — in one ~15s block. **No competitor has anything comparable** because no competitor is on Creditcoin.
5. **Pitch the wedge, then the platform.** Lead with **"Pay-per-call AI Agents on Spacecoin in one line"** (concrete, live, demoable). Anchor the platform vision **"Creditcoin USC as the cross-chain agentic-payment oracle"** for the 18-month roadmap. Don't lead with the platform — Credit Labs has seen 100 platforms.
6. **Beachhead = AI-agent web-scraping & retrieval-augmented agents.** TAM: every agent that uses the public web (browsing, scraping, search-enrichment, e-commerce surveillance, geo-restricted research). Datacenter IPs are pre-blocked; residential is the only working path. SpaceRouter is the cheapest crypto-native residential proxy and the only one with a 5-day timelock. n-payment is the SDK that hides every footgun.
7. **90-day plan ships three artifacts:** (a) a hardened `n-payment` v0.20 with Creditcoin/SpaceRouter as the **flagship "first 5 minutes" tutorial**, (b) a hosted gateway demo (`agents.spacerouter.run`) with five live recipes, (c) a CEIP application package (deck + working demo + signed letters of intent from 3 hackathon-track partners). Recommended ask: **$100K equity for 4% on a SAFE-equivalent**, milestone-gated.

## Open follow-ups

- Confirm CEIP application UX (form? deck? video?). Email Credit Labs to ask before submitting.
- Map BUIDL CTC 2026 cycle dates if active. Top-3 fast-tracks DD.
- Schedule a 30-min call with SpaceRouter dev relations (intro via the @spacecoin handle or the GitHub `space-labs/space-router-sdk` maintainer).
- Decide whether to publish a follow-up Substack as the **proof-of-traction** the CEIP application links to.
- Decide on the lighthouse paid MCP that the grant funds first (`creditcoin-research-mcp` recommended in §05).

## Cross-references

- **n-payment topic** — [`../n-payment/`](../n-payment/) holds the v0.19 architecture deep-dive that this session refreshes for a new audience.
- **kinetic topic** — [`../kinetic/`](../kinetic/) for the agentic-DeFi sister product (different ecosystem, same SDK underneath).
- **cross-product topic** — [`../cross-product/`](../cross-product/) for joint moves; this session can later collapse into a multi-grant playbook (Stellar SCF + Sui Overflow + CEIP + Bedrock AgentCore concurrently).

## How this session was produced

```
brain-skill ingest creditcoin.org + spacecoin.org + spacerouter.org + docs.spacecoin.org
  + taelimoh.com + tae-related press + USC docs                                 (raw sources)
  ↓
n-payment v0.19 source code re-read (chains.ts + src/spacerouter/* + adapters)  (engineering proof)
  ↓
AutoResearch synthesis × Gstack frames (beachhead / ICP / loops / defensibility) (analysis)
  ↓
00-tldr → 01-product-context → 02-market → 03-creditcoin → 04-spacecoin → 05-thesis → 06-pitch
  ↓
this README + topic README + bd-team/README.md update
```
