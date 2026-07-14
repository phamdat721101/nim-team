# 05 — n-payment Action Items (Gstack Synthesis)

This file answers: **what does n-payment do with the Minebean intel?** Three product opportunities ranked by effort × impact, plus the BD path and the integration spec.

---

## A. Verdict — competitor / complement / customer?

| Lens | Verdict |
|---|---|
| Direct competitor? | **No.** Minebean is a gamified mining protocol; n-payment is an agent-payment SDK. Different products, different revenue models. |
| Complement? | **Yes, lightly.** Minebean's free skill.md + REST + SSE are exactly what n-payment helps agents consume. The SDK saves agent builders ~100 lines of code. |
| Customer? | **Yes, indirectly.** Every BEAN-playing agent benefits from n-payment SDK + paid Strategy MCPs + (optionally) SpaceRouter routing. n-payment Gateway gets a real lighthouse use case. |
| Competitor for *future* x402 marketplace? | **Possibly.** If Minebean ships paid x402 endpoints (§04 D), the seller-side experience could overlap with n-payment Gateway. But Minebean's seller scope = BEAN-game alpha; n-payment's seller scope = any paid MCP. **Different markets.** |
| Strategic relationship | **Lighthouse customer + ecosystem partner.** |

---

## B. The 3 product opportunities (ranked)

### Opportunity 1 — `n-payment-skill bean_*` tools (smallest, ship first)

**What:** add `bean_check_round`, `bean_calculate_ev`, `bean_deploy`, `bean_claim_eth`, `bean_claim_bean`, `bean_stake`, `bean_compound` tools to the n-payment-skill repo. Free. Consumes only public Minebean APIs.

**Engineering cost:** ~2 days. Mostly viem-wrapping the GridMining + Bean + Staking contracts + thin REST/SSE wrappers.

**User experience:**
```
"Check the current BEAN round."
"Calculate EV. If positive, deploy 0.005 ETH using the anti-winner strategy."
"Claim my pending ETH."
"Stake all my unclaimed BEAN at 7.52% APR."
```

**Distribution effect:** every n-payment-skill installer gets it. Today: dozens. Next 90 days (with grant push): thousands.

**Revenue:** **$0 direct.** Indirect = paid-MCP installs + Gateway tier upgrades.

**Why ship first:** trivial cost, high signal value (proves n-payment plays nice with existing skill.md projects), opens the BD conversation with Minebean.

### Opportunity 2 — Paid x402 **BEAN Strategy MCP** (medium effort, real revenue)

**What:** a paid MCP server that exposes premium strategy primitives. Hosted at `bean-strategy.n-payment.dev` (or under `agents.spacerouter.run`).

**Tools + pricing:**

| Tool | Price | Notes |
|---|---|---|
| `calculate_ev_for_deploy(blockIds, ethAmount)` | $0.005 USDC | Custom EV model (better than baseline skill.md formula) |
| `find_optimal_blocks(strategy, bankroll)` | $0.05 USDC | Uses last-N-rounds analytics + Kelly criterion |
| `predict_beanpot_trigger_window(rounds_ahead)` | $0.10 USDC | Statistical model on 1/777 trigger + seasonality |
| `simulate_strategy(strategyConfig, n_rounds)` | $0.20 USDC | Monte Carlo — $1 elsewhere |
| `subscribe_alpha_feed()` | $5/mo USDC | Real-time alpha (low-latency SSE multiplexed across providers) |

**Pricing model:** all in USDC via x402 on Base. Settled per-call into n-payment Gateway operator wallet.

**Modeled revenue (from §02-I):**
- Day 30: 5% of BEAN agents × 1,440 rounds × $0.005 avg = **$3.60/day = ~$108/mo** (single MCP)
- Day 90: 30% of agents × $0.01 avg = **$21.60/day = ~$650/mo**
- Day 180 (with subscription tier): + $5/mo × 100 subscribers = **+$500/mo**

**Engineering cost:** ~6-8 days. EV model + caching layer + monte carlo + x402 paywall (already in n-payment v0.16) + Cloudflare Worker hosted runtime.

**Why ship second:** it's the **first lighthouse paid MCP for n-payment Gateway with a real, named, public audience**. Every other lighthouse MCP we ship after this benefits from the precedent ("see how the BEAN MCP works — yours can too").

**Defensibility:** anyone can build it; we ship first + we have the n-payment Gateway distribution + we have the EV math + we route through SpaceRouter for low-latency / high-availability.

### Opportunity 3 — SpaceRouter routing for BEAN agents (smallest add, ties stories together)

**What:** add a one-line config to `BeanGameClient` that routes all SSE / REST traffic through SpaceRouter residential IPs paid in $SPACE on Creditcoin.

```ts
const bean = new BeanGameClient({
  chain: 'base-mainnet',
  signer,
  proxy: 'spacerouter',          // ← this line
  spaceRouterRegion: 'KR',       // optional geo-routing
});
```

**Why agents care:** competitive grid scraping at 60s cadence × 1,440 rounds/day = 1,440 API calls minimum. Agents that compete will get rate-limited from datacenter IPs. Residential IPs solve it.

**Engineering cost:** ~0.5 day (config plumbing only — n-payment already wires SpaceRouter at the SDK level).

**Why ship third:** ties together the prior research session (Creditcoin × SpaceRouter grant) with this one (Minebean lighthouse). Demonstrates the n-payment thesis across two real products simultaneously. **Excellent material for the §06 grant pitch.**

---

## C. Sequenced 3-week sprint (if approved)

| Week | Days | Deliverable |
|---|---|---|
| **Week 1** | 1-2 | Opportunity 1: ship `bean_*` tools in n-payment-skill repo |
| | 3 | Substack post #1: *"From 120 lines to 10 lines — n-payment SDK plays Minebean"* |
| | 4-5 | DM @minebean_ team via Discord (find via X profile or Coingabbar listing) |
| **Week 2** | 6-9 | Opportunity 2: build paid BEAN Strategy MCP server (EV models + x402 paywall + Cloudflare Worker host) |
| | 10 | Deploy to `bean-strategy.n-payment.dev`; publish in n-payment Gateway catalog |
| **Week 3** | 11 | Opportunity 3: wire SpaceRouter routing for BeanGameClient |
| | 12 | Substack post #2: *"BEAN agents on residential IPs — pay-per-call game intelligence"* |
| | 13-14 | Soft launch + monitoring; first 50 paid calls collected |
| | 15 | Add to v0.20 release notes; cross-link from §06 of Creditcoin grant pitch |

---

## D. The BD message to @minebean_ (cold-but-warm)

> Subject: **n-payment SDK — we built a 10-line BEAN agent + a paid Strategy MCP**
>
> Hey team,
>
> I'm Pham, builder of [n-payment](https://github.com/phamdat721101/n-payment) — the multi-protocol agent-payment SDK on npm.
>
> We just shipped two things on top of your skill.md:
>
> 1. **Free** — a 10-line BEAN agent example using n-payment SDK. Reads your skill.md, calls your REST + SSE, deploys ETH via viem. Shipping in n-payment v0.20 README. Walkthrough: [substack link]
>
> 2. **Paid** — a BEAN Strategy MCP at `bean-strategy.n-payment.dev` that exposes EV calc / optimal blocks / beanpot prediction as paid x402 endpoints in USDC on Base. Live now. Catalog: [n-payment.dev/catalog/bean-strategy]
>
> Two asks, no pressure:
>
> 1. **Tweet/retweet** — happy to credit your team if you want a co-marketing post.
> 2. **/integrations placement** — when /integrations ships on agent.minebean.com, we'd love to be the recommended payment SDK for BEAN agents. We're already there technically.
>
> Repo: github.com/phamdat721101/n-payment (MIT). 1-pager: [link].
>
> Either way — congrats on the $4.1M annualized fees per DeFiLlama. Best risk-adjusted P/F in DeFi right now.
>
> — Pham
> https://phamnim.substack.com

---

## E. Why Minebean strengthens (not dilutes) the Creditcoin grant pitch

The §06 of the Creditcoin grant pitch (`research/creditcoin/2026-06-03-…/06-grant-pitch-and-90-day-plan.md`) has 3 lighthouse paid MCPs in the M2 milestone:

1. SpaceRouter Provider Onboarding MCP
2. Cloudflare-Block Bypass MCP
3. (placeholder)

**Replace placeholder #3 with the BEAN Strategy MCP.** Why this strengthens the grant:

- **Real, public, named lighthouse customer.** Minebean is on DeFiLlama with $4.1M annualized fees. CEIP committee can verify in 30 seconds.
- **Demonstrates n-payment plays nice with existing protocols.** Not just our own roadmap; we integrate.
- **Cross-chain story.** BEAN is on Base (USDC x402 paid MCP). SpaceRouter is on Creditcoin ($SPACE on-chain escrow). The same SDK does both. **That's the platform pitch.**
- **Revenue pathway.** Modeled $108-650/mo from one MCP. Small but real. Compounds.

**Update §06 of the Creditcoin grant pitch — replace the third lighthouse MCP with this one. Use the BEAN Strategy MCP as the M2 success metric.**

---

## F. Risk register (short)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Minebean ships their own paid Strategy MCP first | Medium | Low (validates the lane) | Move fast; differentiate on caching + SpaceRouter routing |
| Minebean's API rate-limits us if we drive lots of derived traffic | Low | Medium | Use SpaceRouter residential routing + caching layer |
| Minebean dies (rug, stagnation) | Low | Low (we lose one lighthouse, not the SDK) | Don't anchor SDK identity on BEAN; it's one of many lighthouses |
| `/skill.md` convention proves a fad | Low | Low | Format is portable; ours composes with anything else that emerges |
| User backlash on "agents enabling gambling" | Low | Medium | Position as game-mechanics agent, not gambling. Gating optional. |

---

## G. The 1-line n-payment thesis update (post-Minebean research)

Before this session: *"n-payment is the multi-protocol agent-payment SDK. 22 chains, 11 protocols, 13 flows."*

After this session: *"n-payment is the multi-protocol agent-payment SDK that ships 10-line example agents for every published `/skill.md` in the agentic economy — Minebean today, mutant.fund and augurrisk.com next."*

That's the marketing move. Free skill-wrappers as the funnel; paid MCPs as the revenue.

---

## Cross-references

- §00 (TL;DR), §01 (anatomy), §02 (revenue), §03 (skill+onboarding), §04 (x402 myth)
- Prior Creditcoin grant pitch: [`../../creditcoin/2026-06-03-creditcoin-spacecoin-grant-pitch/06-grant-pitch-and-90-day-plan.md`](../../creditcoin/2026-06-03-creditcoin-spacecoin-grant-pitch/06-grant-pitch-and-90-day-plan.md) — update the M2 lighthouse MCP list to include BEAN Strategy MCP
- n-payment Bazaar client: `n-payment/src/bazaar/client.ts` — the discovery surface where this MCP lists
- n-payment paid MCP server: `n-payment/src/agent/mcp-server.ts` — the runtime
