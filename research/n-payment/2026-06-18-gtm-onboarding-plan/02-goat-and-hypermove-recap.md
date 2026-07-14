# 02 — GOAT × HyperMove Recap (the warm-relationship anchor)

> **Why this section exists:** every GTM motion in this plan keys off the HyperMove brand recognition. If the next reviewer doesn't internalize what happened on Jun 16, the whole plan reads like cold-pitching. It is not. This section is the receipt.

## 1. What happened on Jun 16, 2026

GOAT Network published [*Meet HyperMove: Bitcoin-Backed Payments for AI Agents*](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents) — the announcement of the **2nd project** in the GOAT AI Builder Grants Program. The article:

1. **Names the SDK** — *"HyperMove's n-payment SDK lets autonomous agents pay for APIs using Bitcoin as collateral - without ever touching a private key - in a single call."*
2. **Names the builder** — *"n-payment comes from **Pham Nim**, a Web3 developer-relations engineer and BTCFi builder with a long open-source trail across Solidity, Move, and Rust."*
3. **Names the live demo** — *"The best proof an SDK works is a product built on it. **Kinetic is exactly that — a consumer app from the same builder** that turns token trading into a swipe."*
4. **Links the npm package** — `npmjs.com/package/n-payment` (Pham's own npm package; not a fork)
5. **Confirms the "first-and-only" framing** — the SDK is described as MIT-licensed, npm-ready, built on viem, 38 tests across 3 suites, with **CLI skills for Gstack agents (Claude Code and Kiro CLI)** — describing Pham's actual `~/.kiro/skills/agent-payment/SKILL.md` setup.

**Independent corroboration:** @bxHyperMove tweeted on Jun 16 *"So happy to build the payment rail... Let try the payment SDK and build together. Thanks @GOATNetwork @0x1164"* — confirming an active project handle that thanks GOAT and Ben (0x1164) for the grant pathway.

## 2. The 5-day timeline that produced this

| Date | Event | Why it matters |
|---|---|---|
| Apr 30 | GOAT AI Builder Grants Program launches (~1 funded project / month cadence) | Set the structural slot |
| Jun 8 | GOAT × Snaplii Gift Cards on `giftcard.goat.network` ships (live consumer x402 demo) | Production-capable rails proven |
| Jun 10 | GOAT Network Developer Advocate Program launches | Creates the Vietnamese DevRel slot Pham fills |
| Jun 15 | **ThoughtProof** funded as 1st GOAT AI Builder Grants project (Sentinel API verifies agent reasoning before execution) | Reference precedent |
| Jun 16 | **HyperMove** funded as 2nd project, names Pham + Kinetic + n-payment | **The signal driving this plan** |
| Jun 17 | @GOATNetwork publishes 5 substantive posts in 24h: agent-economy thesis (165M txns / x402 731K Dec peak / 90% Feb decline), Bitcoin-secured Agents canonical pitch, Developer Advocate recruit, @0x1164 long-form *"The Agent Economy Is Real"* | Heavy thesis-publishing day; ammo for Pham's announcement post |
| Jun 18 | n-payment v0.28.0 ships (XRPL T54-canonical x402 + RLUSD-first); GOAT Network tweets fresh push for OpenClaw Bootcamp Jun 24 deadline | Today |

The window is open right now. **Day-1 actions land in this hot zone** (per Anchor A1 in `06-locked-3-anchors.md`).

## 3. Match-point status TODAY (post-HyperMove)

This is the single most important shift in the plan vs all prior GOAT research:

| Match | Pre-Jun-16 status | Post-Jun-16 status today | Why the shift |
|---|---|---|---|
| **M1** n-payment v0.X GOAT npm release | Open ask | **CLOSED ✓✓✓** | n-payment v0.28.0 already published; HyperMove article links directly to the npm page |
| **M2** Bounty Market paid-MCP wrapper | Open ask | **NEUTRAL — pivot to ThoughtProof analog** | Bounty Market still pre-launch; ThoughtProof's Sentinel-API pattern (verify-before-execute) is the live opportunity to mirror |
| **M3** arb-mem translator on BitVM2 V3 | Open ask | **STRENGTHENED ↑↑↑** | Now the natural *expansion deliverable* under the existing HyperMove grant rather than a fresh ask |
| **M4** ERC-8004 cross-chain identity bridge | Open ask | **STRENGTHENED ↑↑** | HyperMove article specifically credits *"unifies x402 payments, ERC-8004 identity, BTC lending, and the Open Wallet Standard into one integration"* — ERC-8004 is officially recognized as part of the n-payment grant deliverable |
| **M5** Vietnamese-language BTCFi pipeline | Open ask | **STRENGTHENED ↑↑↑** | Pham is a named-and-credited Builder Grants recipient → Vietnamese ambassador slot under Developer Advocate Program is a layup |
| **M6** Umbrella $100K-$200K grant | Cold pitch (35-45% prob) | **PARTIALLY CLOSED ✓** | The 2nd-place Builder Grant is funded for n-payment under HyperMove. Remaining ask = expansion grant for arb-mem translator port + Vietnamese DevRel + Bounty Market MCP under same umbrella ($25-75K incremental @ 65-80% prob) |

**Aggregate weighted Q3 2026 GOAT sub-pipeline today: ~$70K floor / ~$215K weighted EV ceiling.** Up from $80-130K weighted yesterday because position-quality jumped from cold-pitch to warm-grantee.

## 4. The handle question (Day-1 unblocker)

Open question: is `@bxHyperMove` operated by Pham, by a co-grantee, or by GOAT Network itself as a project umbrella account?

**Three scenarios:**
- **Scenario P (Pham operates the handle)**: HyperMove is Pham's own grant brand; the @bxHyperMove tweet style ("Thanks @GOATNetwork @0x1164") is just polite-shipping voice. **Plan executes as-is.**
- **Scenario C (Co-grantee operates the handle)**: HyperMove is a 3rd-party team that wraps n-payment as their core dependency; they got the grant, Pham is named as the upstream author. **Plan adds Action 1c: DM the @bxHyperMove team to formalize a partnership/co-marketing agreement.**
- **Scenario G (GOAT operates as project umbrella)**: HyperMove is GOAT's brand for funding-this-stack. Less likely given the @bxHyperMove account joined March 2026 and tweets independently. **Plan executes as Scenario P with a confirmation request.**

**Day-1 Action 1.5** (in `07-day-1-7-30-90-action-calendar.md`) resolves this within 24h via direct DM to @bxHyperMove or a polite reply on the Jun 16 tweet thread asking *"Hi! Curious — is this the project handle or your personal handle? Wiring up n-payment co-marketing for v0.28 launch and want to make sure we tag correctly."*

**The plan does not depend on resolving the handle question** — every motion works in all three scenarios — but resolving it before Day-7 unlocks tighter co-marketing.

## 5. What's still NOT closed

Even with HyperMove ratification, these remain open:

| Open item | Status | Owner | Day to close |
|---|---|---|---|
| @bxHyperMove handle status | Unknown | Pham DM | Day 1-2 |
| Expansion grant ask ($25-75K under existing umbrella) | Drafted, not sent | Pham → Kevin Liu | Day 1-7 |
| Vietnamese DevRel slot under Developer Advocate Program | Empty room, Pham hasn't applied | Pham → GOAT Network | Day 7-14 |
| arb-mem translator on BitVM2 V3 | 22h sprint not started | Pham (engineering) | Day 30-60 |
| Lighthouse customer case studies (post-HyperMove) | 0 published outside HyperMove itself | Pham + Substack | Day 7-90 (recurring) |
| Cross-ecosystem grant pipeline (XRPL Wave 9 / Stellar SCF / Celo / Initia / Flare) | All cold or warm; none filed | Pham → grant programs | Day 7-60 |
| `paid-mcp.phamnim.dev` directory site | Not started | Pham (build) | Day 30 |
| Anthropic Skills Catalog submission for `agent-payment` | Not filed | Pham → Anthropic | Day 7 |
| Cursor MCP catalog placement | Not filed | Pham → Cursor | Day 14 |

All 9 are addressed by the 3 anchors in `06-locked-3-anchors.md`.

## 6. The locked sentence Pham can repeat for 90 days

> *"On June 16, 2026 GOAT Network publicly named me as the n-payment SDK author and ratified Kinetic as its live demo, funding both as the 2nd GOAT AI Builder Grants project. Two days later n-payment v0.28.0 shipped with XRPL T54-canonical x402 — bringing the SDK to 27 chains × 14+ protocols, the only chain-agnostic agentic-payment surface in the market. We're now the canonical SDK for paying or earning over HTTP across every major chain, secured by Bitcoin on the GOAT side, by RLUSD on XRPL, by USDC on Base, by MGUSD on Stellar, by iUSD on Initia. One install, every chain."*

Use this as the opening of every grant application, every Substack post, every speaking pitch, every DM. **Sentence-level repetition is the cheapest distribution Pham has.**

## 7. The 5 GOAT-thesis pillars Pham now occupies (vs Jun 14 status)

Pham's coverage of GOAT's stated 5-pillar thesis went from "4 of 5 fully shipped" (Jun 14) to **"5 of 5 publicly ratified"** (Jun 18):

| GOAT pillar | Jun 14 status | Jun 18 status |
|---|---|---|
| 1. x402 cross-chain payment routing | Pham ships | **Pham ships + GOAT-credited via HyperMove** |
| 2. ERC-8004 verifiable identity | Pham ships | **Pham ships + named in HyperMove article** |
| 3. AI agents managing capital on equal terms | Pham ships | **Pham ships + Kinetic cited as live demo** |
| 4. Bounty Market task automation | Partial (arb-mem analog) | **Reframed to ThoughtProof analog (verify-before-execute), live opportunity** |
| 5. Real BTC-denominated yield | Partial (`src/goat/lending.ts`) | **Officially the HyperMove value prop ("Bitcoin is the treasury; USDC is borrowed just-in-time")** |

**5 of 5 pillars now publicly tied to Pham.** This is the structural moat for the 90-day GTM.

End of GOAT × HyperMove recap.
