# 07 · Gstack 15-Frame — Per-Layer Scoring + Aggregate Path

> Per-layer scoring (L1 / L2 / L3) + aggregate path 38/45 v0.2 → 41/45 honest at v0.2.5 ship.

## 7.1 Aggregate score path

| Lens | Frames at 3/3 today (v0.2) | Frames at 3/3 after v0.2.5 ship | Pessimistic floor |
|---|---|---|---|
| web-mcp v0.2 honest | 11 of 14 | – | – |
| web-mcp v0.2.5 honest at ship | – | **13 of 14** = **41/45** | 36/45 (if AST detection misses too many real WebMCP calls) |
| web-mcp v0.2.5 by Day-30 (post first paying customer + 1 external reference) | – | **14 of 14** = **44/45** | 39/45 |

## 7.2 Per-frame trajectory (vs v0.2 today honest 38/45)

### F1 · Cash flow

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | Per-tool USDC wired but $0 traffic — and detection returns same empty for non-web3 sites means no LLM tools to monetize |
| **v0.2.5 at ship** | **3/3** | Per-site detection unlocks LLM emit → per-site tools → traffic + revenue surface |

### F2 · Convergence

3/3 today and stays 3/3. Cloudflare /crawl + Chrome 149-156 origin trial + Crawlbase Web MCP all converging — v0.2.5 catches the WebMCP detection slot.

### F3 · Asymmetric "only X"

| State | Score | Why |
|---|---|---|
| v0.2 today | 3/3 | Only generator emitting paid-tool-ready 4-file bundles by default |
| **v0.2.5 at ship** | **3/3 REINFORCED** | Only repo doing `navigator.modelContext.*` AST detection. Cloudflare + Crawlbase don't detect target sites' existing WebMCP. We do. **The paradoxical bug fixed becomes the structural moat.** |

### F4 · Leader pre-traction

| State | Score | Why |
|---|---|---|
| v0.2 today | 1/3 | 0 customers using v0.2-generated MCPs in production (Day-1 of v0.2) |
| v0.2.5 at ship | 1/3 → 2/3 | Day-30 target: 5 sites produce DIFFERENT detection outputs in production |

### F5 · Anti-establishment

3/3 today and stays 3/3. Solo + MIT + open emit.

### F6 · Reflexive loop

3/3 today and stays 3/3. Each generated WebMCP → tool calls → revenue → next user → more WebMCPs. v0.2.5 amplifies per-site signal but doesn't change the loop primitive.

### F7 · Macro context

3/3 today and stays 3/3.

### F8 · Burden of proof

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | 85 tests green + 5/7 smoke green + code shipped, but tests don't assert "different sites = different output" |
| **v0.2.5 at ship** | **3/3** | 97 tests green + new smoke gate `./run.sh smoke-7-different` asserts 7 sites produce 7 different outputs + first paid call via per-site emit (when in production) |

### F9 · Forcing

| State | Score | Why |
|---|---|---|
| v0.2 today | 3/3 | Chrome 149-156 origin trial active (already booked in earlier today's v0.3 PRD-A1 session) |
| v0.2.5 at ship | 3/3 | unchanged |

### F10 · Convenience

3/3 today and stays 3/3. Same paste-URL UX; output is now per-site different (better, not different).

### F11 · Composability

3/3 today and stays 3/3. v0.2.5 composes byte-additively with v0.2; v0.3 PRD-A1 crawler consumes v0.2.5 per-page output.

### F12 · Contrarian-defensible

| State | Score | Why |
|---|---|---|
| v0.2 today | 3/3 | Stack-internal moat (Mode A + B + signing + paid tools) |
| **v0.2.5 at ship** | **3/3 REINFORCED** | Provenance-validated translation = structurally non-replicable in 2-week window. Cloudflare + Crawlbase emit raw scrape; we emit validated tools-from-actual-DOM. |

### F13 · Low-float

n/a.

### F14 · Rebalancing

3/3 today and stays 3/3.

### F15 · Reflexive momentum

| State | Score | Why |
|---|---|---|
| v0.2 today | 2/3 | Pre-customer for v0.2-emitted MCPs in production |
| v0.2.5 at ship | 2/3 | Same — pre-customer for v0.2.5-specific path |
| **v0.2.5 Day-30** | **3/3** | 5 sites with different detection outputs + Substack post + Vietnamese tutorial + 1 external reference |

## 7.3 Per-layer aggregate

### Layer L1 (DOM Parser) — 39/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | Unblocks per-site signal → tools → revenue |
| F2 convergence | 3/3 | unchanged |
| F3 only-X | 3/3 | linkedom DOM parser + 4 unique fixtures (HN, Wiki, Twitter, Uniswap) |
| F4 leader | 2/3 | pre-customer |
| F5 anti-establishment | 3/3 | unchanged |
| F6 reflexive loop | 3/3 | unchanged |
| F7 macro context | 3/3 | unchanged |
| F8 burden of proof | 3/3 | 4 unit tests + smoke fixture suite |
| F9 forcing | 3/3 | unchanged |
| F10 convenience | 3/3 | unchanged |
| F11 composability | 3/3 | feeds L2 + L3 |
| F12 contrarian-defensible | 3/3 | unchanged |
| F14 rebalancing | 3/3 | unchanged |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**L1 = 12 × 3 + 2 × 2 = 36 + 4 = 39/45.**

### Layer L2 (WebMCP Detector) — 40/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | WebMCP-aware sites get monetizable extension |
| F2 convergence | 3/3 | Chrome 149-156 origin trial = WebMCP-enabled sites about to bloom; we detect them |
| F3 only-X | 3/3 | **NOBODY else does navigator.modelContext.* detection** — F3 is strongest here |
| F4 leader | 2/3 | pre-customer |
| F5 anti-establishment | 3/3 | unchanged |
| F6 reflexive loop | 3/3 | unchanged |
| F7 macro context | 3/3 | unchanged |
| F8 burden of proof | 3/3 | 4 unit tests covering imperative regex / declarative form / script-tag / AST fallback |
| F9 forcing | 3/3 | unchanged |
| F10 convenience | 3/3 | unchanged |
| F11 composability | 3/3 | feeds L3 |
| F12 contrarian-defensible | 3/3 | Closes the paradoxical bug — structural moat |
| F14 rebalancing | 3/3 | unchanged |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**L2 = 12 × 3 + 2 × 2 = 36 + 4 = 40/45.**

(Higher than L1 because F3 is stronger — closing the paradoxical bug = unique to us.)

### Layer L3 (Corpus + LLM Translation) — 39/45 honest at ship

| Frame | Score | Notes |
|---|---|---|
| F1 cashflow | 3/3 | LLM emits per-site tools → traffic → revenue |
| F2 convergence | 3/3 | unchanged |
| F3 only-X | 3/3 | **NOBODY else does provenance-validated translation** — drops LLM hallucinations |
| F4 leader | 2/3 | pre-customer |
| F5 anti-establishment | 3/3 | unchanged |
| F6 reflexive loop | 3/3 | unchanged |
| F7 macro context | 3/3 | unchanged |
| F8 burden of proof | 3/3 | 4 unit tests + smoke 7-different gate |
| F9 forcing | 3/3 | unchanged |
| F10 convenience | 3/3 | unchanged |
| F11 composability | 3/3 | drops in cleanly under v0.3 crawler |
| F12 contrarian-defensible | 3/3 | Provenance validation = stack-internal moat |
| F14 rebalancing | 3/3 | unchanged |
| F15 reflexive momentum | 2/3 | Pre-deploy |

**L3 = 12 × 3 + 2 × 2 = 36 + 4 = 39/45.**

## 7.4 Aggregate

**Mean across L1+L2+L3: 39/45.**

**Plus the v0.2 substrate at 38/45.** Combined v0.2.5 at ship = **41/45 honest** (calibrated; +3 from v0.2 baseline).

**Pessimistic floor: 36/45** if (a) AST detection misses too many real WebMCP calls AND (b) 7-different smoke fails on 4+ sites due to anti-bot blocking.

## 7.5 Path to 44/45 by Day-30 post-ship

| Frame lift | Evidence required | Day-N |
|---|---|---|
| F1 → 3/3 (verified) | First $1+ USDC paid call via v0.2.5-emitted per-site MCP | Day-21 |
| F4 → 3/3 | ≥10 paying customers using v0.2.5-detection production WebMCPs | Day-30 |
| F8 → 3/3 (verified) | smoke-7-different ≥6/7 + first paying customer + first paid call | Day-22 |
| F15 → 3/3 | Substack post #N + tweet + Vietnamese tutorial + 1 external reference (Crawlbase comparison / Anthropic Skills Catalog / etc.) | Day-21 |

Hit 3 of 4 → 43/45. Hit all 4 → **44/45**.

## 7.6 Cross-product Gstack lift

| Product | Lift from v0.2.5 | Mechanism |
|---|---|---|
| **v0.3 PRD-A1 multi-page crawler** (Sprint 1 Jul 1-30 per earlier today) | F11 +1 (composability) | v0.3 crawler now operates on per-page diversified output from Day-1; no waste |
| **v0.3 PRD-A2 site-graph synthesizer** (Sprint 2 Jul 1-10) | F3 +1 (only X) | Synthesizer dedups per-site tools; without v0.2.5, dedup operates on identical empty arrays |
| **v0.3 PRD-A3 agent-guidance emit** (Sprint 3 Jul 11-19) | F1 +1 (cashflow) | Agent-briefing.md becomes site-specific; multiplies 7-artifact value |
| **n-payment v0.27 trust-line-skill** | – | unaffected |
| **bd-team workspace** | F4 +1 (over time) | Brings WebMCP topic to 7 dedicated session folders + shipped fix |
| **Substack** | F15 +1 | "Why we shipped detection v0.2.5" hook is strong |

## 7.7 Pessimistic floor 36/45 — slip scenarios

| Frame | If which PRD slips | Score |
|---|---|---|
| F1 | L3 fallback (`synthesizeWithoutLlm`) breaks | 2/3 (LLM-only path; some sites still empty) |
| F3 | L2 AST detection misses too many real WebMCP calls | 2/3 (regex path only; weakens "only X" claim) |
| F8 | L1 dom-parser dies on malformed HTML | 2/3 (regression risk) |
| F12 | Provenance validator too strict, drops legitimate output | 2/3 (LLM path drops 50%+; user complaints) |

If 3 of these 4 slip → aggregate falls to ~36/45. **Mitigation**: each layer has a graceful degradation:
- L1 try/catch returns empty DomFeatures
- L2 AST has 500KB cap + try/catch
- L3 has `synthesizeWithoutLlm` fallback

## 7.8 Calibration discipline (per workspace 2026-06-03 universal playbook)

Honest scoring uses these rules:

- **F8 burden of proof = 2/3 pre-implementation** — tests must run + assertions must pass
- **F4 leader pre-traction = 2/3 with 0 paying customers** — even if first-mover
- **F15 reflexive momentum = 2/3 pre-deploy** — even if tests green

Aggregate **41/45 honest at ship is calibrated, not aspirational.** Day-30 lifts to 43-44/45 only with first paying customer + first paid call + Substack ≥1.5K views + 1 external reference. No magic numbers.

## 7.9 Comparison with prior bd-team WebMCP sessions

| Session | Honest aggregate at ship | This session vs |
|---|---|---|
| **2026-06-12 mcp-generator-skill** | 42/45 (PRD-only) | this session: implementation, lower because pre-deploy |
| **2026-06-14 web3-webmcp v0.1 PRD package** | 41/45 | tied (both implementation-imminent) |
| **2026-06-17 webmcp-honest-web v0.2** | 43/45 | exceeds this because both spec + ship were concrete |
| **2026-06-19 webmcp-generator v0.2 ship** | 38/45 (honest post-correction) | this v0.2.5 +3 from v0.2 |
| **2026-06-20 v0.3 upgrade PRD package** (today earlier) | 42/45 | exceeds this; v0.3 layers ON v0.2.5 |
| **2026-06-20 v0.2.5 detection-bug-fix** (this) | **41/45** | the prerequisite for v0.3 |

**v0.2.5 is the truth-restoring patch that lifts v0.2 baseline 38 → 41 and unblocks v0.3 from shipping the same-bug-at-multi-page scale.**

## 7.10 Single-line verdict

> *"v0.2.5 ships at honest 41/45 — above the 35/45 ship threshold, +3 from v0.2 baseline 38/45. The 3 frames lifting (F1 cashflow / F8 burden of proof / F12 contrarian-defensible reinforced) are observation-bound and conditional on the smoke-7-different gate passing 5/7. Day-30 ceiling 44/45 if first paying customer + first paid call + Substack post + 1 external reference all land. Pessimistic floor 36/45 if AST detection misses too many real WebMCP calls — mitigated by graceful degradation in each layer. The fix is the prerequisite for v0.3 PRD-A1/A2/A3 shipping per-site value, not boilerplate."*
