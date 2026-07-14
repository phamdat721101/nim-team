# TL;DR — Kinetic on SoSoValue

> Source: this session's `README.md`
> Audience: anyone who needs one screen of context before reading anything else.

## The 6-line decision

1. **SoSoValue runs a $10K AKINDO Buildathon themed *"Build Your Agentic Web3 Research-to-Execution Stack."*** Five suggested tracks: Signal-to-Execution Agents, AI Research Assistants, Smart Trading Dashboards, Opportunity Discovery Engines, Automated Strategy Bots. Kinetic already ships every single one of them. Submission portal: `app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`.
2. **Kinetic is already 50% native to the SoSoValue stack.** `backend/app/sosovalue_client.py` (337 LOC, May 17 2026) is the deepest existing SoSoValue integration in the wild — covers ETF flows, sector spotlights, SSI index list, BTC treasuries, news, macro events, research conviction scoring, whale-delta tracking, and `get_full_context()`. The 24KB `docs/SOSOVALUE-INTEGRATION.md` already lays out 3 phases ending in SoDEX execution.
3. **The competitive landscape on the SoSoValue stack is empty.** Only credible peer is `whale-mind-ai.vercel.app` — a single-page dashboard. No other project ships consumer card-swipe UX + 5,816-resolved-prediction track record + multi-rail x402 agent API + B2B verdict marketplace. Kinetic walks in as the **dominant reference implementation**.
4. **The unique-on-SoSoValue contract is `KineticSosoIndexAgent.sol` (to ship).** B2B verdict commerce on SSI index rebalances ($MAG7.ssi, $DEFI.ssi, $MEME.ssi). Mirrors `SomniaAgentMarket.sol` pattern. **No SoSoValue project does this today.**
5. **Market timing is unrepeatably good.** Robinhood launched Agentic Trading 3 days ago (May 27 2026). Q1 2026 crypto derivatives = $18.6T (70% of global crypto). CoinDesk May 28: *"Disciplined AI agents are the disruptor needed to break the exchange churn model."* SoDEX API explicitly targets "AI agent developers" since Apr 2 2026. The DeFAI sector index ($DEFI.ssi) at -11.07% is *exactly* the contrarian wedge.
6. **Effort to ship Wave 1 submission ≈ 5–7 person-days.** Three deliverables: a `/sosovalue` landing page on ai.overguild.com, a `SODEX_ENABLED=true` config flag with the EIP-712 signer wired into the existing APE swipe, and a 200-word AKINDO submission referencing the 5,816-prediction track record.

## The win lane (one sentence)

> *"Kinetic — the only agentic-DeFi product that turns SoSoValue research into a card swipe and a SoDEX trade in one flow, with a 5,816-prediction on-chain track record proving 60.8% accuracy across BTC, ETH, AI Agent, DeFAI, and (next) crypto-stock perps."*

## What we ship to win Wave 1 of the Buildathon

| Asset | Owner | Effort | Status |
|---|---|---|---|
| `/sosovalue` landing page on `ai.overguild.com` (mirror of `/morph`, `/somnia` patterns) | A | 0.5 day | new |
| `backend/app/sodex_client.py` + `sodex_signer.py` (EIP-712 signing, REST/WS, `place_order_with_tp_sl`) | B | 1.5 days | code-stubs in PRD-SosoValue-FullIntegration §3 |
| Wire `SODEX_ENABLED=true` into the existing `/api/cards/{id}/ape` endpoint with `execute_trade=true` opt-in | B | 0.5 day | new |
| New card type: **SSI-index card** ($MAG7.ssi rebalance signals + $DEFI.ssi DeFAI thesis cards) | A | 1 day | content_engine.py extension |
| New card type: **Crypto-stocks perp card** ($TSLA, $NVDA, $MSTR — 3 tracked) | A | 0.5 day | tracked_assets registry update |
| `KineticSosoIndexAgent.sol` — B2B verdict marketplace for SSI indices (Solidity contract, ~120 lines, deploy on ValueChain EVM syschain) | B | 1.5 days | mirrors SomniaAgentMarket.sol |
| 200-word AKINDO submission paragraph + 2-min demo video (research → swipe → SoDEX trade) | A | 0.5 day | template in `06-buildathon-action-list.md` |
| Front-door README rewrite + `/sosovalue` GTM push to `@SoSoValueCrypto`, `@LeviSoSoValue`, `@sodex_official` | A+B | 0.5 day | parallel to Somnia push |

**Total: 5–7 person-days. Calendar: AKINDO Wave 1 submission window (multi-wave format — first wave grants are reachable, milestone funding compounds).**

## What unlocks (post-submission)

- **Cash:** $10K Buildathon grant pool (multi-wave, milestone-based — Kinetic can earn across waves).
- **Whitelisting:** SoDEX API Closed Alpha access without needing Gold tier or $10K account value.
- **Distribution:** Direct intro from Levi (co-founder, ex-MD top global PE firm) and Jazon (community manager) to the SoSoValue Discord (`#api-traders`) + Telegram (`SoSoValueCommunity`) builder cohort.
- **First-mover positioning** as "the agentic-DeFi reference implementation on SoSoValue" — same playbook that Somnia's `SomniaAgentMarket` ships in parallel.
- **Path to a follow-on $SOSO ecosystem grant** — SoSoValue's whitepaper allocates 150M $SOSO incentives for ecosystem builders; Buildathon is the gateway.
- **Crypto-stocks perp distribution.** $NVDA / $TSLA / $MSTR / $HOOD / $COIN perp cards turn Kinetic from "crypto-curious retail" to "retail trader who wants AI to read SEC filings + trade." That doubles TAM.

## What we are explicitly NOT doing

- **No replatform of Initia EVM.** Kinetic stays on Initia for SignalRegistry / ConvictionEngine / ProofOfAlpha. ValueChain becomes the *fifth rail*, not the home base.
- **No abandonment of Base x402.** Base remains the primary pay-per-call agent API rail (chain 8453, the existing Bazaar listing). SoDEX is execution; Base is monetization.
- **No replication of Sodex's order book.** We use it via API. We don't build our own.
- **No SoSoValue Terminal clone.** SoSoValue's Terminal is consumer research; Kinetic is consumer card swipe + agent execution. Adjacent, not overlapping.
- **No "trading agent leaderboard" pivot.** That's the Recall / Kaito / Virtuals AI-Agents-spotlight territory. Kinetic differentiates on the *consumer card-swipe ritual* + *enterprise verdict marketplace*, not autonomous bot leaderboards.
- **No same-week submission to multiple programs.** AKINDO Buildathon is the focus this week. Somnia Dreamathon (Aug 31) and Morph Build In! Payments run on their own clocks.

## Take-aways

- **The hardest decision is sequencing relative to the Somnia push.** Both deserve to ship. Recommendation: parallel tracks — Pham A on Somnia narrative + KineticSosoIndexAgent + landing page, Pham B on SoDEX EIP-712 + AKINDO submission. The shared work (README rewrite, demo-video shell) compounds.
- **The single most leveraged action this week is the AKINDO Wave 1 submission.** Multi-wave format means even a *partial* submission gets evaluated, and Kinetic's existing 5,816-prediction track record is itself the strongest possible demo.
- **The unique pitch is *"research-to-action in one flow, with a 5,816-prediction track record."*** SoSoValue's own positioning. Kinetic's own track record. Nobody else ships both.
- **Read [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md) next** for the 9-gap competitive scan, then [`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md) for the implementation plan, then [`06-buildathon-action-list.md`](./06-buildathon-action-list.md) for the 7-day sprint.
