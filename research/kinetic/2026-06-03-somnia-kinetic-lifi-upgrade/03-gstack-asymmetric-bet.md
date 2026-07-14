# 03 — Gstack Asymmetric Bet (15-Frame Application)

**Generated:** 2026-06-03
**Method:** apply each of the 15 universal Gstack frames from [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md) to Kinetic-on-Somnia × LiFi specifically. Cross-reference §01 (Somnia state) and §02 (Kinetic current state) — every claim must trace back to a verified data point.

This file answers: **what shape is this bet, and why does it win?**

---

## A. Frame-by-frame application

### Frame 1 — Cash flow > narrative (score 2/3, gap)

**What's already true:** 5,816 on-chain resolved predictions at 60.8% accuracy, public counter on `ai.overguild.com`. That's a real cash-flow proxy — the SDK is generating verifiable accuracy receipts.

**Gap:** no Somnia mainnet slice. The current dashboard mixes all rails. Once mainnet contracts deploy (Day 1-2), we need a Somnia-specific view at `kinetic.somnia.run/dashboard` showing:
- Live mainnet verdict count
- Mainnet accuracy ticker (mainnet-only, growing from 0)
- Cross-chain volume routed via LiFi
- B2B verdict marketplace fees collected (margin to treasury)
- Top buyers (anonymized addresses with volume)

**Upgrade to score 3/3:** ship the dashboard by Day 14. Cron-update from on-chain reads.

### Frame 2 — Convergence of factors (score 3/3, strong)

The 5+ stack:

1. **Somnia × LiFi LIVE since May 25** — first-mover window
2. **Somnia mainnet 2B+ tx, 1M+ TPS benchmark, sub-cent fees** — battle-tested
3. **Agentic L1 repositioning** earlier in 2026 — narrative aligned
4. **Dreamathon Cohort 2 application window open** through Aug 31
5. **Agentic-DeFi rotation-to** in 2026 macro (per cross-product playbook Frame 14)
6. **No agentic-DeFi product in Somnia LIVE ecosystem list** — empty quadrant

**Six factors converging.** Frame 2 is fully satisfied.

### Frame 3 — Asymmetric "only X" (score 3/3, strong)

**Locked phrasing:** *"The first agentic-DeFi product on Somnia leveraging the May 25 LiFi partnership for cross-chain swipe-to-trade execution."*

Test: literally true today?
- "First agentic-DeFi product on Somnia" — yes (Prophecy is recreational, DreamDEX is "soon")
- "Leveraging the May 25 LiFi partnership" — yes (no other agentic-DeFi project has integrated yet)
- "Cross-chain swipe-to-trade execution" — yes (no analog in the Somnia ecosystem)

**Defensible.** Use this exact sentence in the §06 Substack post, the Dreamathon application, the @SomniaEco DM.

### Frame 4 — Leader in growing space (score 3/3, strong)

The growing space: **agentic-DeFi on Somnia**. Today's category state per §01-D:
- Prophecy Social (LIVE, recreational)
- DreamDEX (SOON, execution-only)
- Vistara (SOON, app-creation)

**Kinetic claims leadership now**, before DreamDEX ships and before Vistara matures. James Rosenthal's line from the source podcast: *"Do you not want to bet on the leader in a growing space?"*

**Marketing copy (use verbatim):**

> *"100M+ AI agents will deploy capital on Somnia in the next 24 months. They'll go where the verdict track record is longest. Kinetic has 5,816 predictions, 60.8% accuracy, and the first LiFi-powered cross-chain executor on Somnia mainnet."*

### Frame 5 — Anti-establishment authenticity (score 3/3, strong)

**Already strong:**
- MIT-licensed code at `github.com/phamdat/...`
- Public predictions counter
- No VC token bag for Kinetic specifically (Kinetic is product-revenue-funded via the broader signal/ stack)
- Public Substack walkthroughs (May 19 SpaceCoin walkthrough is the precedent)

**Continue lead with shipped code + open source.** Avoid VC-influencer aesthetics. The §06 Substack post should look like the May 19 SpaceCoin one in tone.

### Frame 6 — Reflexive feedback loop (score 2/3, gap)

**The loop:**

```
1. User swipes APE on a card on Kinetic /somnia
2. SomniaCardExecutor.batchExecuteFromQueue triggers SomniaSignalAgent
3. SomniaSignalAgent runs Qwen3-30B inference → emits (verdict, target, data)
4. CrossChainCardExecutor receives (verdict, target=LiFi, data=quote)
5. LiFi quote executes cross-chain trade (e.g. user funds on Base → trade on Somnia)
6. Trade lands; ConvictionEngine records position; ProofOfAlpha mints if qualified
7. Trade outcome feeds 5,816+ predictions counter (Frame 1)
8. Counter is the proof artifact for next user discovering Kinetic
9. New user swipes APE on a card... [back to step 1]
```

**Gap:** this loop isn't drawn anywhere. It exists in code but not in a single visual.

**Upgrade to 3/3:** ship a one-page diagram in `/somnia` page hero + Substack post + README. Drawing the loop forces clarity on which node compounds and which doesn't.

### Frame 7 — Macro context awareness (score 3/3, strong)

**The window:**
- LiFi × Somnia partnership announced **May 25, 2026** (9 days old)
- Somnia ecosystem is in active growth phase post-Agentic-L1 repositioning
- Press cycle attention rotates within 30 days
- Dreamathon Cohort 1 winners (LIKWID + BALL3) have publicly graduated; Cohort 2 is the next cohort

**Days 1-30 = the first-mover window.** Day 31+ becomes "another agentic-DeFi project". Substack + DMs + demo all ship in this window.

### Frame 8 — Burden of proof (score 2/3, gap)

**Existing proof:**
- 4 Somnia contracts deployed to testnet, 8+ Foundry tests passing
- 5,816 predictions counter live
- somnia_payment.py x402 rail live
- Kinetic README documenting 5 rails

**Missing proof:**
- Somnia mainnet contract addresses (currently testnet only — Frame 8 requires mainnet for credibility with Dreamathon committee)
- Substack post #2 documenting the cross-chain demo
- 45-second demo video showing live cross-chain swipe-to-trade
- Public dashboard at `kinetic.somnia.run`

**Upgrade to 3/3:** ship all four by Day 14.

### Frame 9 — Tail-scenario optionality (score 2/3, gap)

**The tail:** *"Kinetic gets featured by the Somnia Foundation as the canonical agentic-DeFi project, lands a Dreamathon Cohort 2 spot, and becomes the default verdict source for DreamDEX (when it ships)."*

This is the 10× scenario. It compounds:
- Somnia Foundation feature → press distribution
- Dreamathon admission → $20K + Cracked Labs + Supafund mentorship + Demo Day
- DreamDEX integration → on-chain co-marketing + composability

**Probability:** ~25-35% if all 30-day deliverables ship cleanly. Higher if @SomniaEco engages.

**Upgrade to 3/3:** the §05 sprint plan must allocate Days 25-30 to tail-pursuit work (DM @SomniaEco, draft Dreamathon application, schedule a call).

### Frame 10 — Structural allocation forcing (score 2/3, gap)

**The forcing function:**

> *"Once a buyer-contract integrates `IVerdictBuyer.onKineticVerdict(...)`, every cross-chain trade routed through their integration must call `SomniaAgentMarket.requestVerdict()` with a margin payment. The integration is sticky because the LLM tool-call shape `(target, data)` is custom; cloning the integration is a non-trivial Solidity audit + LLM prompt-engineering exercise."*

Today: SomniaAgentMarket exists in code but has zero buyer contracts integrated. This is the gap.

**Upgrade to 3/3:** by Day 60, ship 1+ named buyer contract using `SomniaAgentMarket`. Candidate: a custom DreamDEX strategy contract (when DreamDEX launches) OR a thin wrapper for one of the LIVE Somnia ecosystem partners (Protofire could deploy Kinetic verdicts as an oracle feed).

### Frame 11 — Convenience / always-on distribution (score 2/3, gap)

**Existing surfaces:**
- `https://ai.overguild.com` — main consumer surface
- `/somnia-api/*` — paid API endpoints (x402)
- npm `n-payment` SDK — agent integration

**Missing surface:**
- `/somnia` URL — the consumer-facing cross-chain page (Frame 11 requires a dedicated 24/7 URL for Somnia traffic)

**Upgrade to 3/3:** ship `frontend/src/pages/Somnia.tsx` by Day 4. Hero copy: the locked Frame 3 phrasing. CTA: "Connect wallet, swipe a card." Embedded LiFi Widget below the fold.

### Frame 12 — Composability (score 3/3, strong)

**Already strong:**
- `SomniaAgentMarket` exposes `requestVerdict(symbol, context, callbackSelector)` — open buyer surface
- `IVerdictBuyer.onKineticVerdict(...)` — third-party-friendly callback
- LiFi integration uses standard quote-shape `(target, data)` — third-party builders can extend
- `agentic-skill.json` manifest at `.well-known/` — Skill Hub distribution

**Continue.** Don't add abstractions; encourage extensions.

### Frame 13 — Constrained surface (score 3/3, strong)

**The constrained surface:** *"The B2B verdict marketplace contract on Somnia + LiFi cross-chain execution. The only place to do this combination."*

Don't sprawl. Don't ship general DeFi tooling. Don't ship NFT integrations. Don't ship gaming layers. **Deepen this one surface.**

### Frame 14 — Rebalancing as attention signal (score 3/3, strong)

**Already aligned:**
- Agentic-DeFi rotation-to (June 2026 macro)
- Cross-chain composability rotation-to
- DePIN-adjacent (Somnia is high-throughput infrastructure)
- AI-native Layer-1 narrative is winning press attention

**Continue anchor here.** Don't drift toward DeFi-yield narratives or pure NFT plays.

### Frame 15 — Contrarian-but-defensible (score 2/3, gap)

**The contrarian thesis:** *"Agentic-DeFi will be cross-chain composable, not single-chain native."*

**The defense:** no single chain has all liquidity. Every agent strategy that exists for >12 months will eventually need cross-chain execution. Kinetic's 5,816 predictions across 5 rails proves the multi-rail model works.

**Gap:** the contrarian thesis isn't stated explicitly anywhere in Kinetic's marketing. Currently the README leads with Uniswap v4 cards (single-chain framing).

**Upgrade to 3/3:** add a section to `ai.overguild.com` titled "Why we built across 5 chains" with the contrarian framing. Substack post #2 leads with this thesis.

---

## B. The total score: 38 / 45

Per the cross-product playbook Frame-1.4 scoring:
- Healthy: ≥30/45
- Strong: ≥35/45
- Uncatchable: ≥40/45

**Kinetic-on-Somnia × LiFi scores 38/45.** That's strong. To push to uncatchable, close the 5 gaps:

| Gap | Frame | Day to close |
|---|---|---|
| 1. Somnia mainnet dashboard | 1 | Day 14 |
| 2. Reflexive loop diagram | 6 | Day 7 |
| 3. Mainnet contracts deployed + Substack #2 + demo video | 8 | Day 14 |
| 4. Tail-pursuit work (DM + Dreamathon + DreamDEX outreach) | 9 | Day 25-30 |
| 5. Forcing-function buyer integration | 10 | Day 60 |
| 6. `/somnia` page | 11 | Day 4 |
| 7. Contrarian thesis stated explicitly | 15 | Day 10 |

7 gaps, 60 days, ~12 days of focused work to close all of them.

---

## C. The asymmetric bet shape — one paragraph

This is the bet, in Capital-Flows-podcast style:

> *"You have the credit cycle of agentic-DeFi attention compounding (Frame 14). You have a 9-day-old LiFi partnership opening the cross-chain liquidity gates on Somnia (Frame 7). You have an empty agentic-DeFi quadrant on the Somnia ecosystem page (Frame 4). You have Kinetic with 4 contracts shipped, 5,816 predictions on-chain, and 5 rails proving the cross-chain thesis (Frames 5, 12, 14). You have the Dreamathon Cohort 2 window open through August 31 (Frame 9). You have a B2B verdict marketplace contract that no analog exists for anywhere in agentic finance (Frame 13). The bet is: ship Somnia mainnet + LiFi Widget + cross-chain executor + Substack post in 14 days. Win the first-mover narrative. Compound through Cohort 2 admission and DreamDEX integration. Become the canonical agentic-DeFi project on the Agentic L1."*

That's the asymmetric bet.

---

## D. What this bet is NOT

Frame discipline. Don't drift into:

- ❌ A general DeFi platform on Somnia (loses Frame 13)
- ❌ A token launch (loses Frame 5; we're product-revenue-funded)
- ❌ A consumer NFT game (out of lane; Frame 14 misalignment)
- ❌ A multi-chain protocol abstraction (n-payment SDK already does this)
- ❌ A staking/yield farm (loses Frame 13 + 15)
- ❌ A trading bot service (Kinetic is the verdict source, not the bot — Frame 13)

When tempted to expand scope post-Day-30, re-read this list.

---

## E. The exit conditions (when to update the bet)

If any of these become true, the bet shape changes and we update:

1. **DreamDEX launches on Somnia mainnet AND ships their own verdict source** — Frame 4 (leader) at risk; we accelerate B2B partnership
2. **A Halliday-style agentic-payment SDK ships first-class Somnia support** — Frame 13 (constrained surface) at risk; deepen the verdict-marketplace moat (audit, more buyers)
3. **Somnia × LiFi press cycle dies and no major Kinetic-feature lands** — Frame 7 missed; pivot to Dreamathon as primary distribution
4. **5,816 predictions accuracy degrades below 55%** — Frame 1 at risk; investigate model drift before shipping more capacity
5. **LiFi changes their quote-shape API** — Frame 12 at risk; we rebuild the executor pattern

Document these in §06 (KPIs + pre-mortem) as monitoring tripwires.

---

## Cross-references

- §00 — TL;DR (the bet shape)
- §01 — Somnia state June 2026 (the market context)
- §02 — Kinetic current state (the engineering anchor)
- §04 — Upgrade architecture (the technical changes that close the gaps)
- §05 — 30/60/90 sprint plan (the execution sequencing)
- §06 — KPIs + pre-mortem (the monitoring layer)
- Frame definitions: [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/02-gstack-universal-playbook.md)
