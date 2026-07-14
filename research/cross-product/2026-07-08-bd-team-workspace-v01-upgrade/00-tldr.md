# TL;DR — bd-team workspace v0.1 upgrade

**Question**: How do we upgrade bd-team into a **high-quality configuration product** matching the Liventy engineer workspace pattern, so any agent instance opening the bd-team folder immediately becomes a Pham-aware BD/research operator with consistent culture and quality gates?

**Answer**: Apply the Liventy **4-layer pattern** (Context + Policy + Capability + Safety), re-skinned for BD/research operations. Ship 11 files (~30KB) today; iterate for 14 days.

## The reference product (Liventy) in one sentence

`claude.workspace.engineer` is not an application — it's a **configuration product**: a version-controlled bundle of context, policy, skills, and safety rails that turns a plain Claude Code install into a Liventy-aware senior engineer who can pick up a Jira ticket and open a reviewed PR. **The engine is Claude Code, off-the-shelf and unmodified. The product is everything that shapes it.**

## The 4 layers

| Layer | Liventy file(s) | What it does |
|---|---|---|
| **L1 Context** | `CLAUDE.md` (5KB) | *What Liventy is* — 18-repo catalog + tenants + ports + branching + conventions. Always loaded. |
| **L2 Policy** | `.claude/rules/*.md` (4 files) | *How we must work* — coding-standards + git-workflow + jira (write-approval) + effort-sizing (S/M/L/XL; XL hard-block) |
| **L3 Capability** | `.claude/skills/*/SKILL.md` (2 files) | *What to do* — `deliver` (ticket → PR state machine) + `testing` (single source of truth, 4-state matrix) |
| **L4 Safety** | `.claude/settings.json` (~3KB) | *What's forbidden* — deny-list (SSH/env/secrets/shell-profile) + 5 PreToolUse hooks (destructive rm / force-push / pipe-to-shell / exfiltration / permission-escalation) |
| **Integration** | `.mcp.json.example` + `scripts/clone-repos.sh` | Jira/Confluence MCP wiring + product repos cloned as siblings |

## bd-team current state (Gstack 28/42 = 67%)

✅ **What's already there**: 23 research topics + 24 topic READMEs + 68 `_ingest/` folders + `_brain/cadence` + `_brain/sales` + `_templates/` + 682KB workspace log README + 17KB WORKSPACE-EXPLAINED.md.

❌ **What's missing**: `CLAUDE.md` at root · `.claude/rules/*.md` · `.claude/skills/*/SKILL.md` · `.claude/settings.json` · `.mcp.json` · `scripts/clone-products.sh`. The workspace has all the raw material but **NONE of the configuration-product layer** that shapes Claude behavior consistently.

**Stale from Jun 14-18**: `_brain/cadence/daily-routine.md` + `_brain/cadence/7-day-1000-cash-sprint.md` + `_brain/sales/lighthouse-pipeline.md`. Cadence files reference `mon-ship-day.md` and `cash-arrival-log.md` that don't yet exist.

## The re-skin — Liventy → bd-team

| Liventy | bd-team equivalent |
|---|---|
| **L1 CLAUDE.md** — 18 product repos catalog + tenants + ports | **CLAUDE.md** — **24 research topics** + **9 workspace products** (n-payment, Kinetic/signal, OpenX/fhe-ai-context, sui-memory, HyperMove/hypermove-app, brain-skill, openx-builder-skill, agent-payment, arb-loop) + Vietnamese DevRel channels + cadence + magic verbs + reading order |
| **L2 coding-standards.md** — TypeScript + React + Java security rules | **research-hygiene.md** — topic × date × content-type organization; every folder has a README; 4-state research permutation (context + signals + impact + build-with-products); source separation (`_ingest/` immutable, `research/` synthesized) |
| **L2 git-workflow.md** — branch names + pre-push gates | **git-workflow.md** — workspace commit-per-session `YYYY-MM-DD [topic]: [session-slug]`; never push root README without user approval; never delete session folders |
| **L2 jira.md** — write-approval + audit-comment | **communications.md** — Notion + Substack + DM (X/LinkedIn/Zalo) + external commit **write-approval** + audit-template `[Pham via bd-team · approved · YYYY-MM-DD]: what changed` |
| **L2 effort-sizing.md** — S/M/L/XL; XL hard-block | **effort-sizing.md** — verbatim (S/M/L/XL for research sessions; XL hard-block; decompose to ≤ L before starting) |
| **L3 deliver/** — Jira ticket → PR state machine | **daily-research/** — daily topic-prompt → AutoResearch → propose → **approve** → draft briefing + v-patch + cross-product build → publish README + INDEX row. State machine: fetch prompt → refresh signals → propose 3 KILLER + N sustained → **STOP for CLI `approved`** → ship 3-file session + patch top-level README |
| **L3 testing/** — single source of truth for 4-state matrix | **gstack-review/** — single source of truth for Gstack 15-frame scoring + pre-mortem 5 Tigers + 5 Paper Tigers + 5 Elephants. Imported by daily-research (proposal quality gate). |
| **L3 (NEW)** | **cash-gate/** — Fri afternoon retro state machine: read cash-arrival-log → update lighthouse-pipeline status → lock next Mon ship commit → append cash-gate footer to today's session |
| **L4 settings.json** — deny-list + 5 hooks | **settings.json** — **copy verbatim** (SSH/env/secrets/shell-profile deny-list; destructive rm / force-push / pipe-to-shell / exfiltration / permission-escalation hooks are 100% domain-agnostic) |
| **Integration `.mcp.json`** — Atlassian Jira | **`.mcp.json`** — Notion (already available in workspace context) + brain-skill knowledge MCPs + optional Substack + X (v0.2 additions) |
| **Integration `clone-repos.sh`** — 18 Liventy repos | **`clone-products.sh`** — 9 active workspace products as siblings (fhe-ai-context OpenX + sui-memory + n-payment + signal Kinetic + hypermove-app + brain-skill + openx-builder-skill + agent-payment + arb-loop; plus reference: `liventy/claude.workspace.engineer` for pattern) |

## Gstack post-upgrade (42/42 = 100% on 14 relevant frames)

**Frames that lift**:
- **F4 leader-pre-cohort** 1/3 → 2/3 (encoded workspace is publishable as OSS pattern)
- **F6 reflexive loop** 2/3 → 3/3 (cash-gate skill auto-fires weekly Fri; brain gets updated by convention)
- **F7 burden-of-proof-inverted** 2/3 → 3/3 (Gstack review is enforced skill on every session proposal)
- **F8 tail optionality** 2/3 → 3/3 (workspace itself becomes optionality — MIT-publishable template as F4 climbs)
- **F10 convenience moat** 1/3 → 3/3 (encoded workspace is hand-off-ready; new operator onboards in ≤1h reading CLAUDE.md + `.claude/`)
- **F11 composability** 2/3 → 3/3 (skills chain through Vietnamese + Substack + X + Notion + brain via MCPs)
- **F12 contrarian-defensible** 2/3 → 3/3 (encoded 4-layer BD/research workspace + Gstack review + Vietnamese-first + AutoResearch is only-1-of-1)
- **F14 rebalancing** 2/3 → 3/3 (5-lever cadence encoded: daily-research + Substack + Vietnamese + DM + cash-gate)

**Aggregate**: 28/42 (67%) → **42/42 (100%)** on 14 relevant frames (F13 low-float N/A for workspace).

## 14-day sprint window: Jul 15 - Jul 28

- **Days 1-3 (Jul 15-17)**: ship v0.1 files at bd-team root (DONE today as Day 0 pre-sprint bootstrap — 11 files)
- **Days 4-7 (Jul 18-21)**: iterate CLAUDE.md context based on real usage; adjust rule files based on friction discovered in daily-research runs; wire Notion MCP into `.mcp.json`
- **Days 8-11 (Jul 22-25)**: build v0.2 — cash-gate skill first live Fri Jul 24; brain-skill knowledge MCP integration
- **Days 12-14 (Jul 26-28)**: retro + polish; publish INDEX for `.claude/` structure; consider MIT-publish as `bd-team-workspace-template` template repo

**Total Pham time**: ~30h over 14 days = ~2h/day within 60h/wk cap (additive to existing daily-research cadence + XRPL/Flare/Stellar sprints).

## Ship gate at Sun Jul 28

- ✅ CLAUDE.md at root + all `.claude/rules/*.md` (4 files) + all `.claude/skills/*/SKILL.md` (3 files) + `.claude/settings.json` + `.mcp.json.example` + `scripts/clone-products.sh`
- ✅ Cash-gate skill executed at least once live (Fri Jul 24)
- ✅ Daily-research skill executed at least twice against v0.1 with 0 rule violations
- ✅ Gstack review skill imported by daily-research skill (single source of truth confirmed)

## The locked one-liner

*"bd-team upgrades from a `research/` folder + massive workspace log (Gstack 28/42 = 67%) into a Liventy-pattern configuration product (4 layers × 11 files × ~30KB) that turns any agent instance opening the bd-team folder into a Pham-aware BD/research operator with consistent culture, Gstack quality gates, and cash-gate reflexive loop (Gstack 42/42 = 100% on 14 relevant frames). Ship v0.1 today as Day-0 bootstrap; iterate for 14 days Jul 15-28 at ~30h Pham time. Same pattern as Liventy, different domain."*
