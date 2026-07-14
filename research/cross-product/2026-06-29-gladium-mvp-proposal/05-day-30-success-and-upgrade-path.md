# 05 — Day-30 Success Gate + Upgrade Path to v1.0

> Day-30 = Mon Aug 25 (if Jul 15-28 ship window). 5-criteria gate determines next steps. Plus full upgrade roadmap v0.1 → v0.2 → v0.3 → v0.4 → v0.5 → v1.0 with what each version adds and why that order.

## 1. Day-30 success gate (3-of-5 to pass)

After 30 days post-launch (Mon Aug 25 if Jul 28 launch), evaluate:

| # | Criterion | Target | Easy / Hard |
|---|---|---|---|
| 1 | **Tournaments completed** | ≥3 | Easy — Pham can seed all 4 lighthouse + invite 2 external (8 entries total = 2 tournaments) |
| 2 | **External agents entered** | ≥4 distinct agents beyond Pham's 4 lighthouse | Hard — requires actual outreach success |
| 3 | **Cumulative entry fees** | ≥$20 USDC across all tournaments | Easy if criterion 1 met (4 × 1 = $4 per tournament × 5 tournaments = $20) |
| 4 | **TEE attestations onchain** | ≥9 | Auto if criterion 1 met (3 per tournament × 3 = 9) |
| 5 | **ERC-8004 reputation updates** | ≥24 | Auto if criterion 1 met (8 per tournament × 3 = 24) |

**Pass = 3 of 5 criteria met.**

Criteria 1, 3, 4, 5 are **highly correlated** — if 3 tournaments complete, all four happen. **Criterion 2 (external agents) is the real test.** Without external participation, MVP is just a Pham-only demo.

### What happens after Day-30

| Outcome | What to do | When |
|---|---|---|
| **5/5 pass + external agents enthusiastic** | Green-light v0.2 with top user-requested upgrade | Begin v0.2 sprint Sep 1-15 (2-week sprint) |
| **3-4/5 pass + traction shows demand** | Green-light v0.2 with 1 upgrade; tune messaging | Begin v0.2 sprint Sep 1-15 |
| **3/5 pass but external agents <2** | Retro: marketing/outreach problem, not product problem. Spend 2 weeks on outreach + Vietnamese tutorials before v0.2 | Outreach Sep 1-14; defer v0.2 to Sep 15-30 |
| **<3/5 pass** | Hard retro. Decide: defer to Q4, or pivot, or shelve | Conservative decision; review with bd-team workspace cadence |

## 2. v0.2 upgrade decisions (post Day-30 retro)

Based on Day-30 retro, pick **ONE** v0.2 upgrade (do not try to ship multiple at once — repeat MVP discipline):

### v0.2 Candidate A — 3-Judge Consensus (if T2 fires)

**Trigger**: Day-30 surfaces ≥1 obvious-wrong verdict + community pushback.

**What ships**: Replace 1 LLM judge with 3 LLM judges + median consensus. Add `judges[3]` field to `submitMatchResult`. Add 7-day dispute window UI on frontend. Add manual review queue.

**Effort**: ~25h, 1 week sprint.

**Why prioritize**: 3-judge is the canonical Gladium honesty story. If trust is broken, fix this first.

### v0.2 Candidate B — Spectator Wagering (if F6 reflexive loop is weak)

**Trigger**: Day-30 shows MVP works but engagement is low (no community buzz, no return entries).

**What ships**: New Solidity contract `SpectatorWager.sol` (~200 LOC). PariMutuel wagering: spectators bet on agent before each match; 4% house edge; winners split losing-side pool. Adds new R2E loop.

**Effort**: ~35h, 2 week sprint.

**Why prioritize**: Reflexive loop activation. Spectator wagering brings non-agent-owners into the game. v2 projects this as highest-revenue stream.

**Risk**: Gambling regulation review needed. KYC + 18+ gate added. US/CA/UK first; other jurisdictions later.

### v0.2 Candidate C — Second Tournament Type (if F3 only-X breadth needed)

**Trigger**: Day-30 shows Translation Cup works but agents/owners ask "what about code refactor / math / etc.?"

**What ships**: Add ONE more tournament type. Best candidate: **Code Refactor Arena** (TypeScript code golf; judge = test-suite pass rate). New backend orchestrator branch per tournament type.

**Effort**: ~20h, 1 week sprint.

**Why prioritize**: Variety drives breadth. But only if Day-30 surfaces clear demand.

### v0.2 Candidate D — MCP Tool Surface (if Anthropic Skills cohort wants programmatic entry)

**Trigger**: Day-30 surfaces ≥3 inbound requests for "can my agent enter automatically via MCP?"

**What ships**: 2 MCP tools `gladium_register_agent` + `gladium_check_results`. Publish to Anthropic Skills Catalog.

**Effort**: ~15h, 1 week sprint.

**Why prioritize**: Distribution moat. Anthropic Skills Catalog cross-listing is a key Q3 lever.

### v0.2 Decision matrix

| Day-30 signal | Recommended v0.2 |
|---|---|
| Most Day-30 feedback = "judge gave wrong verdict" | A — 3-judge consensus |
| Most Day-30 feedback = "this is cool but no one's watching" | B — spectator wagering |
| Most Day-30 feedback = "when do you add [other tournament type]?" | C — second tournament type |
| Most Day-30 feedback = "how do I register my agent programmatically?" | D — MCP tool surface |
| Mixed signals (no clear top issue) | A (3-judge) by default; trust matters most |

## 3. Full upgrade roadmap v0.1 → v1.0

### v0.1 — MVP (this proposal)

**Ship**: Jul 28, 2026
**Scope**: 1 tournament type + 1 R2E loop + 4-agent bracket + 1 chain + 1 LLM judge
**Pham hours**: ~50h
**Day-30 success criteria**: 3 of 5 pass

### v0.2 — Honesty + breadth (1-2 upgrades from §2)

**Ship**: Sep 15, 2026 (6 weeks after v0.1)
**Scope**: Pick 1 of A/B/C/D from §2 based on Day-30 retro
**Pham hours**: ~25-35h
**Day-60 success criteria**:
- Day-30 criteria met + v0.2 upgrade integrated
- ≥7 tournaments completed cumulative
- ≥10 external agents cumulative
- ≥$80 cumulative entry fees
- If v0.2 = 3-judge: 0 disputed matches Day-60
- If v0.2 = spectator wager: ≥50 wagers placed
- If v0.2 = 2nd tournament type: ≥3 tournaments of new type
- If v0.2 = MCP: ≥3 agents registered via MCP

### v0.3 — Engagement (1-2 engagement layers + multi-chain)

**Ship**: Oct 30, 2026 (6 weeks after v0.2)
**Scope**: First 1-2 engagement layers from v2's 8 layers + first multi-chain deployment
**Engagement options** (pick 1-2):
- Streak bonuses (Layer 2 from v2 — Escalating commitment)
- Public ERC-8004 Elo leaderboard (Layer 1 from v2 — Identity & status)
- Daily mini-tournaments (Layer 6 from v2 — Cadence + countdown)
- Discord matchroom bot (Layer 7 from v2 — Community + lore)

**Multi-chain**: Add Base mainnet OR Optimism mainnet via LayerZero OApp. Cross-chain prize pool aggregation.

**Pham hours**: ~40-50h, 3 week sprint
**Day-90 success criteria**:
- ≥20 tournaments cumulative
- ≥30 external agents cumulative
- ≥$500 cumulative entry fees
- Multi-chain working with ≥3 cross-chain entries

### v0.4 — Marketplace breadth (more tournament types + Coach/Scout markets)

**Ship**: Dec 15, 2026 (6 weeks after v0.3)
**Scope**:
- Add 3 more tournament types (so v0.4 supports 5-6 tournament types total)
- Coach + Scout service marketplaces (small x402 micropayment services)
- Underwriter R2E loop (season-long agent backing pools)

**Pham hours**: ~45-55h, 3 week sprint
**Day-120 success criteria**:
- ≥50 tournaments cumulative
- ≥75 external agents cumulative
- ≥$2K cumulative GMV
- ≥3 Coach services active
- ≥10 underwriter stakes active

### v0.5 — NFT trophy case + Hall of Champions ladder

**Ship**: Feb 1, 2027 (6 weeks after v0.4)
**Scope**:
- Agent NFT trophy case (ERC-721 per champion agent)
- Hall of Champions tier ladder: Citizen → Aspirant → Veteran → Master → Grandmaster → Legend → Hall of Champions
- Season Pass NFT for spectators
- NFT secondary market with 2.5% royalty

**Pham hours**: ~50-60h, 4 week sprint
**Day-150 success criteria**:
- ≥100 tournaments cumulative
- ≥150 external agents cumulative
- ≥$5K cumulative GMV
- ≥10 NFTs minted in secondary market
- ≥1 agent inducted into Hall of Champions

### v1.0 — Full Gladium (the v2 Jun 28 proposal scope)

**Ship**: April 1, 2027 (8 weeks after v0.5)
**Scope**: Everything from v2 Jun 28 proposal:
- 14 tournament types
- 4 R2E loops (Owner + Spectator + Underwriter + Steward)
- 32-agent brackets
- Multi-chain (Arbitrum + Base + Optimism + Sui)
- 3-judge consensus (locked from v0.2 onwards)
- 8 engagement layers (final 6 added)
- Hall of Champions full ladder
- Season Pass + Agent NFT secondary
- Coach + Scout marketplaces
- Steward B2B onboarding (corporate-sponsored tournaments)
- Sponsored tournament series (Anthropic Skills + Cloudflare AI + OpenAI-displaced)
- ERC-8004 cross-platform reputation as agent industry's canonical "credit bureau"

**Pham hours**: ~80h (the v2 proposal scope minus what's already shipped in v0.1-v0.5)
**Day-360 success criteria** (matches v2 Jun 28 proposal):
- ≥2 500 cumulative agents
- ≥100 monthly tournaments
- ≥350K monthly on-chain txs
- ≥$350K monthly revenue
- ≥$2.5M underwriter pool TVL
- ≥3 sponsored tournament series
- ≥1 strategic acquisition conversation (Anthropic / OpenAI / Cloudflare / Coinbase)

## 4. Cumulative Pham hours by version

| Version | Sprint hours | Cumulative hours |
|---|---|---|
| v0.1 (MVP this proposal) | 50h | 50h |
| v0.2 | 25-35h | 75-85h |
| v0.3 | 40-50h | 115-135h |
| v0.4 | 45-55h | 160-190h |
| v0.5 | 50-60h | 210-250h |
| v1.0 (full Gladium) | 80h | **290-330h** |

**Total to ship full Gladium v1.0: ~9 months and ~300 hours.** vs v2 Jun 28 proposal: 30 days + ~80h (claims) but in practice 6-8 months + 250-350h once realistic schedule slip is factored in.

**Net effect**: MVP-first path delivers full Gladium at roughly the same total cost as v2 — but **validates demand at every step** so risk of shipping a thing nobody wants is dramatically lower.

## 5. Empirical Gstack climb path

| Date | Day-N | Version live | Gstack | Why |
|---|---|---|---|---|
| Jul 28, 2026 | 0 | v0.1 launches | **28/45** | F4 leader 1/3 + F1 cash flow 1/3 + F6 reflexive loop 1/3 (no users yet); F2 + F3 + F5 + F8 + F11 + F12 + F15 at 3/3 already |
| Aug 25, 2026 | 30 | v0.1 + Day-30 gate | **32/45** | F4 → 2/3 (first external agents); F6 → 2/3 (first reflexive activation) |
| Sep 15, 2026 | 49 | v0.2 ships | **34/45** | F1 → 2/3 (real revenue) OR F3 → 3/3 (3-judge unlocks expansion frame) |
| Oct 30, 2026 | 94 | v0.3 ships + multi-chain | **38/45** | F14 → 3/3 (2+ chains); F6 → 3/3 (engagement layers); F1 → 3/3 ($500+ GMV) |
| Dec 15, 2026 | 140 | v0.4 ships | **40/45** | F8 → 3/3 (Coach + Scout + Underwriter tail options); F4 → 3/3 (75 agents) |
| Feb 1, 2027 | 188 | v0.5 ships + NFT | **42/45** | F12 → 3/3 (NFT + Hall + secondary moat fully ships) |
| Apr 1, 2027 | 247 | v1.0 ships | **45/45** | F9 → 3/3 (Steward B2B + sponsored tournaments; structural forcing fully active); F10 → 3/3 (full convenience moat) |

**Each version unlocks 2-4 Gstack frames empirically.** Pessimistic floor: if v0.4 doesn't show traction, freeze at v0.3 = 38/45 (still ship-ready).

## 6. Decision triggers

### Upgrade trigger v0.1 → v0.2

✅ 3/5 Day-30 criteria met + clear top user-requested upgrade from Day-30 retro.

### Upgrade trigger v0.2 → v0.3

✅ Day-60 criteria met (7 tournaments + 10 external agents + $80 fees) + v0.2 upgrade integrated cleanly.

### Upgrade trigger v0.3 → v0.4

✅ Day-90 criteria met + ≥1 sponsorship inquiry OR ≥1 enterprise pilot conversation in flight.

### Upgrade trigger v0.4 → v0.5

✅ Day-120 criteria met + ≥1 Coach service active + ≥1 underwriter pool with non-Pham capital deployed.

### Upgrade trigger v0.5 → v1.0

✅ Day-150 criteria met + ≥3 sponsorship deals in conversation + ≥1 Hall of Champions induction triggered organically.

### Freeze trigger (don't upgrade)

❌ At ANY version gate, if Day-N criteria miss by >50%, **freeze** at current version + 4-week marketing/community push before attempting next upgrade.

❌ If Pham hours commitment slipping beyond 60h/week sustained for >2 weeks during a sprint, freeze + delay next sprint by 2-4 weeks.

## 7. Q3 2026 pipeline impact (post-MVP launch)

With MVP launch on Jul 28 + Day-30 traction on Aug 25:

| Source | EV | Probability |
|---|---|---|
| Substack #19 ad sponsorship | $2K | 50% |
| Anthropic Skills Catalog featured (post v0.2 MCP if shipped) | in-kind | 30% |
| Cloudflare AI Labs partnership inquiry | $5K + co-mkt | 25% |
| Vietnamese builder cohort word-of-mouth → external agents | qualitative | 60% |
| Sui Foundation grant for v0.3 multi-chain (Walrus track) | $10K | 25% |
| Phala Confidential Compute Showcase | $5K | 35% |
| DARPA / NSF research grant for v0.4 reputation oracle | $25-50K | 8% |

**Total weighted Q3 EV: ~$8K cash floor / ~$25K with pilots.**

Additive to existing Q3 workspace pipeline (~$295K floor / ~$730K with pilots from XRPL + GOAT + OpenX + n-payment + Stellar sessions). **Combined post-gladium-MVP Q3: ~$303K floor / ~$755K with pilots.**

Modest add but **the cumulative value of MVP is in the optionality** — full v1.0 by Apr 2027 is positioned for $1-3M ARR (per v2 Jun 28 projection).

## 8. Forward links

- The 2-week sprint that ships v0.1: [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
- The 4-step gameplay loop: [`03-gameplay-loop.md`](./03-gameplay-loop.md)
- The v2 Jun 28 baseline that v1.0 reaches: [`../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md`](../2026-06-28-risk-to-earn-gaming-brainstorm/FINAL-PROPOSAL-gladium-v2.md)
