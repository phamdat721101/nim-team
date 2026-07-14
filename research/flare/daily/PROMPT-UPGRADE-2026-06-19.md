# Daily Flare Research Prompt v2 — Upgrade Proposal (2026-06-19)

> **What changed:** today's run discovered `flare-foundation/flare-ai-kit` GitHub repo via the AutoResearch sweep — a critical signal the prompt v1 missed because it didn't search on the "agentic AI" angle. This v2 adds 7 new surfaces, removes 4 dormant ones, and adds 3 mandatory AutoResearch queries.
>
> **Verification:** 4 prior daily briefings (Jun 15 anchor + Jun 17 + Jun 18 + Jun 19) provide the calibration evidence for what works and what doesn't.

## Summary of changes vs prompt v1

| Action | Surface | Rationale |
|---|---|---|
| **ADD** | `github.com/flare-foundation/flare-ai-kit` | Discovered Jun 19 — Flare AI Kit SDK; missed by v1 because no GitHub-AI-search |
| **ADD** | `dune.com/flare/flare-network-overview` | Canonical metrics (Jun 19 confirmed) |
| **ADD** | `dune.com/flare/tokenomics` | FLR supply tracking |
| **ADD** | `dune.com/flare/fxrp-defi` | FXRP DeFi-specific metrics |
| **ADD** | `x.com/Firelightfi` | Phase 2 ship-day source |
| **ADD** | `x.com/ConnorSullie` | Firelight CSO; Phase 2 timeline (Jun 19) |
| **ADD** | `x.com/Burstnodes` | Community node operator with strategic commentary |
| **REMOVE** | `x.com/maxluck95` | Dormant (verified Jun 18); route via LinkedIn instead |
| **REMOVE** | `x.com/fassko` | Dormant (verified Jun 18); route via GitHub instead |
| **DOWN-PRIORITIZE** | `x.com/0xQuantic` | Low signal in 4 briefings |
| **DOWN-PRIORITIZE** | `x.com/j00sko` | Low signal in 4 briefings |
| **ADD** | Mandatory AutoResearch query: "Flare ecosystem agentic AI dApps" | Discovers AI-side signals like flare-ai-kit |
| **ADD** | Mandatory AutoResearch query: "Hugo Philion press cycle" | Tracks Ripple-aligned news cascade |
| **ADD** | Mandatory AutoResearch query: "Flare grant award announcement" | Detects FAssets Incentive Program disbursements |

## v2 prompt (full text — copy/paste)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

## Context (what we are)
We build 6 products that intersect Flare:
1. n-payment SDK — only third-party agentic-payment SDK with prod Flare integration. 
   8 files ~84K LOC at src/flare/.
2. xrpl-builder MCP — exposes Flare Smart Accounts ops as paid MCP tools.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; ready to compose 
   with Flare Confidential Compute Q3 2026.
4. OpenX — agent marketplace; FTSO can serve as price oracle.
5. Kinetic — prediction-card agentic-DeFi product.
6. bd-team — Vietnamese-language DevRel + daily prompts.

NEW v2 awareness: flare-foundation/flare-ai-kit GitHub repo (Flare AI Kit SDK using 
Confidential Space) discovered Jun 19 — track its v1.0 timeline.

## Your task

1. Web search these 14 surfaces (UPDATED v2):
   
   [Official Flare]
   - https://flare.network/
   - https://dev.flare.network/
   - https://flare-systems-explorer.flare.network/smart-accounts
   
   [GitHub — NEW v2]
   - https://github.com/flare-foundation
   - https://github.com/flare-foundation/flare-ai-kit  ← NEW v2 critical
   - https://github.com/flare-foundation/developer-hub
   
   [Metrics — NEW v2 canonical]
   - https://dune.com/flare/flare-network-overview  ← NEW v2
   - https://dune.com/flare/tokenomics  ← NEW v2
   - https://dune.com/flare/fxrp-defi  ← NEW v2
   
   [X / official]
   - https://x.com/Flarenetworks
   - https://x.com/FlareDevHub
   - https://x.com/HugoPhilion
   
   [X / ecosystem partners — NEW v2]
   - https://x.com/Firelightfi  ← NEW v2 (Phase 2 watcher)
   - https://x.com/ConnorSullie  ← NEW v2 (Firelight CSO)
   - https://x.com/Burstnodes  ← NEW v2 (community node operator)
   
   [REMOVED v2: maxluck95, fassko, 0xQuantic, j00sko — dormant or low-signal]

2. AutoResearch (3 mandatory queries — UPDATED v2):
   - "Flare Network news [today's date]"
   - "Flare ecosystem agentic AI dApps"  ← NEW v2 (catches flare-ai-kit-class signals)
   - "Hugo Philion Flare press cycle [last 7 days]"  ← NEW v2 (catches news cascades)
   
3. AutoResearch (sub-prompts when applicable):
   - If T-30 days or less to FAssets Incentive Program deadline: 
     "FAssets Incentive grant award announcement"
   - If approaching Q3 2026: 
     "FCC mainnet announcement timeline"
   - Weekly Sunday: 
     "Flare ecosystem dApp TVL ranking [date]"

4. Report findings in this exact format:

### 🔴 Critical (action within 24h)
[Critical signals, especially: AI Kit releases, FCC mainnet announcements, 
FAssets disbursements, partnership opportunities]

### 🟡 Important (action within 7 days)  
[New ecosystem developments, dApp launches, FAssets v1.4+, 
LayerZero DVN updates, press cycles]

### 🟢 Awareness (no action needed)
[Price movements, sentiment, tangential news, dormant accounts confirmed silent]

### 📊 Metrics update (UPDATED v2 — pull from Dune dashboards)
| Metric | Yesterday | Today | Δ | Source |
|---|---|---|---|---|
| FLR price | | | | dune flare-network-overview |
| FXRP minted (total) | | | | dune fxrp-defi |
| FXRP in DeFi | | | | dune fxrp-defi |
| Firelight TVL | | | | x.com/Firelightfi |
| Smart Accounts created | | | | flare-systems-explorer |
| Total Flare TVL | | | | dune flare-network-overview |
| FCC mainnet status | | | | flare-foundation/flare-ai-kit |
| FAssets Incentive Program | T-N days | | | flare.network/news |
| n-payment Flare adapter | | | | github.com/phamdat721701/n-payment |

### 🎯 Match-points to our 6 products
[For each finding, map to which products + action]

### 📝 Suggested DMs / outreach (UPDATED v2 — route correctly)
[Top 3 DM targets — include channel:
  - GitHub Issue (preferred for Flare Foundation team — X is dormant)
  - LinkedIn (for individual team members)
  - X DM (only for actively-posting handles)]

5. Score the day using Gstack F2 (convergence): 1-5 scale.

6. One-line summary for workspace README update.

## Key calibration rules (NEW v2)

- DO NOT recommend X DMs to confirmed-dormant handles (maxluck95, fassko, 
  HugoPhilion, ConnorSullie pre-Phase-2). Route via GitHub or LinkedIn instead.
- DO use Dune dashboards as canonical metrics source (replaces ad-hoc 
  CoinGecko / CoinMarketCap pulls)
- DO disambiguate "FLARE" naming collisions (NVIDIA Auto-FL is federated 
  learning; Flare Network is Layer 1 — different)
- DO check the flare-ai-kit repo weekly for v1.0 release indicators 
  (CHANGELOG.md, releases tab, README "no longer 🚧" markers)
```

## Why this v2 is calibrated to actual signal

### Lesson 1 — AutoResearch on agentic-AI angle is mandatory

Prompt v1 didn't include this query. Today's run found `flare-foundation/flare-ai-kit` only via the AutoResearch sweep on `Flare ecosystem agentic AI dApps`. Without this query, the repo would have stayed undiscovered. **v2 makes this query mandatory.**

### Lesson 2 — Dormant X handles waste budget

Prompt v1 listed 8 X handles. Jun 18 briefing confirmed 4 are dormant (maxluck95, fassko, HugoPhilion, ConnorSullie pre-Phase-2). Visiting them adds cost without signal. **v2 removes dormant; replaces with active community handles (Burstnodes, Firelightfi).**

### Lesson 3 — Dune dashboards beat ad-hoc metric pulls

Prompt v1 had buyer pull metrics from CoinGecko/CoinMarketCap. Today @FlareDevHub explicitly pointed to Dune as canonical. **v2 makes Dune the authoritative source.**

### Lesson 4 — GitHub is a first-class surface

Prompt v1 mentioned `github.com/flare-foundation` once. Today's run revealed `flare-foundation/flare-ai-kit` as the highest-signal artifact. **v2 elevates GitHub to a 3-repo first-class surface.**

### Lesson 5 — Press cascades require dedicated query

Hugo's RippleX interview (Jun 16) cascaded across Blockonomi + KuCoin + AInvest by Jun 19. Prompt v1 caught the original event but not the cascade. **v2 adds a "press cycle" query to track downstream pickups.**

## Adoption plan

1. **Today (Jun 19, today)**: write this v2 prompt — DONE in this file
2. **Mon Jun 22 next briefing**: switch to v2 prompt; record Δ in coverage vs v1
3. **Day-7 (Jun 26)**: review whether v2 caught more critical signals than v1; if yes, lock; if marginal, refine
4. **Day-30 (Jul 19)**: evaluate v2 effectiveness; v3 if warranted

## What stays unchanged

- Output format (🔴/🟡/🟢 + metrics + match-points + DMs + Gstack score + summary)
- 30-min wall-clock target
- Cadence (Mon-Wed-Fri primary; ad-hoc on 🔴 Critical)
- Single-page deliverable per day
- Pessimistic-floor scoring discipline
- No speculation beyond cited sources

## Backward compatibility

Old briefings (Jun 15-18 + today's Jun 19) stay in `daily/` directory unchanged. v2 prompt only affects future runs Mon Jun 22 onward.

End of prompt upgrade.
