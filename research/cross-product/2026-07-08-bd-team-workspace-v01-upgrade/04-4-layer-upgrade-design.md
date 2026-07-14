# The 4-layer upgrade design — Liventy pattern re-skinned for bd-team BD/research

This document maps every Liventy reference file to its bd-team equivalent + explains what changed and why. Total v0.1 output: 11 files, 1,122 lines, ~30KB.

## Design principle (from WORKSPACE-EXPLAINED.md § 5)

**~70% of the workspace is company-agnostic engineering craft** (safety, effort discipline, delivery/testing *shapes*, approval philosophy).
**~30% is Liventy-specific** (repo catalog, stack specifics, tracker, org).

Standing up bd-team is a **skin change over a proven skeleton**, not a rebuild.

## Layer 1 — Context: `CLAUDE.md` at workspace root

**Liventy** (~5KB, 100 lines): repo catalog of 18 product repos + tenants + service ports + branching + commit convention.

**bd-team** (`/Users/phamdat/biz-team/bd-team/CLAUDE.md` — 113 lines, ~5KB): **swapped for BD/research domain**:

- **9 workspace product repos** (n-payment, HyperMove, OpenX/fhe-ai-context, sui-memory, OpenX-S, Kinetic/signal, brain-skill, openx-builder-skill, agent-payment/payment-skill, arb-loop) with paths + purposes + status
- **23 research topics** (openx, xrpl, flare, stellar, kinetic, n-payment, hypermove, openloop, arb-loop, sui, cross-product, goat, sakana-ai, near, initia, creditcoin, minebean, fhenix, morph, virtuals)
- **Magic verbs per product** (OpenX → *hire*; n-payment → *integrate*; HyperMove → *pay*; Kinetic → *swipe*; etc.)
- **4 priority Vietnamese DevRel channels** (sqrDAO + APAC DAO + Superteam VN + Risein)
- **Cadence** (Mon-Wed-Fri primary + Sun weekly + Fri cash-gate + Mon explicit checks)
- **Commit convention** (`YYYY-MM-DD [topic]: [session-slug]` — replacing Liventy's Jira-key prefix)
- **File organization rules** (kebab-case + `NN-<slug>.md` + every folder has README + source separation)
- **See also** section pointing at all `.claude/` files + `_brain/` + `_templates/` + `WORKSPACE-EXPLAINED.md`

**What transfers verbatim from Liventy**: the mental model diagram (Context + Policy + Capability + Safety layers), the "See also" cross-reference pattern.

**What's re-skinned**: everything else — because bd-team ships research briefings + external comms, not Jira PRs to product monorepos.

## Layer 2 — Policy: 4 rule files under `.claude/rules/`

### `.claude/rules/effort-sizing.md` (44 lines) — near-verbatim from Liventy

**Liventy**: S/M/L/XL sizing for coding tasks; XL hard-block on local box (no Slack approval channel).

**bd-team**: **verbatim copy of the S/M/L/XL frame + XL hard-block**, re-skinned examples for research sessions:
- **S** = one AutoResearch query / single fact lookup
- **M** = 5-10 AutoResearch queries + Substack draft
- **L** = full daily-research briefing including v-patch + cross-product build brainstorm
- **XL** = new-topic deep-dive OR new-product PRD OR workspace v0.1 upgrade → **decompose to ≤ L before starting**

**Why identical**: Pham's local box has no Slack approval channel either. XL discipline is 100% domain-agnostic.

### `.claude/rules/git-workflow.md` (57 lines) — re-skinned

**Liventy**: branch naming `fix/LIII-XXXX-*` + pre-push gates (tests + `npm run security`) + never push to `main` or `licus-3.0`.

**bd-team**: **workspace-log-first commit discipline**:
- Commit convention: `YYYY-MM-DD [topic]: [session-slug]`
- **Never push root README.md without user approval** (682KB workspace log is the sensitive artifact)
- **Never delete session folders** (durable evidence of research + reasoning)
- Sibling product repos (not submodules) — preserves each product's independent release cadence
- What NOT to commit: `.mcp.json` (contains tokens), `.env`, `_ingest/` (immutable)

**What transfers**: the "never push to protected branch without approval" shape + "never use --no-verify" discipline.

**What's re-skinned**: the specific protected branches (bd-team has 1: `main`; Liventy has 2: `main` + `licus-3.0`) + the security-scan pre-push gates (bd-team doesn't ship code, so no `npm run security` gate).

### `.claude/rules/research-hygiene.md` (111 lines) — bd-team's equivalent of `coding-standards.md`

**Liventy** `coding-standards.md`: TypeScript strict mode + React hooks + auth guards + parameterized queries + 80% coverage.

**bd-team** `research-hygiene.md`: the **research-workspace quality standard**:
1. **Folder structure** (topic × date × content-type)
2. **Every folder gets a README**
3. **Numbered content files** (`NN-<kebab-case-slug>.md`)
4. **Source separation** (`_ingest/` immutable; safety layer hard-blocks writes)
5. **4-state research permutation matrix** — every daily-research + product PRD MUST cover: Context + Signals + Impact + Build-with-products. **This is the analog of Liventy's testing 4-state permutation matrix** (Happy + Empty + Error + Boundary).
6. **Cross-references over duplication** (relative links, never copy-paste)
7. **Language** (English default; Vietnamese with `-vi.md` suffix)
8. **Locked sentence per session** (1-2 sentences publishable prose)
9. **Ship gate for every session** (checklist before marking complete)

**The analog**: Liventy's `coding-standards.md` prevents specific engineering failure modes (missing auth guards, SQL injection). bd-team's `research-hygiene.md` prevents specific research failure modes (topic-vs-date confusion, ghost folders, cross-session file collisions, drift between duplicated citations).

### `.claude/rules/communications.md` (80 lines) — bd-team's equivalent of `jira.md`

**Liventy** `jira.md`: every Jira/Confluence write needs explicit typed `approved` + audit-comment template + one project label + one existing component.

**bd-team** `communications.md`: **every external write needs explicit typed `approved`** (Notion + Substack + X + LinkedIn + Zalo + Discord + email + Telegram):
- Same approval protocol (agent shows preview → user types `approved` → agent executes)
- Same audit-line template: `[bd-team via <agent-name> · requested by Pham · approved YYYY-MM-DD HH:MM]: what changed`
- Same discipline: never delete external content (irreversible)
- Notion-specific rules (one project label per page; never move to trash)
- Substack-specific rules (drafts OK unapproved; publish requires approval)
- DM-specific rules (strictest — every outbound DM approval-gated even to warm contacts)

**Why identical shape**: external comms channels are bd-team's shared team system (equivalent to Liventy's Jira board). Unilateral agent writes affect community warmth, partner relationships, brand credibility.

## Layer 3 — Capability: 3 skills under `.claude/skills/`

### `.claude/skills/daily-research/SKILL.md` (216 lines) — flagship BD/research workflow

**Liventy** `deliver/SKILL.md`: `/deliver LIII-XXXX` — fetch ticket → identify affected repos → investigate read-only → propose diff → **STOP for CLI approval** → document intent in Jira → spawn isolated worktree agent → open PR.

**bd-team** `daily-research/SKILL.md`: `/daily-research <topic>` — fetch topic's latest prompt → AutoResearch → propose 3 KILLER + N sustained signals → **STOP for CLI approval** → ship 3-file session package (briefing + optional v-patch + cross-product build) → update topic README + workspace root README.

**Same shape** (7 phases: fetch → determine trigger → AutoResearch → propose → approve → ship → report back). Same non-negotiable approval gate at Phase 3/4. Same isolation discipline (each session is its own dated folder; no dirty edits to previous sessions).

**Different domain**: instead of Jira ticket → PR, it's topic prompt → briefing + patch + cross-product build + README updates.

### `.claude/skills/gstack-review/SKILL.md` (147 lines) — bd-team's equivalent of `testing/SKILL.md`

**Liventy** `testing/SKILL.md`: single source of truth for test rules (4-state permutation matrix + coverage thresholds + pre-push + CI gates).

**bd-team** `gstack-review/SKILL.md`: **single source of truth for research quality scoring**:
- **15 frames** (F1 cash flow > narrative through F15 anti-establishment OSS) — Garry Tan / Capital Flows × James Rosenthal · PURR canonical
- **Scoring rules** (3/3 to 0/3 per frame; N/A for irrelevant frames)
- **Aggregate tiers** (top-tier ≥44/45; 2nd-tier 40-43/45; 3rd-tier 36-39/45; below 36 descope)
- **When to apply** (every daily-research Phase 3 + every product PRD + every workspace upgrade + every Substack pillar outline)
- **Pre-mortem** 5 Tigers + 5 Paper Tigers + 5 Elephants
- **Frame-scoring rubric with examples** (real workspace examples from Jun-Jul sessions)
- **Integration with `/daily-research`** (mandatory F2 + F3 + F7 scoring in Phase 3)

**Same authority model**: Liventy's testing skill is "the single source of truth for testing rules"; bd-team's gstack-review skill is "the single source of truth for research quality scoring." Both are imported by other skills rather than duplicating rules.

### `.claude/skills/cash-gate/SKILL.md` (147 lines) — NEW, no Liventy equivalent

Liventy doesn't need a cash-gate skill because Liventy engineers don't own P&L. bd-team's founder-operator context demands one.

**bd-team** `cash-gate/SKILL.md`: `/cash-gate` — weekly Fri afternoon retro:
- Phase 0: preconditions (cash-arrival-log + lighthouse-pipeline + mon-ship-day files exist)
- Phase 1: read this week's actuals
- Phase 2: update cash-arrival-log (user-approved rows)
- Phase 3: update lighthouse-pipeline status
- Phase 4: **lock next Monday's ship commit** — this is the F6 reflexive-loop closing action
- Phase 5: append cash-gate footer to today's session
- Phase 6: report back

**Why this matters**: without cash-gate running weekly, F6 = 2/3 (reflexive loop identified but not enforced). With cash-gate live, F6 = 3/3 (reflexive loop auto-fires every Friday).

## Layer 4 — Safety: `.claude/settings.json`

**Liventy** (`~3KB, 60 lines): deny-list (SSH/env/secrets/shell-profile) + 5 PreToolUse Bash hooks (destructive rm / force-push / pipe-to-shell / exfiltration / permission-escalation).

**bd-team** (`~3.2KB, 90 lines): **same 5 Bash hooks verbatim** + **1 additional hook**:

Additional hook: **`Edit|Write` matcher that blocks writes to `_ingest/**`** — enforces source separation rule from `research-hygiene.md § 4`. Without this hook, an agent could accidentally overwrite raw brain-skill ingests, losing source material.

Additional deny-list entry: `"Edit **/_ingest/**"` — belt-and-suspenders for the same rule.

**Everything else transfers verbatim** — destructive `rm -rf`, force-push, pipe-to-shell, exfiltration, permission-escalation are 100% domain-agnostic safety concerns.

## Integration — `.mcp.json.example` + `scripts/clone-products.sh`

### `.mcp.json.example` (24 lines)

**Liventy**: Jira/Confluence MCP wiring (`mcp-atlassian` via `uvx`).

**bd-team**: **Notion MCP** (`@notionhq/notion-mcp-server` — bd-team's Kiro context already has this MCP available, per the workspace context in the system prompt) + **brain-skill-knowledge MCP** (custom; points at `/Users/phamdat/biz-team/bd-team/_ingest`).

**v0.2 additions** (deferred): Substack MCP + X (Twitter) MCP + web-search MCP + Bright Data if adopted.

### `scripts/clone-products.sh` (93 lines)

**Liventy**: clones 18 Liventy product repos as siblings under `claude.workspace.engineer/`.

**bd-team**: **verification** script for 9 workspace products + 1 reference (`Liventy engineer workspace`). Products already exist on Pham's box at `/Users/phamdat/<subdir>/<product>`; the script prints workspace map + verifies existence + shows canonical GitHub URLs for missing products.

**Why verification not clone**: bd-team's product family is scattered across `/Users/phamdat/{payment,openx,privacy,initia,hypermove,liventy}/`. Re-cloning would break existing local git state.

## The full file-to-purpose map (bd-team v0.1)

| Path | Layer | Purpose | Lines |
|---|---|---|---|
| `CLAUDE.md` | L1 Context | 9 products + 23 topics + magic verbs + Vietnamese DevRel + cadence + commit convention | 113 |
| `.claude/rules/effort-sizing.md` | L2 Policy | S/M/L/XL sizing; XL hard-block; per-session examples | 44 |
| `.claude/rules/git-workflow.md` | L2 Policy | Workspace commit convention + never push root README without approval + never delete session folders | 57 |
| `.claude/rules/research-hygiene.md` | L2 Policy | Folder structure + 4-state permutation matrix + source separation + locked sentence + ship gate | 111 |
| `.claude/rules/communications.md` | L2 Policy | Notion + Substack + X + LinkedIn + Zalo + DM write-approval + audit-line template | 80 |
| `.claude/skills/daily-research/SKILL.md` | L3 Capability | Flagship 7-phase state machine (`/daily-research <topic>`) | 216 |
| `.claude/skills/gstack-review/SKILL.md` | L3 Capability | Single source of truth for 15-frame Gstack scoring + pre-mortem 5 Tigers | 147 |
| `.claude/skills/cash-gate/SKILL.md` | L3 Capability | Weekly Fri afternoon reflexive-loop retro (`/cash-gate`) | 147 |
| `.claude/settings.json` | L4 Safety | Deny-list + 5 Bash hooks + 1 `_ingest/` write-block hook | 90 |
| `.mcp.json.example` | Integration | Notion + brain-skill-knowledge MCP wiring templates | 24 |
| `scripts/clone-products.sh` | Integration | 9-product + Liventy-reference workspace-map verification | 93 |
| **TOTAL** | | **v0.1 configuration product** | **1,122** |

## Design decisions worth flagging

### Why `.claude/skills/gstack-review/` instead of a workspace-level `Gstack.md`?

A skill folder with `SKILL.md` frontmatter (`disable-model-invocation: true`) is invoked **explicitly** via `.claude/skills/daily-research/SKILL.md` referencing it. This makes the "gstack review is enforced" contract explicit and greppable — a session that skips Gstack scoring can be caught by looking at which daily-research Phase 3 outputs reference the gstack-review skill.

### Why `cash-gate` as a skill and not just a `_brain/README.md` note?

Because the whole workspace lives or dies on F6 reflexive-loop firing. A skill with a state machine + user approval gates + audit trail is enforceable; a README note is aspirational. Same reason Liventy has a `testing/SKILL.md` with 4-state matrix instead of a `TESTING.md` note.

### Why `_ingest/` gets a hard-block hook in addition to the deny-list?

The safety layer's deny-list is a permission gate; the PreToolUse hook is a runtime gate. Both are belt-and-suspenders because the safety layer is the layer that makes the workspace safe to hand to any operator (not just Pham). If an agent tries to overwrite an `_ingest/` file via a shell command that bypasses the `Edit`/`Write` permission, the Bash hook catches it.

### Why 3 skills instead of 5 or 10?

Per Anthropic Skills best practices research (Skywork.ai Q3 2026 guide): "keep guidance lightweight, skills portable, and orchestration predictable." Frontier models follow ~150-200 instructions reliably before adherence degrades. 3 skills × ~200 lines each = 600 lines of skill content, well within the adherence budget. More skills = more context contention.

### Why `notionApi` MCP instead of Substack/X MCPs in v0.1?

Notion MCP is already available in the Kiro context (per workspace-provided system context). Substack and X don't have first-party MCP servers yet (Q3 2026); v0.2 will add via community MCP servers when they stabilize.

## What's intentionally out of scope for v0.1

Per the same "what's NOT in the box" boundary as Liventy:

- **No LLM-based cash-arrival attribution** (Fri retro requires Pham input for actuals; no auto-inference)
- **No auto-scheduled Substack drafts** (drafts OK unapproved; publishing requires approval; no cron)
- **No workspace-level governance** (admin channels, planning grooming skills) — bd-team is a solo operator workspace
- **No cross-machine memory sync** (`.mcp.json` is gitignored; each machine configures its own tokens)
- **No hardcoded revenue targets** (F1 lifts as revenue arrives; workspace doesn't enforce a specific $ number)

These belong to Q4+ v0.3-v0.5 iterations after v0.1 has been used for 30 days.
