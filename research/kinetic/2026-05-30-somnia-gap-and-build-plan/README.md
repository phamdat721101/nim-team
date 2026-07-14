# Session — Kinetic on Somnia: Gap Analysis + Winning Build Plan

**Date:** 2026-05-30 (Saturday)
**Topic:** [Kinetic](../README.md)
**Owner:** Pham (BD/builder)
**Methodology:** Source-code re-audit (`/Users/phamdat/initia/signal/`) + brain-skill ingest of Somnia properties + web_fetch on Somnia docs/blog/programs + AutoResearch-style cross-segment scan + Gstack overlay (beachhead-segment, value-proposition, growth-loops, pre-mortem, gtm-strategy, opportunity-solution-tree)

## Sources

### Brain-skill ingests (this session)

| Source | URL | Output |
|---|---|---|
| Somnia ecosystem partners | https://somnia.network/ecosystem | [`_ingest/2026-05-30-somnia-the-agentic-l1-blockchain/`](../../../_ingest/2026-05-30-somnia-the-agentic-l1-blockchain/) (prior session) |
| `@SomniaDevs` profile | https://x.com/SomniaDevs | [`_ingest/2026-05-30-x-com-somniadevs/`](../../../_ingest/2026-05-30-x-com-somniadevs/) (auth-walled, captured shell only) |
| `@somnia_network` profile | https://x.com/somnia_network | [`_ingest/2026-05-30-x-com-somnia-network/`](../../../_ingest/2026-05-30-x-com-somnia-network/) (auth-walled) |
| `@SomniaEco` profile | https://x.com/SomniaEco | [`_ingest/2026-05-30-x-com-somniaeco/`](../../../_ingest/2026-05-30-x-com-somniaeco/) (auth-walled) |

X.com pages return privacy-extension blocked HTML to brain-skill. The session pivots to web_fetch on `somnia.network`, `docs.somnia.network`, `blog.somnia.network`, `dorahacks.io`, `dreamathon.xyz`, plus the indexed knowledge bases `agentic-market-research`, `signal-agentic-research`, and the local repos at `/Users/phamdat/initia/signal/`.

### Web sources fetched

- `https://somnia.network/` — homepage tagline + ecosystem strip + investor list
- `https://somnia.network/ecosystem` — full live + soon partner list
- `https://docs.somnia.network/` — developer docs index
- `https://docs.somnia.network/agents` — Somnia Agents overview (the killer primitive)
- `https://docs.somnia.network/developer/network-info` — chain IDs 5031 / 50312, ERC-4337 EntryPoint v0.7, RPC providers
- `https://www.dreamathon.xyz/` — 8-week, $200K, 10 teams × $20K, applications close Aug 31
- `https://blog.somnia.network/p/dreamathons-first-class-of-founders` — first cohort: LIKWID, BALL3, +8
- `https://somnia-infrakit.vercel.app/` — npm `somnia-ai-agent-cli`, 4 templates (Basic/DeFi/NFT/Yield)
- DoraHacks: Somnia AI Hackathon ($20K SOMI / 4 tracks), DeFi Mini ($15K USDC), Reactivity Mini, Mini Games
- Industry: HTX Q1 2026 agentic-finance report, Galaxy x402 brief, Crossmint MPP/ACP/AP2/x402 comparison, Yahoo institutional list, Crypto.com autonomous-wallet survey

### Local repos / knowledge bases

- `/Users/phamdat/initia/signal/contracts/src/Somnia*.sol` — 4 already-shipped Somnia contracts
- `/Users/phamdat/initia/signal/contracts/test/Somnia.t.sol` — 8+ Foundry tests covering happy/failure/whitelist/resolution/AgentMarket
- `/Users/phamdat/initia/signal/contracts/script/05_DeploySomnia.s.sol` — deploy script wired against Somnia Agents Platform `0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776`
- `/Users/phamdat/initia/signal/backend/app/somnia_payment.py` — `/somnia-api/*` x402 rail
- `signal-agentic-research` KB — May 2026 agentic-finance brief (8 segments, ERC-8004, x402 75M/30d)
- `agentic-market-research` KB — Coinbase agentic.market mechanics (bundles, leaderboard, validate)

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Single screen — decision, win lane, primary deadline, code-deltas needed | 4 min |
| 1 | [`01-product-context.md`](./01-product-context.md) | Kinetic state on 2026-05-30: 4 rails, 4 Somnia contracts, 8+ tests, code already calls "Agentathon" path | 8 min |
| 2 | [`02-somnia-deep-dive.md`](./02-somnia-deep-dive.md) | Network architecture, Somnia Agents primitive (JSON API, LLM Inference, Parse Website), ecosystem map, every active builder program | 12 min |
| 3 | [`03-agentic-market-intel.md`](./03-agentic-market-intel.md) | May 2026 state of web3 agentic finance. 4-protocol race (x402/MPP/AP2/A2A) + ERC-8004 + Q1 numbers. AutoResearch-style 8-segment sweep | 12 min |
| 4 | [`04-gap-analysis.md`](./04-gap-analysis.md) | 8 confirmed gaps in Somnia's agentic-DeFi surface. Each scored on Kinetic-fit × build-effort × moat-defensibility | 9 min |
| 5 | [`05-kinetic-build-plan.md`](./05-kinetic-build-plan.md) | Kinetic-on-Somnia winning lane. Positioning, value-prop (6-part JTBD), beachhead segment, growth loops, monetization, the contracts/code/site deltas | 14 min |
| 6 | [`06-gtm-and-action-list.md`](./06-gtm-and-action-list.md) | Dreamathon application strategy + 7-day execution checklist + pre-mortem. Includes draft application paragraph | 11 min |

**Recommended reading order:**
- **Decision-only (5 min):** read `00-tldr.md`.
- **Briefing someone (25 min):** read `00 → 02 → 04 → 05`.
- **Executing (full):** read `00 → 01 → 05 → 06`. Use `02–04` as appendix.

## Headline takeaways

1. **Somnia is uniquely positioned for Kinetic.** It is the only L1 marketing itself as "the Agentic L1," with native onchain Agents (JSON API Request + deterministic LLM Inference + LLM Parse Website) that match Kinetic's existing multi-agent debate engine 1:1. No other chain has this shape.
2. **Kinetic's Somnia stack is already shipped — it just isn't the front door.** 4 contracts (`SomniaSignalAgent`, `SomniaCardExecutor`, `SomniaOracleAdapter`, `SomniaAgentMarket`) + full deploy script + 8+ Foundry tests + an x402 `/somnia-api/*` rail are committed at `/Users/phamdat/initia/signal/`. Code comments name "Agentathon" as the design target. The work to "win" is repositioning and submitting, not building.
3. **The Somnia ecosystem has eight identifiable agentic-DeFi gaps.** None of the visible projects (Prophecy Social, Vistara, Haifu, DreamDEX, somnia-infrakit) ship: paid agent-to-agent commerce, B2B contract-pays-contract verdict marketplace, verifiable prediction track-record primitive, multi-agent debate consensus, agent-driven concentrated liquidity, or ERC-8004 identity. Kinetic fills 6 of the 8 already.
4. **Somnia Dreamathon is the primary GTM vehicle.** 8-week incubator, $200K total, $20K/team × 10 teams, applications close **Aug 31, 2026**. Powered by Cracked Labs + Supafund's AI-driven intake. First cohort had no agentic-finance entrant (winners: LIKWID = oracle-free margin trading, BALL3 = real-time PvP). Kinetic walks in as the first agentic-DeFi product with a 12-month track record.
5. **The unique-to-Somnia primitive is `SomniaAgentMarket.sol` — the B2B contract-pays-contract verdict marketplace.** Other Somnia contracts pay STT to consume Kinetic verdicts via callback. No analog exists in the Somnia ecosystem or in the broader agentic-finance market. This is the pitch's anchor.
6. **The Q1 2026 agentic-finance market is growing fast and converging on x402 + ERC-8004.** x402 processed 75M txs / $24M USDC volume / 94K buyers / 22K sellers in 30 days. ERC-8004 ratified Jan 2026, 24K agent registrations. Stripe+Tempo MPP (March 2026), AWS AgentCore Payments (March 2026), HOOD AI trading agents (May 28, 2026). The window is open and the timing is right.
7. **Somnia does not yet have a Somnia-native x402 facilitator or ERC-8004 deployment.** Both are accessible 1-week wins on top of the existing Kinetic codebase. Either alone is a credible Dreamathon submission anchor.
8. **The riskiest item is positioning, not engineering.** Kinetic's README and live URL still lead with Uniswap-v4-cards-on-X-Layer. To win on Somnia, the front door must say "Kinetic — agentic DeFi card swipe, built on Somnia, the Agentic L1." Same product, different door.

## Open follow-ups

- **Confirm Somnia Dreamathon Cohort 2 timeline.** Cohort 1 ran 3 months and concluded Jan 2026 per blog post. The current `dreamathon.xyz` page says "applications close Aug 31, 2026" — confirm whether Cohort 2 starts after that or runs concurrently.
- **Confirm whether Somnia is supporting Coinbase's x402 facilitator natively** or whether a Somnia-native facilitator is the unlock. The codebase has `SOMNIA_X402_FACILITATOR_URL` env-configurable, so it can plug into either.
- **Decide whether to ship ERC-8004 identity registration on Somnia as part of this push.** The standard's not yet on Somnia — first-mover signal is high.
- **Confirm `SOMNIA_AGENTS_PLATFORM` address** (`0x037Bb9...6776`) is current. Last verified May 2026 in code comments; cross-check with Somnia Agents quickstart docs at submit time.
- **Mainnet-vs-testnet posture.** Currently testnet (chain 50312). Decide whether to push to mainnet (chain 5031) for Dreamathon submission. SOMI required for mainnet deposit; STT free on testnet.
- **Tagalog / Bahasa GTM mode** — the Maria Reyes / SEA-OFW persona ports cleanly from the Morph session. Decide whether to ship for Dreamathon or hold.
- **Bitget Wallet support** — defer until Cohort 2 admission confirmed; orthogonal to Dreamathon judging.

## Cross-references

- **Kinetic Morph session (2026-05-29)** — same product, different chain, scoring playbook reused. See [`../2026-05-29-morph-hackathon-upgrade-plan/`](../2026-05-29-morph-hackathon-upgrade-plan/).
- **n-payment topic** — agentic-payments thesis aligns. Kinetic's Somnia rail is the 4th instance of the n-payment SDK pattern. See [`../../n-payment/`](../../n-payment/).
- **Stellar topic** — alternative grant lane. SCF May 2026 Demo Day is the parallel grant track. See [`../../stellar/`](../../stellar/).
- **Fhenix topic** — privacy-preserving AI buildathon parallel track. See [`../../fhenix/`](../../fhenix/).
- **External:**
  - Source code: `/Users/phamdat/initia/signal/`
  - Live: `https://ai.overguild.com`
  - x402 Somnia rail (live config-flagged): `https://ai.overguild.com/somnia-api/`
  - Skill Hub manifest: `https://ai.overguild.com/.well-known/morph-skill.json` (rename to `agentic-skill.json` is on the table)
  - Somnia Agents docs: https://docs.somnia.network/agents
  - Dreamathon: https://www.dreamathon.xyz/

## How this session was produced

```
Source-code re-audit ─┐
brain-skill ingests ─┼─→ AutoResearch 8-segment scan ─┐
docs.somnia.network ─┤                                  │
blog + dorahacks ─────┘                                  ├─→ 04 gap analysis
                                                          │
agentic-market-research KB ───→ market-intel synthesis ─┤
signal-agentic-research KB  ───→ competitive frame    ─┤
                                                          │
                                          Gstack overlay ─→ 05 build plan + 06 GTM
                                                          │
                                                          → this README
```
