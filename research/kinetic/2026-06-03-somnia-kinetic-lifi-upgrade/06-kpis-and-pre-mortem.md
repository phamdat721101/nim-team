# 06 — KPIs and Pre-Mortem

**Generated:** 2026-06-03
**Anchor:** §05 (sprint plan) supplies the milestones; §03 (Gstack frames) supplies the proof-of-progress lens.

This file is the **monitoring layer**. Run the numbers weekly. Run the pre-mortem at every milestone (M1, M2, M3, M4).

---

## A. KPIs — the public dashboard spec

These appear at `kinetic.somnia.run/dashboard` (per §04-B.6) AND in the monthly Substack updates.

### A.1 — Headline counters (always-visible top of page)

| Metric | Day 30 target | Day 60 target | Day 90 target |
|---|---:|---:|---:|
| Mainnet verdict count | 50 | 200 | **1,000** |
| Mainnet accuracy (rolling) | 60%+ | 60%+ | **60%+** |
| Cross-chain volume routed via LiFi (USD) | $500 | $5,000 | **$25,000** |
| B2B verdict marketplace fees (USD) | $25 | $500 | **$5,000** |
| Active named buyer contracts | 0 | 1 | **2+** |

### A.2 — Engagement signals

| Metric | Day 30 | Day 60 | Day 90 |
|---|---:|---:|---:|
| Substack posts published | 2 | 4 | 5 |
| Cumulative Substack reads | 500 | 1,500 | **10,000** |
| Twitter/X impressions on integration content | 5,000 | 25,000 | 100,000 |
| Discord engagement (replies / DMs from Somnia + LiFi communities) | 5+ | 20+ | 50+ |
| GitHub stars on signal/ repo | +25 | +100 | +250 |

### A.3 — Partnership signals

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Active partnership conversations (Somnia, LiFi, DreamDEX, Protofire, BitGo) | 2 | 4 | 6 |
| Featured / co-marketing posts (Somnia, LiFi, partner) | 0 | 1 | 3 |
| Dreamathon Cohort 2 status | submitted | review | admitted OR pivoted |
| Coinbase Bazaar listing | n/a | applied | live |

### A.4 — Internal proof-of-shipping signals

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Mainnet contracts deployed | 5 (4 Somnia + CrossChainCardExecutor) | 5 + LiFi Composer | 5 + Composer + buyer reference |
| Frontend `/somnia` live | yes | yes | yes |
| Backend `/somnia-api/lifi-quote` live | yes | yes | yes |
| Public dashboard live | v0 | v1 (with reflexive-loop diagram) | v1.1 (with retro link) |
| `agentic-skill.json` updated | yes | yes | yes |

---

## B. Frame-progression scorecard (for the Friday review)

Per the cross-product Gstack playbook §C and the §03 baseline (38/45):

| Frame | Day 0 score | Day 30 target | Day 60 target | Day 90 target |
|---|:-:|:-:|:-:|:-:|
| 1. Cash flow > narrative | 2 | 3 | 3 | 3 |
| 2. Convergence | 3 | 3 | 3 | 3 |
| 3. Asymmetric "only X" | 3 | 3 | 3 | 3 |
| 4. Leader in growing space | 3 | 3 | 3 | 3 |
| 5. Anti-establishment | 3 | 3 | 3 | 3 |
| 6. Reflexive loop | 2 | 3 | 3 | 3 |
| 7. Macro context | 3 | 3 | 3 | 2 (window closes) |
| 8. Burden of proof | 2 | 3 | 3 | 3 |
| 9. Tail-scenario | 2 | 2 | 3 | 3 |
| 10. Forcing function | 2 | 2 | 3 | 3 |
| 11. Convenience | 2 | 3 | 3 | 3 |
| 12. Composability | 3 | 3 | 3 | 3 |
| 13. Constrained surface | 3 | 3 | 3 | 3 |
| 14. Rebalancing | 3 | 3 | 3 | 3 |
| 15. Contrarian | 2 | 3 | 3 | 3 |
| **Total / 45** | **38** | **41** | **44** | **44** |

Day 60 hits **44/45 (uncatchable)**. Day 90 holds at 44 because Frame 7 (macro context) naturally degrades as the May 25 news cycle fades — that's expected and not a regression in execution.

---

## C. Pre-mortem (Tigers / Paper Tigers / Elephants)

Pre-mortem framing: imagine it's Day 90 and the project failed. Why?

### C.1 — Tigers (real risks, address now)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|:-:|:-:|---|
| T1 | **Mainnet deploy fails / contracts misbehave** because mainnet `IAgentRequester` platform address differs from testnet | M | H | Verify mainnet address from docs.somnia.network/agents BEFORE deploy. If docs are stale, ask in Somnia Discord. Defer 3 days if needed. |
| T2 | **LiFi router contract not yet deployed on Somnia mainnet** | M | H | Verify via docs.li.fi/introduction/lifi-architecture/smart-contract-addresses. If not deployed, whitelist Jumper or fallback to a self-deployed mock router for demo purposes; resubmit when LiFi ships. |
| T3 | **DreamDEX launches with their own verdict source** | M | M | We move first on the verdict-marketplace narrative. Keep our integration depth (Foundry tests, Substack walkthroughs) as moat. |
| T4 | **No partnership replies in 30 days** | M | M | Pivot to direct user-acquisition via Twitter Ads + Somnia Discord ambassador push. Don't wait passively. |
| T5 | **Verdict accuracy degrades on mainnet** (model drift, LLM consensus mismatch) | M | H | Monitor weekly. If accuracy drops <55%, pause batch executions until retrained. Prepare a fallback "verdict freeze" toggle in `signal_engine.py`. |
| T6 | **Helper unavailable** | M | M | Critical path (§F) only requires Pham. Helper tasks can shift to weeks 3-4 of M2 without affecting M1. |
| T7 | **Substack posts underperform (<100 reads)** | M | M | Re-pitch on alternative channels: YouTube interview (Capital Flows-style), X/Twitter threads, Hacker News submission, Reddit /r/cryptodevs. Don't double down on a dead channel. |

### C.2 — Paper Tigers (overblown, monitor)

- **"Other agentic-DeFi projects will ship on Somnia first"** — Somnia ecosystem page shows none in LIVE list as of June 3. Even if one launches in 30-60 days, our 12-month track record is unclonable. Calm.
- **"LiFi pulls Somnia support after partnership"** — LiFi has 60+ chains and rarely deprecates support. Low probability.
- **"Somnia mainnet RPC reliability"** — 9 months of mainnet uptime + battle-tested. Use multiple RPC providers (somnia.network/developer/network-info lists 3+ providers).
- **"Cohort 2 admission required"** — Cohort 2 is *one* tail bet, not the only one. Coinbase Bazaar listing + LiFi Composer integration + DreamDEX integration are all alternative tails.

### C.3 — Elephants (unspoken, surface now)

- **Pham can't sustain 60h/week for 90 days.** §05 plan calibrates for 50h/week with helper. If helper unavailable AND Pham is solo, M3 deliverables slip but M1 critical path still ships.
- **The "only X" claim weakens once a competitor launches.** Frame 3 erodes naturally over 12 months. The mitigation is shipping enough proof artifacts (Substacks, dashboard, partnerships) by Day 60 that the leader claim sticks even when challengers arrive.
- **Mainnet money is real money.** Test deeply on testnet before any mainnet `cast send`. No "we'll fix it post-launch" attitude with smart contracts.
- **The Substack walkthrough is a reproducible pattern, not a one-time win.** Apply the May 19 SpaceCoin walkthrough template (steps + pitfalls + critical addresses) to every new chain integration. Consistency = compounding distribution.
- **Dreamathon judges read decks; n-payment-style README depth might be wasted.** Prepare both: a 10-slide Cohort 2 deck AND the README/Substack stack. Use the deck for application; route reviewers to the deeper materials only if asked.

---

## D. Tripwires by frame (when to update §05 sprint)

These are the specific "if X happens, modify the plan" rules. Pin to wall.

| Tripwire | Affected frame | Action |
|---|---|---|
| Somnia mainnet platform addr unverifiable by Day 1 | F8 | Defer mainnet deploy to Day 3. Use Day 2 to ask Somnia Discord. |
| LiFi router for chain 5031 not whitelistable by Day 6 | F10 | Whitelist a placeholder; defer cross-chain executor live testing 1 week. |
| Substack #2 < 100 reads after 7 days (Day 19) | F8 | Re-pitch via YouTube interview. Don't double Substack effort. |
| Zero partnership DMs answered by Day 21 | F4, F9 | Reach out to alternative ecosystem partners (Privy, BitGo, Protofire). |
| Dreamathon Cohort 2 rejected at Day 30-45 | F9 | Pivot tail to Bazaar listing + Somnia Foundation feature. Don't reapply. |
| Verdict accuracy < 55% on mainnet at any check | F1 | Pause batch executions immediately. Investigate before resuming. |
| LiFi changes their `/v1/quote` API shape | F10, F12 | Update `somnia_lifi.py` adapter; maintain backwards-compatible response shape for `/somnia-api/lifi-quote` consumers. |
| Helper drops out before Day 14 | (operational) | Reduce M2 dashboard polish + Substack #3 cadence; keep critical path. |

---

## E. Reporting cadence (the discipline that keeps it honest)

### E.1 — Daily (5 min)

- Check `kinetic.somnia.run/dashboard` for any data anomalies
- Check Discord/X for partnership replies
- Mark today's task as done OR slipped (with a 1-line reason)

### E.2 — Weekly (30 min, Friday afternoon)

- Score project on 15 Gstack frames
- Identify the lowest-scoring frame
- Pick 1-2 tasks for next week to close the gap
- Update §05 day-by-day if anything significant changed

### E.3 — Milestone (60 min, Day 14 / 30 / 60 / 90)

- Run pre-mortem: any new Tigers, Paper Tigers, Elephants?
- Update KPIs vs targets
- Substack post or internal retro doc summarizing the milestone
- Adjust next-milestone plan based on what's learned

### E.4 — Public

- Substack post #2 (Day 12)
- Substack post #3 (Day 20)
- Substack post #4 (Day 30)
- Substack post #5 (Day 60)
- Substack post #6 (Day 90 retro)

5 posts in 90 days = the externally-visible cadence. Internal retro doc happens at every milestone.

---

## F. What "uncatchable" looks like at Day 90

If everything compounds:

- **Mainnet verdict count: 1,000+** (live ticker on dashboard)
- **Cross-chain volume routed: $25K+** (LiFi attribution dashboard verifies)
- **Marketplace fees: $5K+** (on-chain receipts)
- **2+ named buyer contracts** (Protofire OR DreamDEX OR custom)
- **Coinbase Bazaar listing live** (3-channel paid-API distribution)
- **Dreamathon Cohort 2 admitted** ($20K + Cracked Labs + Supafund + Demo Day)
- **5 Substack posts** with cumulative 10K reads
- **Frame score 44/45** (only Frame 7 macro context naturally fades)

That's "uncatchable on Somnia agentic-DeFi" for at least 6 more months. The next session (Day 90) is the retro — what worked, what didn't, what's next.

---

## G. The single sentence for Day 90 retro

When the retro post lands at Day 90, it should be summarizable in one sentence:

> *"Kinetic became the canonical agentic-DeFi project on Somnia by riding the May 25 LiFi partnership window — shipping mainnet contracts in 14 days, $25K+ in cross-chain volume by Day 90, and the only B2B verdict marketplace contract in the ecosystem."*

Plan backwards from that sentence. Every task in §05 either supports this or doesn't. Cut the ones that don't.

---

## Cross-references

- §00 — TL;DR
- §01 — Somnia state June 2026
- §02 — Kinetic current state
- §03 — Gstack asymmetric bet
- §04 — Upgrade architecture
- §05 — 30/60/90 sprint plan (the deliverables this file monitors)
- Cross-product Gstack playbook: [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
