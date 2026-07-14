# 08 · Gstack 15-Frame Aggregate Scoring

> Per-anchor scoring (PRD-A1 / A2 / A3) + aggregate path 38/45 today (v0.2) → 42/45 honest at v0.3 ship → 44/45 by Day-30.

## 8.1 Aggregate score path

| Lens | Frames at 3/3 today (v0.2) | Frames at 3/3 after v0.3 ship | Pessimistic floor |
|---|---|---|---|
| web-mcp v0.2 honest | 11 of 14 | – | – |
| web-mcp v0.3 honest at ship | – | **13 of 14** = **42/45** | 38/45 (if A2 LLM cost overruns OR competitor ships agent-briefing first) |
| web-mcp v0.3 by Day-30 (post first paying customer + first $1+ paid call + 1 external reference) | – | **13 of 14 + 1 = 44/45** | 40/45 |

## 8.2 Per-frame trajectory

### F1 · Cash flow

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | Per-tool USDC wired but $0 traffic (pre-customer); 1-line script tag is structural advantage |
| v0.3 at ship | 3/3 | Crawl path makes WebMCPs 10× faster to deploy across N pages; revenue surface scales |
| v0.3 Day-30 | 3/3 (verified by ≥1 paying customer + 1+ USDC paid call) | observable on-chain |

**F1 lift driver**: PRD-A1 + A2 + A3 together turn 1-page → multi-page emit. Each WebMCP exposes 8-12× more tools per crawl. Per-tool monetization unchanged; aggregate revenue surface scales.

### F2 · Convergence

3/3 today and stays 3/3. The market converged on "scan→crawl→translate" between Mar 10 and Jun 11 2026 (Cloudflare /crawl + Crawlbase Web MCP + Chrome 149-156 origin trial + Joinmassive MCP Fetch + freecodecamp guide + W3C CG). v0.3 ships into this convergence; no slip risk.

### F3 · Asymmetric "only X"

| State | Score | Why |
|---|---|---|
| v0.2 today | 3/3 | Only generator emitting paid-tool-ready 4-file bundles by default |
| v0.3 at ship | 3/3 (REINFORCED) | Only repo where scan→crawl→translate composes with Mode A + B + signing + paid tools + n-payment + honesty + 4 NEW agent-guidance artifacts |
| v0.3 Day-30 | 3/3 | unchanged |

**F3 reinforcement**: 5 of v0.2's 9 differentiators were already unique. v0.3 adds 3 more (workflows.json + decision-tree.md + agent-briefing.md). Cloudflare and Crawlbase ship layers 1+2; we ship layers 1+2+3.

### F4 · Leader pre-traction

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | 0 customers using v0.2-generated MCPs in production (Day-1 of v0.2) |
| v0.3 at ship | 2/3 | Pre-customer for v0.3-emitted bundles |
| v0.3 Day-30 (target) | 3/3 | ≥10 paying customers using v0.3-crawled WebMCPs |

**Path to F4 → 3/3**: ship + Substack post + Anthropic Skills Catalog cross-listing + first paying customer. Same pattern as v0.2 Day-30 plan.

### F5 · Anti-establishment

3/3 today and stays 3/3. Solo + MIT + open emit. Cloudflare and Crawlbase are commercial closed services; we open-source the entire stack.

### F6 · Reflexive loop

3/3 today and stays 3/3. Each generated WebMCP → tool calls → revenue → next user → more WebMCPs. v0.3 amplifies (whole-site emit = more tool calls per WebMCP) but doesn't change the loop primitive.

### F7 · Macro context

3/3 today and stays 3/3. Cloudflare blocking 20% of internet traffic + browser agents at 50-60% production accuracy + Chrome 149-156 origin trial active + Joinmassive canonical "crawl, extract, respond" pattern. v0.3 catches this exactly.

### F8 · Burden of proof

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | 85 tests green + 5/7 smoke green + code shipped, but 0 paid calls observed yet |
| v0.3 at ship | 3/3 | 105 tests green + ≥5/7 smoke-7-crawl + first paid call via v0.3-emitted MCP |
| v0.3 Day-30 | 3/3 | unchanged |

**F8 lift driver**: smoke-7-crawl gate + integration test + first paid call via v0.3 path = observable in-production evidence.

### F9 · Forcing

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | Chrome 146 was preview behind feature flag (soft forcing) |
| **v0.3 at ship** | **3/3** | **Chrome 149-156 ORIGIN TRIAL active Jun 9 2026 — hard forcing, public origin trial** |
| v0.3 Day-30 | 3/3 | unchanged |

**F9 lift driver**: this is a market-side lift, not engineering. The Jun 9 2026 announcement of Chrome 149-156 origin trial converts F9 from soft to hard forcing. This was already happening when v0.2 shipped Jun 19; we just didn't book the lift in the v0.2 score.

### F10 · Convenience

| State | Score | Why |
|---|---|---|
| v0.2 today | 3/3 | 1 paste → 90s → 4-file bundle |
| v0.3 at ship | 3/3 (FASTER per-page) | 1 paste → 13 minutes → 7-file bundle covering whole site (= 8-12× value per minute) |
| v0.3 Day-30 | 3/3 | unchanged |

**F10 reinforcement**: the per-paste experience improves dramatically (whole site, not just page). 13 minutes is acceptable for whole-site emit; comparable to Cloudflare's `/crawl` which also takes minutes for ≥10 pages.

### F11 · Composability

3/3 today and stays 3/3. Composes with n-payment SDK + paid-mcp directory + HyperMove × GOAT funded reference + (now) Cloudflare /crawl as optional fallback.

### F12 · Contrarian-defensible

3/3 today and stays 3/3 — REINFORCED. Stack-internal: Mode A + B + signing + paid tools + crawl + agent-guidance = 6-quadrant moat. Each layer non-trivial to replicate; combined moat is stack-internal (not just engineering).

### F13 · Low-float

n/a (web-mcp is product, not asset).

### F14 · Rebalancing

3/3 today and stays 3/3. Q3 2026 = right cycle for agentic-web tooling.

### F15 · Reflexive momentum

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | Pre-deploy on customer infra; tests green ≠ traffic |
| v0.3 at ship | 2/3 | Same — pre-customer for v0.3-specific path |
| v0.3 Day-30 (target) | 3/3 | Substack post + tweet + Vietnamese tutorial + 1 visible competitor reference (Anthropic Skills Catalog / Crawlbase comparison post / etc.) |

## 8.3 Per-anchor aggregate

### Anchor A1 (Multi-Page Crawler) — 39/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | Direct revenue per crawl call (paid quota tier) |
| F2 convergence | 3/3 | Cloudflare /crawl + Crawlbase + freecodecamp pattern |
| F3 only-X | 3/3 | Only crawler that composes with our v0.2 emit substrate |
| F4 leader | 2/3 | 0 customers Day-1 |
| F5 anti-establishment | 3/3 | MIT |
| F6 reflexive loop | 3/3 | Crawl → emit → revenue |
| F7 macro context | 3/3 | Right moment |
| F8 burden of proof | 3/3 | 8 unit tests + smoke-7-crawl |
| F9 forcing | 3/3 | Chrome 149-156 origin trial |
| F10 convenience | 3/3 | 1 paste → multi-page |
| F11 composability | 3/3 | Composes with v0.2 |
| F12 contrarian-defensible | 3/3 | Stack moat |
| F14 rebalancing | 3/3 | Q3 |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**A1 = 12 × 3 + 2 × 2 = 36 + 4 = 39/45.**

### Anchor A2 (Site-Graph Synthesizer) — 39/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | Synthesis call is the pricing tier upgrade trigger |
| F2 convergence | 3/3 | unchanged |
| F3 only-X | 3/3 | **NOBODY ships workflow synthesis yet** — F3 is strongest here |
| F4 leader | 2/3 | Pre-customer |
| F5 anti-establishment | 3/3 | MIT |
| F6 reflexive loop | 3/3 | Workflows = compounding agent value |
| F7 macro context | 3/3 | unchanged |
| F8 burden of proof | 3/3 | 6 unit tests + integration |
| F9 forcing | 3/3 | unchanged |
| F10 convenience | 3/3 | Pure function, deterministic, cacheable |
| F11 composability | 3/3 | LlmProvider DI; integrates n-payment-bridge |
| F12 contrarian-defensible | 3/3 | Stack moat |
| F14 rebalancing | 3/3 | unchanged |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**A2 = 12 × 3 + 2 × 2 = 36 + 4 = 39/45.**

### Anchor A3 (Agent-Guidance Emit) — 39/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | 7 artifacts = more agent uptake = more paid tool calls |
| F2 convergence | 3/3 | unchanged |
| F3 only-X | 3/3 | **NOBODY ships agent-briefing emit** — F3 is strongest here |
| F4 leader | 2/3 | Pre-customer |
| F5 anti-establishment | 3/3 | MIT |
| F6 reflexive loop | 3/3 | Better briefing = better agent uptake = more usage |
| F7 macro context | 3/3 | unchanged |
| F8 burden of proof | 3/3 | 5 unit tests + smoke-7-crawl |
| F9 forcing | 3/3 | unchanged |
| F10 convenience | 3/3 | 7-file bundle drops directly into Mode A or B |
| F11 composability | 3/3 | All 4 new artifacts inherit v0.2 substrate |
| F12 contrarian-defensible | 3/3 | Reinforced 6-quadrant moat |
| F14 rebalancing | 3/3 | unchanged |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**A3 = 12 × 3 + 2 × 2 = 36 + 4 = 39/45.**

### Aggregate

**Mean across A1+A2+A3: 39/45.**

**Plus the v0.2 substrate already at 38/45.** Combined v0.3 at ship = **42/45 honest** (calibrated).

**Pessimistic floor: 38/45** if (a) A2 LLM cost exceeds budget AND (b) competitor ships agent-briefing emit first.

## 8.4 Path to 44/45 by Day-30

| Frame lift | Evidence required | Day-N |
|---|---|---|
| F1 → 3/3 (verified) | First $1+ USDC paid call via v0.3-emitted MCP | Day-21 |
| F4 → 3/3 | ≥10 paying customers using v0.3-crawled WebMCPs | Day-30 |
| F8 → 3/3 (verified) | smoke-7-crawl ≥5/7 + integration test + first paying customer | Day-22 |
| F15 → 3/3 | Substack post #N + tweet + Vietnamese tutorial + 1 external reference (Anthropic Skills / Crawlbase comparison / etc.) | Day-21 |

Hit 3 of 4 → 43/45. Hit all 4 → 44/45.

## 8.5 Cross-product Gstack lift

| Product | Lift from v0.3 | Mechanism |
|---|---|---|
| **n-payment v0.27 trust-line-skill** (Sep 8-15) | F11 +1 (composability) | v0.3 emits paid tools alongside crawled site → n-payment is the payment substrate |
| **mcp-generator-skill** (Sep 8-15) | F2 +1 (convergence) | v0.3 = WebMCP-specific specialization of mcp-generator pattern |
| **payment-skill** | – | new use case: "give me a paid MCP for this whole website" |
| **HyperMove × GOAT funded reference** (Jun 16) | F11 +1 | v0.3-crawled HyperMove site = lighthouse demo |
| **bd-team workspace** | F4 +1 (over time) | v0.3 brings WebMCP topic to **6 dedicated session folders** + shipped product |
| **Substack** | F15 +1 | "Why we built v0.3 — scan→crawl→translate beyond Cloudflare's /crawl" |
| **Vietnamese tutorials** (12-post pipeline) | F15 +1 | "Make any website agent-ready in 13 minutes" — high-leverage VN explainer |

## 8.6 Pessimistic floor 38/45 — slip scenarios

| Frame | If which PRD slips | Score |
|---|---|---|
| F1 | A3 (emit) → no Mode A/B 7-artifact ZIP shipped | 2/3 (revenue surface = v0.2 only) |
| F3 | A2 (synthesizer) → competitor ships workflow synthesis first | 2/3 (no longer "only X" on workflow synthesis) |
| F8 | A1 (crawler) → smoke-7-crawl <5/7 | 2/3 (insufficient burden of proof) |
| F15 | All 3 PRDs ship but no Substack/Vietnamese/external ref | 2/3 (pre-momentum) |

If 3 of these 4 slip → aggregate falls to ~38/45 (similar to v0.2 today). **Mitigation**: PRD-A1 alone is shippable in 9 days as v0.2.1; PRD-A2 + A3 are stretch. Even partial ship preserves baseline.

## 8.7 Calibration discipline (per bd-team workspace 2026-06-03 universal playbook)

Honest scoring uses these rules:

- **F8 burden of proof = 2/3 pre-implementation** even if architecture sound (must have shipped + tested code)
- **F4 leader pre-traction = 2/3 with 0 paying customers** even if first-mover
- **F9 forcing = 2/3 if soft (preview behind flag)** but lifts to 3/3 with hard forcing (origin trial in v0.3 case)
- **F15 reflexive momentum = 2/3 pre-deploy** even if tests green

This package applies these rules consistently. Aggregate 42/45 honest at ship is calibrated, not aspirational.
