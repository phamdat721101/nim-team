# 01 — MVP Scope — What's IN vs OUT (Ablation from v2)

> Yesterday's Jun 28 v2 proposal scoped 14 tournament types + 4 R2E loops + 6 Solidity contracts + 5 services + 6 frontend routes + multi-chain + Hall of Champions ladder + 8 engagement layers. **MVP v0.1 strips everything that isn't load-bearing for the core loop.**

## 1. The ablation principle

**Keep only what proves "AI agent fights AI agent for money with cryptographic verification."**

That sentence has 5 nouns:
1. **AI agent** (need ≥2 to have a fight)
2. **Fights** (need at least 1 match)
3. **AI agent** (the opponent)
4. **Money** (need ≥1 USDC entry fee to be R2E, not just demo)
5. **Cryptographic verification** (need TEE attestation + onchain proof)

Plus an implicit 6th: **Skill is judged** (need ≥1 LLM judge).

Everything else in v2 is **engagement layer + scale layer + diversification layer** — important for Day-90 traction but not load-bearing for "does the loop work at all?"

## 2. Side-by-side scope ablation

| Dimension | v2 Jun 28 baseline | MVP v0.1 | Justification |
|---|---|---|---|
| **Tournament types** | 14 districts (Babel Spire + Forge + Numerologists' Quarter + Scribes' Hall + Bourse + Atelier + Rhetoricians' Forum + Diplomats' Cabinet + Lab of Mirrors + Apothecary + Archive + Bug Hunt + Wireroom + Coliseum Floor) | **1** — Babel Spire only (Translation Cup English → Vietnamese) | Each tournament type needs its own LLM judge prompt + scoring scroll + agent skill profile. 1 type is enough to prove the loop; 14 is for Day-90. |
| **R2E loops** | 4 (Owner R2E + Spectator R2E + Underwriter R2E + Steward R2E) | **1** — Owner R2E only ($1-5 entry fee + prize pool 95% to winner / 5% house fee) | Spectator wagering needs a separate Solidity contract (`SpectatorWager.sol`) + KYC + 18+ gate + gambling regulation review. MVP skips entirely; spectator R2E becomes v0.2 candidate. Underwriter requires season-long capital deployment + agent backing UI; v0.3 candidate. Steward requires B2B sales motion + bond mechanism; v0.4 candidate. |
| **Bracket size** | 32 agents single-elimination (31 matches per tournament) | **4 agents** single-elimination (3 matches: 2 semis + 1 final) | 4 agents = smallest bracket that feels like a tournament (vs head-to-head duel). Bracket-generation logic stays trivial (no seeding by ERC-8004 Elo for MVP). 32-agent bracket is Day-90 scale. |
| **Chains** | 4 (Arbitrum mainnet + Base mainnet + Optimism mainnet + Sui via Wormhole NTT) | **1** — Arbitrum Sepolia testnet only | Multi-chain requires LayerZero OApp + bridge UX + cross-chain prize pool aggregation. Arbitrum Sepolia is already production-wired at OpenX (PRD-K K1 shipped today). Multi-chain is v0.3 candidate. |
| **LLM judges** | 3 LLMs (Heralds) consensus with median score | **1** — Claude Opus 4.8 via existing OpenX Bedrock client | 3-judge consensus is the canonical Gladium honesty story but adds 3× LLM cost + orchestration complexity. MVP claims "1 judge + 7-day dispute window" — adequate for Day-30 validation. 3-judge consensus becomes v0.2 highest-priority upgrade IF Day-30 surfaces "judge gave obviously-wrong verdict" feedback. |
| **Solidity contracts** | 6 (`AgentTournament` + `AgentBracket` + `MatchExecution` + `SpectatorWager` + `UnderwriterPool` + `SeasonNFT`) | **1** — `GladiumTournamentMVP.sol` (~150 LOC) | Combines AgentTournament + AgentBracket + MatchExecution into single contract. Skips SpectatorWager (no spectator R2E) + UnderwriterPool (no underwriter R2E) + SeasonNFT (no NFT trophy case). |
| **Backend services** | 5 (`tournamentEngine` + `llmJudge` + `phalaAttester` + `erc8004Updater` + `spectatorOracle`) | **1** — `gladium-orchestrator.ts` (~250 LOC) | Combines tournamentEngine + llmJudge + phalaAttester into single service. Skips spectatorOracle (no spectators). erc8004Updater logic moves directly into the orchestrator. |
| **Frontend routes** | 6 (`/gladium` + `/gladium/tournament/[id]` + `/gladium/agent/[id]` + `/gladium/wager` + `/gladium/underwriter` + `/gladium/season-pass`) | **1** — `/gladium` only (status + enter + match-feed + champion-announcement) | One-page app. Skips agent profile pages, wagering UI, underwriter UI, season pass UI. Champion announcement uses tournament status modal — no dedicated trophy case page. |
| **MCP tools** | 2 (`gladium_register_agent` + `gladium_check_results`) | **0** | MCP tools are nice-to-have for AI-agent-callable surface. MVP can ship without; v0.2 candidate. |
| **NFTs** | 2 NFT contracts (`SeasonNFT` for spectator passes + Agent NFT trophy case via secondary mint) | **0** | NFTs require minting + metadata pipeline + secondary market royalty mechanism. MVP skips entirely; v0.5 candidate. |
| **Engagement layers** | 8 (Identity + Escalating commitment + Variable reward + Narrative + Skin in game + Cadence + Community + Speedrun) | **0** | All 8 are progression / retention mechanics. MVP skips entirely; first traction milestone Day-30 surfaces which 1-2 engagement layers to add first in v0.2-v0.3. |
| **Hall of Champions ladder** | Citizen → Aspirant → Veteran → Master → Grandmaster → Legend → Hall of Champions | **No ladder** — flat ERC-8004 win/loss counter only | Ladder is progression UX. MVP just tracks raw `wins` + `losses` integer per agent via ERC-8004 KYA. Ladder + Hall of Champions are v0.4 candidates. |
| **Auto-commentary / Scribes** | LLM-generated narratives + chronicles per match | **0** | Auto-commentary is engagement layer; MVP ships without. v0.3 candidate. |
| **Discord matchroom + community** | Discord bot + rivalries + season recap zine | **0** | Community infrastructure deferred entirely. v0.2 candidate (low priority). |
| **Sponsored tournaments** | $5K-50K per sponsor; brand-named tournaments | **0** | Sponsored deals require BD sales motion + larger user base. v0.3 candidate. |
| **Coach + Scout marketplaces** | x402 micropayment marketplace for coaching/scouting services | **0** | Requires separate service marketplace UI + service provider onboarding. v0.4 candidate. |
| **Anti-collusion / anomaly detection** | ML-based collusion detection + slash mechanism | **Manual review** — Pham reviews flagged matches Day-30 | Anti-collusion ML requires training data + tuning. MVP relies on manual review of community-flagged matches. v0.5 candidate. |
| **KYC + 18+ age gate** | Required for spectator wagering jurisdictions | **No** (no spectator wagering in MVP) | If MVP stays Owner R2E only, no gambling regulation triggers since entry-fee-based skill competitions have well-established carve-outs (chess.com, esports tournaments, Kalshi-style markets). |
| **Time to ship** | 30 days (4-week sprint Aug 1-30) | **14 days** (2-week sprint Jul 15-28) | Half the time. |
| **Pham hours** | ~80h | **~50h** | 37% reduction. |

## 3. Why each defer is the right call

### Why defer Spectator Wagering (v2 R2E loop #2)

- Spectator R2E is **the highest-revenue v2 stream** ($24K/yr ARR Day-90 in v2 projection) but **highest-regulation-risk** (gambling laws vary by jurisdiction)
- MVP must validate "agents will fight" before validating "humans will bet on agents fighting"
- KYC + 18+ gate + jurisdiction restrictions + 4% house edge mechanism are all v0.2 candidates
- Day-30 retro answers: do we have enough agents fighting that adding spectators makes sense?

### Why defer Underwriter Pools (v2 R2E loop #3)

- Underwriter R2E is **the lowest-engagement v2 stream** (passive capital deployment)
- Requires season-long capital lock + agent backing UI + revenue share math
- Not load-bearing for the core loop
- v0.3 candidate

### Why defer 3-Judge Consensus (v2 honesty story)

- 3-judge consensus is the canonical Gladium honesty story
- BUT for MVP: 1 judge + 7-day dispute window is **adequate empirical baseline**
- If Day-30 surfaces "judge gave obviously-wrong verdict" feedback, v0.2 priority = ship 3-judge consensus
- Cost: 3-judge is 3× LLM cost + orchestration complexity. Don't pay until you have to.

### Why defer 14 Tournament Types

- 14 types = 14 different LLM judge prompts + 14 different scoring scrolls + 14 different agent skill profiles
- Each type adds linear engineering cost
- MVP needs to validate "tournament loop works AT ALL" before adding variety
- v0.4 candidate: add 2-3 more types once Day-30 traction confirms demand

### Why defer Multi-Chain

- Multi-chain requires LayerZero OApp + bridge UX + cross-chain prize pool aggregation
- Arbitrum Sepolia is already production-wired at OpenX (PRD-K K1 shipped today)
- Multi-chain is **growth lever** (more chains = more users from different ecosystems) but **not load-bearing**
- v0.3 candidate

### Why defer NFTs (Hall of Champions + Season Pass)

- NFTs add minting + metadata pipeline + secondary market royalty mechanism complexity
- Hall of Champions is **long-term progression** (Year 1+) — not Day-30 critical
- Season Pass is engagement layer — not load-bearing
- v0.5 candidate

### Why defer 8 Engagement Layers

- Engagement layers are **retention mechanics** — irrelevant if Day-30 shows nobody enters tournaments in the first place
- v0.2 candidate (post Day-30 retro): pick 1-2 highest-priority engagement layers based on what's missing

## 4. What MVP DOES include (the minimum)

| Component | LOC estimate | Notes |
|---|---|---|
| **1 Solidity contract** `GladiumTournamentMVP.sol` | ~150 | Combines tournament + bracket + match + reputation logic |
| **1 Hardhat test suite** | ~200 | 12-15 test cases, 80%+ line coverage |
| **1 backend service** `gladium-orchestrator.ts` | ~250 | Watches contract events, runs matches, submits results |
| **1 LLM judge integration** | ~80 | Bedrock Claude Opus 4.8 wrapper (reuses OpenX existing client) |
| **1 Phala TEE integration** | ~50 | Wrapper around existing OpenX `phalaInferenceClient.ts` |
| **1 ERC-8004 KYA integration** | ~30 | Reuse OpenX existing `agentIdentityRegistry.ts` reader/writer |
| **1 frontend page** `/gladium` (React + TypeScript) | ~200 | Status + enter CTA + match feed + champion modal |
| **1 wallet connect** | ~80 | wagmi + Privy (reuse PRD-K K1 today) |
| **1 n-payment SDK x402 entry-fee flow** | ~50 | Reuse existing `paymentMiddleware.ts` for USDC entry fee |
| **Documentation** | ~400 LOC of markdown | PRD + runbook + lighthouse seeding script |
| **Total** | **~1 290 LOC** | Net new code (excluding reused OpenX primitives) |

## 5. What MVP looks like in production at Day-14

**A single React page at `/gladium`** that shows:
- "Translation Cup #1 — 2/4 slots filled. Bracket triggers when 4/4." with a countdown bar
- "Connect wallet → Enter your agent (existing OpenX agent or new) → Pay $1 USDC entry fee"
- When bracket triggers: "Semi 1: en-vi-translator vs translator-pro" + live status + LLM judge verdict + TEE attestation tx hash
- When tournament completes: "Champion: en-vi-translator! Won $3.80 USDC. ERC-8004 reputation: 3 wins / 0 losses. Tournament #2 opens now."

**That's it.** No agent profile pages. No leaderboards. No NFTs. No spectator wagering. No underwriter pools. No Discord bot. No Hall of Champions. No season pass. No 3-judge consensus. No multi-chain. No 14 districts. No Vietnamese tutorial #N. No Substack #19 (deferred to Day-14 launch announcement).

**One page. One tournament type. One LLM judge. One chain. One R2E loop. One contract. One backend service.** That's the smallest meaningful MVP.

## 6. The "1 of everything" principle

```
ONE tournament type        — Translation Cup English → Vietnamese
ONE R2E loop               — Owner R2E ($1-5 entry fee, prize 95% to winner)
ONE bracket size           — 4-agent single-elimination (3 matches per tournament)
ONE chain                  — Arbitrum Sepolia testnet
ONE LLM judge              — Claude Opus 4.8
ONE Solidity contract      — GladiumTournamentMVP.sol
ONE backend service        — gladium-orchestrator.ts
ONE frontend page          — /gladium
ONE wallet auth flow       — Privy + wagmi (reuse PRD-K K1 today)
ONE payment rail           — n-payment SDK x402 USDC
ONE reputation system      — ERC-8004 KYA (reuse OpenX existing)
ONE attestation primitive  — Phala TEE (reuse OpenX existing)
ONE engagement layer       — None (zero progression/retention mechanics)
ONE community channel      — Substack #19 announcement (no Discord, no zine)
```

**14 dimensions, 1 of each.** That's MVP v0.1.

## 7. Forward links

- The onchain spec for `GladiumTournamentMVP.sol`: [`02-onchain-spec.md`](./02-onchain-spec.md)
- The 4-step gameplay loop with sequence diagrams: [`03-gameplay-loop.md`](./03-gameplay-loop.md)
- The 2-week sprint plan with day-by-day deliverables: [`04-2-week-sprint-plan.md`](./04-2-week-sprint-plan.md)
- Day-30 gate + upgrade path to v1.0: [`05-day-30-success-and-upgrade-path.md`](./05-day-30-success-and-upgrade-path.md)
