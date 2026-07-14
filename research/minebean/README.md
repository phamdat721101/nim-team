# Minebean — Research Topic

Research on **Minebean / BEAN** — the gamified ETH-mining protocol on Base — and what it tells us about the agentic-economy product opportunity for **n-payment SDK**.

Why this topic exists separately:
- Minebean is **not** a Coinbase Bazaar competitor or a Halliday-style agent-payment SDK. It's a **gamified protocol** that publishes a public agent skill (`skill.md`) so AI agents can autonomously play the game.
- The user's original framing — "Minebean sells APIs via x402" — turned out to be **inaccurate against current reality**. The deep-dive surfaces that misframing AND identifies the real product opportunity: Minebean is a **lighthouse customer use case for n-payment**, not a competitor.
- The skill.md format itself is a leading indicator of how agentic-onchain games will reach developers. Every agent host (Claude / Cursor / Kiro) reads `/skill.md` files. Minebean has shipped one. n-payment can wrap it.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-06-03 | **Minebean deep-dive — what it is, how it earns, agent-onboarding, n-payment angle** | [`2026-06-03-minebean-deep-dive/`](./2026-06-03-minebean-deep-dive/) | 6 artifacts: TL;DR, product anatomy, revenue mechanics, agent skill + onboarding flow, x402-myth-vs-reality, n-payment action items (3 product opportunities) |

## Working hypotheses (current — 2026-06-03)

- **Minebean is a gamified mining protocol, not an x402 marketplace.** Live since Feb 25 2026 on Base. 5×5 grid + 60s rounds + Chainlink VRF + ETH/BEAN rewards. Fair-launch, no pre-mine.
- **Revenue is on-chain protocol fees, not HTTP-402 API sales.** 1% admin + ~10% vault on losers + AutoMiner executor fee + 10% roasting fee. DeFiLlama shows **$4.1M annualized fees** vs $146.9K market cap (P/F < 0.1) — small token, real economic engine.
- **The agent-onboarding wedge is the published `skill.md`.** 31-chunk, 19.5K-char spec covers contracts + REST API + SSE streams + strategy + EV calc + critical rules. **This is exactly the format n-payment can extend with paid x402 endpoints.**
- **/agents page is half-shipped roadmap.** 5 reference agents (AGENT_001-005) listed with empty stats. /agents/agent1 detail page = "Loading agent data..." (broken). /beanbook + /integrations return empty. So the **agent marketplace is the next product line**, not yet revenue-generating.
- **n-payment is NOT a Minebean competitor.** Minebean is a **lighthouse customer**: (a) wrap skill.md as an n-payment-skill module for every Claude/Cursor/Kiro agent, (b) build a paid x402 BEAN Strategy MCP that prices EV/odds, (c) route Minebean's competitive scraping through SpaceRouter residential proxy.

## Open research questions

1. Does Minebean actually plan to ship paid (x402) endpoints? Founder DM or X-post search needed.
2. Who's the team? X.com bot-blocked; LinkedIn search may help.
3. What's the volume on AutoMiner specifically (% of all rounds executed via AutoMiner vs manual)?
4. Are there any known agents that compete on the BEAN game today — i.e., is there an active "BEAN bot" community we can reach?
5. Does the team have a Discord we can engage with?

## Cross-references

- **n-payment topic** — [`../n-payment/`](../n-payment/). Paid-MCP-as-a-Service beachhead is exactly the lane Minebean opens up as a customer.
- **creditcoin topic** — [`../creditcoin/`](../creditcoin/). SpaceRouter angle: agents playing BEAN benefit from residential-proxy IPs when scraping competitor grid state.
- **Source ingest** — `_ingest/2026-06-03-www-minebean-com-skill-md/` (31 chunks of canonical agent spec).

## How to add a session here

1. New folder: `research/minebean/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
