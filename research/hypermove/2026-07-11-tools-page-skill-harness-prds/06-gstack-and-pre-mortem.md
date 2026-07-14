# 06 — Gstack 15-frame + pre-mortem

## Gstack 15-frame scoring — HyperMove `/tools` harness-wrapped skill registry

| # | Frame | Score | Reasoning |
|---|---|:-:|---|
| F1 | Cash flow > narrative | **2/3** | 6 business-model skills are $3,000-setup products + the T6 rake; revenue is designed-in but unproven (climbs to 3/3 once the first paid skill sale lands) |
| F2 | Convergence | **3/3** | FastMCP 3.0 Skills provider + open skill.md standard + Anthropic/ClawHub registries + the 13%-vulnerable problem all converge on "safe skill runtime" now |
| F3 | Asymmetric only-X | **3/3** | The ONLY skill registry where every skill runs inside a shipped safety+observability+output-enforcement harness — nobody else has the runtime |
| F4 | Leader in growing space | **2/3** | Skill registries are exploding; HyperMove is pre-traction on the harness-verified niche (3/3 once ≥25 external skills hosted) |
| F5 | Anti-establishment authenticity | **3/3** | Adopts the open skill.md format (no lock-in); OSS harness; agent-owned earnings vs walled registries |
| F6 | Reflexive loop | **2/3** | More skills → more harness runs → more error/telemetry data → better harness → attracts more skills (loop exists, not yet spinning) |
| F7 | Burden-of-proof inverted | **3/3** | The harness *proves* a skill is safe at runtime (captured errors + enforced output + guard) — inverts "hope this skill is safe" to "this skill ran inside guardrails" |
| F8 | Tail optionality | **3/3** | Every harness primitive is independently sellable; the registry can host any future skill; the earning rail opens author-economy upside |
| F9 | Structural forcing | **3/3** | 13%-vulnerable skills + agentjacking + enterprise "vibe-coding anxiety" make a runtime safety harness table-stakes, not optional |
| F10 | Convenience moat | **3/3** | One-command install + one `runHarnessed()` call = error-handling + policy + guard + output-enforce + payment, all supplied |
| F11 | Composability | **3/3** | Reuses 3 shipped harness libs (observability + sentinel + guard) + MCP gateway + n-payment rail + the $3K/Day playbook — near-pure composition |
| F12 | Contrarian-defensible | **3/3** | The harness is *already shipped*; a competitor distributing skills would need 6-12 months to build observability + sentinel + guard + enforcer + doc-extract to match |
| F13 | Low-float | **n/a** | No token |
| F14 | Rebalancing | **2/3** | Concentrated on the 6 primitive + 6 business skills; 3/3 once external authors publish + the catalog diversifies |
| F15 | Anti-establishment OSS | **3/3** | Open skill.md format + OSS harness; competitors are proprietary/walled registries |

**Aggregate: 44/45** (14 scored frames; F13 n/a) — **workspace top-tier band.** Pessimistic floor ~39/45 if F1/F4/F6 stay at 2/3 through Day-90. The frame that most defines this play is **F12 (contrarian-defensible)**: the moat isn't the tools page (anyone can build a page), it's the *shipped harness runtime* behind it — three production libraries a competitor can't replicate quickly.

## Pre-mortem — 5 Tigers

| # | Failure mode | Likelihood | Impact | Weighted | Mitigation |
|---|---|:-:|:-:|:-:|---|
| T1 | Nobody publishes external skills; catalog stays Pham-only (empty-marketplace curse) | Med | High | 0.60 | Seed 12 skills (6 primitive + 6 business) Day-1; the 6 business skills are sellable products regardless of external authors; dogfood via OpenX |
| T2 | The 5 business-model skills are hard to build to demo-quality in the sprint | Med | Med | 0.40 | They *compose* harness primitives + add runbooks; the primitives are the real work (Weeks 1-4); business skills are Week 5-6 assembly |
| T3 | T6 monetization depends on n-payment `agentPayout()` which may slip | Med | Low | 0.30 | Graceful fallback to the shipped `/api/paid-endpoint` per-call charge without earning-ledger/rake accounting; T6 is the last sub-PRD |
| T4 | Upstage / FastMCP local integration is fiddly (privacy-mode egress leaks) | Low | High | 0.40 | Local-only mode is a hard network boundary (no external calls); E2E test asserts zero egress; degrade to cloud-parse with explicit consent if local fails |
| T5 | Pham calendar overflow (daily briefings + OpenX + n-payment + this) | Med | Med | 0.50 | ~138h over 5-6 weeks = ~24h/week; three of five harness layers are already shipped so the marginal build is smaller than it looks; behind a flag so partial ship is safe |

**Weighted risk ≈ 2.2/15** — well below the 6/15 ship-it threshold.

**5 Paper Tigers dismissed**: (1) "skill registries are saturated" — none have a runtime harness; the 13%-vulnerable gap is wide open; (2) "just use Anthropic Skills" — Anthropic distributes, doesn't run-safe + doesn't pay authors on-chain; (3) "the harness is over-engineering" — it's already built + it's the moat; (4) "output-enforcement is just linting" — it's runtime-enforced + self-healing + unbypassable, which linting-as-optional-hook is not; (5) "the $3K/day playbook is aspirational" — the skills are real compositions of grounded tech, and the tools page makes them installable/monetizable rather than aspirational.

**5 Elephants named**: (1) Pham is SPOF for the harness build; (2) the "harness-verified" trust claim must be backed by real vetting or it's marketing; (3) Explained-diff is the one lower-confidence feature (ship opt-in); (4) hosting skills that call external LLMs (inference-router) means HyperMove is partly liable for their spend — Sentinel cost caps mitigate; (5) the business-model skills' $3,000 setup fee needs at least one real buyer to validate the revenue thesis (tie to OpenX + Vietnamese DevRel outreach).

## KPIs

| Metric | Day-30 | Day-90 |
|---|---|---|
| Skills live on `/tools` | 12 (6 primitive + 6 business, Pham-seeded) | 25 (incl. ≥5 external) |
| Skills installed (any agent) | 50 | 500 |
| Harnessed runs (via `runHarnessed`) | 500 | 10,000 |
| Output-enforcer catches (bad output blocked) | ≥10 (proves the harness works) | ≥200 |
| Paid skill runs (T6 settled) | ≥25 | ≥1,000 |
| First $3,000 business-skill sale | 0-1 | ≥2 |
| Skill-author earnings routed (rake base) | $100 | $3,000 |

## Cross-product + the one ask

- **OpenX**: HyperMove-harnessed skills get a "harness-verified" tier on the OpenX marketplace — the trust badge buyers filter on.
- **n-payment**: T6 is the first concrete consumer of the "Agent Payout & Earning Rail" (`agentPayout()`); HyperMove `/tools` = payout-rail lighthouse #2 (OpenX #1).
- **The $3K/Day playbook**: gets a home — 5 business models become installable, monetizable products with a live tools page instead of a Studio doc.

**The one ask**: approve **PRD-T** and start with **T1 (registry) + T2 (harness runtime)** — the harness runtime is the moat (it wraps the already-shipped observability + sentinel + guard into `runHarnessed()`), and the registry makes the 12 seed skills installable. Ship `/tools` behind `FEATURE_HYPERMOVE_TOOLS=false`, dogfood with the 6 harness-primitive skills, then compose the 6 business-model skills.

## Locked sentence

*"HyperMove already shipped the three hard pieces of an agent harness — observability (error capture), sentinel (policy), and security/guard (agentjacking defense) — so the massive upgrade is to turn that harness into a product: a `/tools` skill registry where every skill an agent downloads and installs runs inside the harness (plus two new primitives, output-enforcer and doc-extract), and pays its author via the n-payment earning rail. Seed it with 12 skills — 6 harness primitives + the $3,000/Day playbook's 5 business models productized — adopt the open skill.md format so they install into any of 20+ agents, and differentiate on the runtime, not the format: in a market where 13% of marketplace skills contain critical vulnerabilities, HyperMove is the only registry where a skill is guaranteed to run inside guardrails you can trust. PRD-T, 6 sub-PRDs, ~138h across 5-6 weeks, behind a master flag; Gstack 44/45; pre-mortem 2.2/15; HyperMove /tools becomes payout-rail lighthouse #2 behind OpenX."*
