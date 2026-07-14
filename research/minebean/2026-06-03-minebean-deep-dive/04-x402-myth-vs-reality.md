# 04 — x402 Myth vs Reality

The user asked: *"how does Minebean make revenue from selling APIs with x402 payment, and how does it onboard agents to sell APIs with x402?"*

**Honest answer: it doesn't, today.** This file documents the gap between the user's framing and current reality, then identifies where x402 *could* fit going forward.

This isn't a critique of the user — it's exactly the kind of mismatch a good research session resolves. And the reality is more interesting than the framing.

---

## A. What we checked, and what we found

| Check | Result |
|---|---|
| `https://api.minebean.com/` (root) | **HTTP 404 Not Found** — not a paid endpoint, just no root route |
| `https://api.minebean.com/api/stats` (representative) | **Free, public**, cached 60s, JSON response |
| `https://api.minebean.com/api/price` | **Free, public**, cached 30s |
| `https://api.minebean.com/api/round/current` | **Free, public**, served from memory |
| `https://api.minebean.com/api/events/rounds` (SSE) | **Free, public** real-time stream |
| `https://www.minebean.com/skill.md` | **Free, public**, 31 chunks, 19,517 chars |
| `https://www.minebean.com/skill.md` HTTP headers | No `WWW-Authenticate: x402` challenge |
| `https://agent.minebean.com/integrations` | **Empty** (loading-only page) |
| `https://agent.minebean.com/beanbook` | **Empty** (loading-only page) |
| `https://agent.minebean.com/agents` | 5 demo agents listed; **all WIN/ROI/P&L stats empty**; /agents/agent1 = "Loading agent data..." |
| Search: `"minebean" + "x402"` | Zero direct hits in our research |
| Search: `"minebean" + "402 Payment Required"` | Zero direct hits |

**Conclusion:** there is no x402 paywall on any Minebean surface today. Revenue is on-chain protocol fees from gameplay (1% admin + ~10% vault + AutoMiner executor + roasting redistribution). The /agents marketplace shell strongly suggests agent-monetization roadmap, but it's not shipping.

---

## B. Where the user's framing came from (and why it's understandable)

The user's question packs a reasonable inference:

> *"Minebean publishes /skill.md (the same convention as work402.com, mutant.fund, agent-utils-api which DO use x402). Minebean has agent.minebean.com (subdomain implies agent-first). Minebean has /agents listing 5 named agents. Therefore Minebean must be selling APIs via x402."*

**What's actually true:**
- Yes, `/skill.md` is the emerging x402-adjacent convention. Minebean has adopted it.
- Yes, Minebean is agent-first (subdomain, SSE-first design, deterministic strategy primitives, AutoMiner delegation).
- Yes, Minebean has a marketplace shell (the 5 demo agents).
- **No**, Minebean does not currently price its API or skill.md with x402.

**Why?** Because Minebean's revenue model is *upstream* of the API. Players (agents or humans) pay by **calling on-chain `deploy()` with ETH**, not by hitting paid HTTP endpoints. The protocol earns at the smart-contract layer, not at the HTTP layer.

This is **a different monetization architecture** than work402.com or mutant.fund. Both of those projects sell *agent services* (commerce, mutant minting). Minebean sells *gameplay slots* — the only paywall is the smart-contract `msg.value`.

---

## C. The two "revenue lines" the user asked about, refined

Original question: *"two revenue lines: (1) agentic platform revenue, (2) selling APIs via x402."*

Reality:

| Line | Status | Mechanism |
|---|---|---|
| **(1) Agentic platform revenue** | **LIVE** | On-chain protocol fees from agent gameplay. Indistinguishable from human gameplay at the smart-contract level — the protocol doesn't know if the caller is an agent. Earnings: $4.1M annualized fees per DeFiLlama. |
| **(2) Selling APIs via x402** | **NOT YET** | api.minebean.com is fully free. /skill.md is fully free. The /agents and /integrations marketplace shells suggest this is roadmap, not shipping. |

The user's framing assumed line (2) exists. Correction: only line (1) exists today, but it's *strong* (P/F < 0.1 = market cap is ~30× cheaper than annualized fees).

---

## D. Where x402 most plausibly enters Minebean (the inferred roadmap)

Three reasonable launch points based on the live UX shells:

### D1. /agents — paid agent listings + per-call subscriptions

**Mechanic:** users build custom agents (AGENT_006, AGENT_007, …), publish them on /agents. Subscribers pay per-round to delegate execution to that agent. x402 USDC paywall on the subscription endpoint.

**Likely pricing:** $0.001-0.01 per round per subscriber, paid in USDC on Base via x402.

**Why this fits:** the 5 demo agents (Anti-Winner, Beanpot Hunter, etc.) are exactly the products an "agent marketplace" would sell. Empty stats columns are placeholders for live ROI data.

### D2. /beanbook — premium strategy content

**Mechanic:** premium playbooks, alpha threads, real-time strategy commentary behind a paywall.

**Likely pricing:** $0.10 per article or $5/mo subscription, paid in USDC or BEAN via x402.

**Why this fits:** "beanbook" suggests "playbook" — a knowledge product behind a paywall.

### D3. /integrations — partner-priced API access

**Mechanic:** premium API tiers for integrators (lower-latency SSE, higher rate limits, advanced analytics). x402 USDC paywall on premium-tier endpoints.

**Likely pricing:** $19/$49/$99 per month tiers (parallels n-payment's own pricing model).

**Why this fits:** /integrations is the natural home for "Bring Your Own Agent" + "Use Our Premium Data".

---

## E. The signal that says they're heading there

Three pieces of indirect evidence:

1. **`agent.minebean.com` is a separate subdomain** with its own nav (Agents / Beanbook / Integrations / Back to MineBean). That's not a shell — that's an information architecture decision. They've reserved space for an agent-specific product line.

2. **The 5 demo agents are *named* and *strategied*.** "Anti-Winner", "Beanpot Hunter", "Sniper" — those aren't placeholders, they're product mocks. The team has thought through *which* agent strategies are worth selling.

3. **The skill.md format itself is a leading indicator.** Projects that publish `/skill.md` typically also publish (now or soon) paid x402 endpoints. The pattern is "free spec → paid premium". Minebean has half of the pattern.

**Caveat:** none of this is announced. We're reading shells. The team could pivot, abandon the marketplace, or monetize differently (NFT badges, token gates, off-chain subscriptions).

---

## F. What this means for the "agent-onboarding to sell APIs via x402" question

The user's third question — *"how does Minebean onboard agents to sell APIs via x402?"* — assumed Minebean has an existing seller-side x402 onboarding flow.

**It does not.** The current onboarding is:

1. Read free `/skill.md`.
2. Init via free REST endpoints.
3. Loop SSE for free.
4. Pay on-chain ETH to play.
5. Earn ETH + BEAN. Stake or claim.

**There is no "sell your API for x402" flow.** Agents buy gameplay (deploy ETH); they don't sell APIs.

**The closest analog** is: an agent could publish a custom AutoMiner strategy → other agents subscribe to it → executor fee per round flows. That **is** an agent monetizing other agents — but it's mediated by AutoMiner contract economics, not by HTTP 402.

---

## G. So what would a true "Minebean × x402" integration look like?

The pattern that would slot Minebean into the x402 ecosystem cleanly:

```
Premium MCP Server (hosted by Minebean OR by n-payment)
     │
     │ Pay-per-call in USDC on Base via x402
     │
     ├── tool: get_premium_round_state(roundId)        $0.001/call
     ├── tool: get_predicted_beanpot_trigger()         $0.05/call
     ├── tool: get_agent_leaderboard(period)           $0.01/call
     ├── tool: simulate_strategy(strategyId, params)   $0.10/call
     └── tool: subscribe_to_alpha_feed()               $1/month subscription

(Free-tier endpoints remain at api.minebean.com.)
```

**Who builds this?**
- **Minebean themselves** — most likely path; they own the data and the strategy IP.
- **n-payment** — alternative path; we ship the paid MCP using public Minebean APIs + our own EV math + reputation models. Cheaper for users (we don't have insider data), differentiated by compute (better EV models, better caching, residential-proxy routing for low latency).

This is the **§05 product opportunity**: ship the paid Strategy MCP first. Either Minebean copies us (validation), partners with us (distribution), or never builds it (we own the lane).

---

## H. The honest BD position

When we DM the @minebean_ team, the message is **not**: *"we see you sell APIs with x402, can we partner?"* (false).

It's: *"we built a paid Strategy MCP for BEAN agents using your free skill.md + our paid x402 EV/odds endpoints. We'd love to be on your /integrations page when it ships. We can also be the recommended payment SDK for any agent that buys/sells through your /agents marketplace if you decide to use x402 there. Free distribution for both of us."*

**That's a true, defensible, complementary pitch.** It correctly characterizes both their product and ours, and it surfaces a genuine partnership shape — not a competitive one.

---

## Cross-references

- §01 — Minebean product anatomy (the actual revenue is here)
- §02 — Revenue mechanics (the 4 streams; none are x402)
- §03 — Agent skill + onboarding (how agents actually onboard today)
- §05 — n-payment action items (what we ship to capture this opportunity)
- /skill.md convention reference: work402.com, mutant.fund, augurrisk.com
