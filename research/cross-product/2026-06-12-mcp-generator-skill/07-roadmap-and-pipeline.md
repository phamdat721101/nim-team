# 07 — Roadmap + 90-day pipeline

**Date:** 2026-06-12  ·  **Sprint:** Sep 8-15, 2026 (one week)  ·  **Combined Q3 2026 cross-product pipeline target:** ~$160K cash floor / ~$460K with pilots

## The 7-day sprint (Sep 8 - Sep 15, 2026)

| Day | Date | Focus | Output |
|---|---|---|---|
| Day 1 | Mon Sep 8 | Manifest schema + wizard skeleton | `manifest.yml` zod schema validated; wizard scaffolds project structure |
| Day 2 | Tue Sep 9 | Server template emitter + first 4 token-cost optimizations | Schema compression + structured outputs + pagination + schema-version pinning baked in |
| Day 3 | Wed Sep 10 | Remaining 4 optimizations + xrpl stdlib mount | Tool search + conditional registration + caching + TOON; XRPL imports working |
| Day 4 | Thu Sep 11 | Flare stdlib mount + audit reporter + tests | First end-to-end Flare project generates; token-cost audit matches headline numbers |
| Day 5 | Fri Sep 12 | Web MCP companion emitter + deploy templates | `--web-mcp` flag emits browser-side code; Vercel + Cloudflare templates ship |
| Day 6 | Sat Sep 13 | Reference deployment 1 — `xrpl-mpt.phamnim.dev/mcp` | Live URL responding to MCP `tools/list` + `tools/call` with real x402 settlement |
| Day 7 | Sun Sep 14 | Reference deployment 2 — `flare-fxrp.phamnim.dev/mcp` + Substack #12 | Both endpoints live; Substack draft 80% complete |
| Day 8 | Mon Sep 15 | Vietnamese tutorial draft + repo polish + npm publish | `npx skills add mcp-generator` works; `mcp-generator@0.1.0` on npm |

**Total 56h.** Avg ~7h/day. After this sprint, the next 90 days are doc + community + grant work — light touch on engineering until v0.2 (Q4 2026).

## 30/60/90-day milestones

### Day 30 (Oct 15, 2026) — early adopters

| Metric | Target | How achieved |
|---|---|---|
| `npx skills add mcp-generator` installs | 30 | Substack #12 + Vietnamese tutorial + 3 DMs (Tara / Roman / Flare DevRel) |
| Generated MCPs in production | 5 | xrpl-mpt + flare-fxrp + 3 community contributors |
| GitHub stars | 30 | Hacker News post + r/web3 + XRPL Discord |
| Wave 9 grant submission | 1 submitted | Application + token-cost audit attached |
| Flare grant submission | 1 submitted | Application + reference Flare MCP attached |
| Reciprocal mentions from FastMCP / Cloudflare / Anthropic SDK docs | 0 | (target 1 by Day-60) |

### Day 60 (Nov 14, 2026) — ecosystem reach

| Metric | Target | How achieved |
|---|---|---|
| Installs cumulative | 200 | NEAR / Cosmos community DMs (cross-pollination from prior sessions) |
| Production MCPs | 25 | Community contributions accelerate; word-of-mouth in XRPL + Flare Discords |
| GitHub stars | 200 | Substack series + community blog reposts |
| Wave 9 outcome | reviewed | Decision pending mid-Nov |
| Flare grant outcome | reviewed | Decision pending late Nov |
| First reciprocal citation in another framework | 1 | Pydantic Engineering Blog or Cloudflare Agents docs |
| Enterprise discovery DMs | 5 | Inbound after Substack viral hit |

### Day 90 (Dec 14, 2026) — consolidation

| Metric | Target | How achieved |
|---|---|---|
| Installs cumulative | 800 | Year-end "best agent tools 2026" lists pick us up |
| Production MCPs | 80 | Compounding community + ongoing Substack cadence |
| GitHub stars | 800 | Pure organic at this point |
| Wave 9 outcome | $25K decision | Conditional yes (~50% probability) |
| Flare grant outcome | $25K decision | Conditional yes (~45% probability) |
| Enterprise pilot signed | 1 | $50K MRR x 15% probability = $7.5K weighted |
| Path to v0.2 (A2A target + MCP migration tool) | scoped | Q1 2027 sprint planned |

## 90-day grant + partner pipeline (~$60K weighted, additive to prior pipelines)

| Target | Ask | Probability | Weighted |
|---|---|---|---|
| **XRPL Grants Wave 9** — `mcp-generator` reference impl as XRPL ecosystem tooling | $25K | 50% | $12.5K |
| **Flare Foundation grant** — first operational Flare MCP + ecosystem unlock | $25K | 45% | $11.25K |
| **Cloudflare Agents** partner co-marketing (mcp-generator emits Workers target) | $10K co-mkt | 50% | $5K |
| **Anthropic Agent Skills Catalog** inclusion (token-cost showcase) | in-kind | 40% | – |
| **AgentCash** cross-listing partner DM | $5K co-mkt | 30% | $1.5K |
| **BlockRun** cross-listing partner DM | $5K co-mkt | 30% | $1.5K |
| **Pydantic Logfire** partnership (Pydantic team blog co-mention) | in-kind | 35% | – |
| **Enterprise pilot** — agent-ready Web3 product factory (regulated FI / Web3 dev tools company) | $50K MRR | 15% | $90K (annualized) |
| **Cash floor (excl. annualized pilot)** | | | **~$32K** |
| **Total weighted (incl. annualized pilot)** | | | **~$122K** |

## Combined Q3 2026 cross-product pipeline (with prior sessions)

| Pipeline | Cash floor | With pilots |
|---|---|---|
| 2026-06-11 XRPL XLS-x402 | $93K | $183K |
| 2026-06-12 MPT (yesterday) | $35K | $155K |
| 2026-06-12 mcp-generator (this session) | $32K | $122K |
| **Combined Q3 2026 unified** | **~$160K** | **~$460K** |

That's the single largest aggregate pipeline we've stacked in Q3 2026 — three sessions in 24 hours, three independent grant + partner asks, all composing on the same Substack + skill-distribution + reference-deploy + community-DM playbook.

## Day-1 action list (the next 5 days, before sprint kickoff)

| Action | Owner | Due |
|---|---|---|
| Create `phamdat721701/mcp-generator` GitHub repo (skeleton only) | Pham | Jun 15 |
| Draft `manifest.yml` schema spec in repo `docs/manifest-spec.md` | Pham | Jun 17 |
| DM Roman Thpt: collaboration on stdlib import + co-maintainer offer | Pham + lead-DM-replier agent | Jun 14 |
| DM Tara (Chrome DevRel): early-access program + Web MCP companion feedback | Pham + lead-DM-replier agent | Jun 14 |
| DM Flare DevRel: first operational Flare MCP partnership offer | Pham + lead-DM-replier agent | Jun 14 |
| Reserve Vercel subdomains for `xrpl-mpt.phamnim.dev` + `flare-fxrp.phamnim.dev` | Pham | Jun 15 |
| Add session row to topic + workspace READMEs | Pham | Jun 12 (today, post this session) |
| Slot Substack #12 + Vietnamese tutorial Week-6 in 2026-06-11 XRPL Anchor C calendar | Pham | Jun 18 |

## Risks if Day-1 actions slip

| Action | Slippage cost |
|---|---|
| Repo skeleton | Loses 2-day cushion before sprint; manageable |
| 3 DMs | Delays partner-first conversation; risks Roman shipping a competitor |
| Subdomain reservation | Vercel takes <5 min; trivial |
| README updates | Loses workspace cohesion; medium |

## What this session does NOT commit to

- ❌ FastMCP-runtime emitter (deferred to v0.2)
- ❌ Anthropic mcp 1.27.0-runtime emitter (deferred to v0.2 — current default uses our `n-payment/agent` runtime)
- ❌ A2A protocol target (deferred to v0.2 or v0.3)
- ❌ Hosted SaaS (D4 in Gstack — deliberately rejected)
- ❌ MCP-server migration tool (`audit existing-server.js` flagged for v0.2 in pre-mortem PT2)
- ❌ Sui / Solana / Cosmos / Stellar stdlibs (deferred to v0.2 plugin architecture)
- ❌ Production-deployed audit reproducer for skeptics (deferred to v0.1.1 — v0.1.0 ships with local-only reproducer)

## Path to v0.2 (Q1 2027 — Jan-Mar 2027)

After v0.1 ships Sep 15 + 90 days of Day-1 ecosystem feedback, v0.2 priorities (in order):

1. Plugin architecture for additional ecosystem stdlibs (Sui via OpenLoop, Stellar via n-payment v0.21, Celo via v0.25, Initia via v0.23)
2. MCP-server **migration tool** — `npx mcp-generator audit existing-server.js` reads any MCP server's `tools/list` and produces a token-cost reduction proposal
3. A2A protocol emitter (if A2A traction by Q1 2027 ≥ 10% of MCP)
4. Anthropic-skills-catalog integration (if PT1 mitigation lands the partnership)
5. v0.2 Substack series (4 posts; one per ecosystem)

v0.2 ships Mar 31, 2027. Sprint window: 7 days, ~50h.

## What ships if everything goes right (the optimistic narrative)

By Dec 14, 2026 (Day 90 from this session):

- 800 installs
- 80 production MCPs
- 800 GitHub stars
- $50K combined grant cash (XRPL + Flare both yes)
- 1 enterprise pilot signed ($50K MRR = $600K ARR)
- mcp-generator cited in Pydantic + Cloudflare + Anthropic developer-relations content
- Roman Thpt + Tara + Flare DevRel all in active partner conversation
- Substack subscriber count compounds 30%
- `npx skills add` skill catalog (`payment-skill` + `mcp-generator` + …) has crossed 5 skills

That's a **very strong outcome** for a 1-week sprint inside an already-stacked Q3 2026.

## What ships if things go sideways (the pessimistic narrative)

By Dec 14, 2026:

- 200 installs
- 25 production MCPs (FastMCP 4.0 ships token-cost; Cloudflare ships XRPL stdlib; we hold Flare-only)
- 200 stars
- $25K Flare grant only (Wave 9 missed cycle)
- No enterprise pilot
- Reciprocal Anthropic mention pending
- mcp-generator becomes a "useful tool for Flare + niche XRPL" not a category leader

That's still **net positive** — first operational Flare MCP shipped, Substack series banks compounding content, $25K grant covers the engineering shadow cost, the 4 anchors all still landed.

The pre-mortem 5-Tiger mitigations point at this scenario. **GO.**
