# Data model + API mapping

Source of truth for every entity below: `hypermove-app/src/lib/mcp/tools.ts`
(read directly 2026-08-20, lines ~648-980) plus
`hypermove-app/src/lib/mcp/dream/{wake,skillify-insights}.ts`. No entity here
is invented — each maps to a real, already-shipped MCP tool and TypeScript
interface.

## 1. AgentProfile — identity + ownership

| Field | Source |
|---|---|
| `agent_id` | `list_my_dream_agent_ids` (caller-scoped only — see gap G3 in file 02) |
| ownership / paid-session state | `dream.session` |
| `last_run_at`, `budget_used_usd`, `memories_count`, `stages_completed`, `per_stage_tokens` | `get_dream_stats` |

## 2. ActivityDigest — "what they did"

Sourced from `get_wake_context`'s `daily_digest`:
`{ last_run_id, duration_ms, episodes_consolidated, memories_added,
memories_pruned, contradictions_resolved, summary_narrative }`.

This is an **aggregate digest, not an itemized timeline**. There is no MCP
tool today that lists raw `episode_log` rows back out (`submit_episode_log`
is ingest-only). The closest read is `get_dream_episode_diagnostics`, which
returns a live unconsumed-episode *count* plus an agent_id string-match
check — a diagnostic, not a browsable log. **v1 of the site should present
`summary_narrative` + the digest counters as "what happened," and explicitly
not promise a per-action timeline** until an upstream `list_episodes`-shaped
tool exists (flagged as gap G1 in file 02).

## 3. LearningQueue — "what should they learn"

Two sources, deliberately kept separate rather than merged:

- **Active constraints** (rules the agent should already be following):
  `get_wake_context.active_constraints` → `WakeConstraint[]`:
  `{ type: 'rule' | 'error_pattern' | 'preference', content, importance,
  confidence }`.
- **Searchable memory** (ad-hoc "what do we know about X"):
  `query_dream(agent_id, query, top_k?, min_confidence?)` — natural-language
  query over consolidated memories.

Both carry `confidence`/`importance` fields that the 2026-08-18 retro found
are sometimes hardcoded to `0.5/0.5` rather than computed (see gap G2, file
02). The site's UI must not silently rank/sort by these as if they were
reliable signal — at minimum, surface the raw score so a human can tell
"flat 0.5 = untrusted" from a genuinely computed value.

## 4. SkillifyBoard — "skillify"

| Field | Source |
|---|---|
| `GeneratedSkill { skill_id, agent_id, name, description, type_safe_sop, status, artifact_hash, created_at }` | `get_dream_skills` |
| `status` lifecycle | `pending_validation` → (`get_dream_skill_validation` returns the `nim-skill enforce 'npx vitest run'` command) → `resolve_dream_skill_proposal(decision: 'promoted' | 'rejected')` |

`resolve_dream_skill_proposal`'s own docstring is explicit: "Promotion never
writes to application source code." So a `promoted` skill is a validated
markdown SOP artifact (hash-bound), not a deployed change — the site treats
promotion as "ready to list," not "already shipped."

## 5. Dashboard composition — an honest latest-cycle overview

The REM dashboard is not a generic activity feed. It composes several
separate read models around one selected, owned `agent_id`:

| Dashboard question | Source read | Meaningful default | Important limit |
|---|---|---|---|
| Did the last cycle work? | `get_dream_stats` + `get_wake_context.daily_digest` | status, duration, episode count, memory outcome | one latest run, not historical performance |
| Where did work go? | `get_dream_stats.stage_summaries` | latest-cycle funnel: episodes → clusters → candidates → retained memories | `candidates_promoted` means retained memory, **not** a promoted SOP |
| Which stage needs care? | `stages_completed`, `stage_summaries.extraction`, `get_dream_episode_diagnostics` | stage rail and an exception-only reliability drawer | no per-episode replay is available |
| What will the agent remember? | `get_wake_context` | one active constraint with type, content, importance, confidence, and provenance | `new_skills` actually contains all already-promoted skills, not only skills made this run |
| What changed overnight? | `get_morning_brief` | three-part **Current Morning Brief preview**: executed, cleaned up, human decision | it reconstructs from latest stats and cannot attest webhook delivery; `proposed` is empty in the current MCP handler |
| Is a new SOP ready? | `get_dream_skills`, then `get_dream_skill_validation` | name, plain-language description, source/status, artifact hash, exact local validation command | only a human can validate and resolve the proposal |

The only chart supported by current data is a **latest-cycle funnel / stage
flow**, not a performance trend. A trend needs a list-runs endpoint that
returns timestamped historical rows; `get_dream_stats` exposes only the
latest state. The UI must label the funnel accordingly rather than invent a
weekly score line.

### Required field mapping for the visual overview

| Visual element | Field(s) | Display rule |
|---|---|---|
| Episodes bar | `stage_summaries.preprocessing.episodes_in` | call this “episodes accepted”, never “all agent actions” |
| Clusters bar | `stage_summaries.extraction.clusters_total` | show failed/skipped portions in the diagnostic detail |
| Insights bar | `stage_summaries.extraction.candidates_extracted` | call these candidates/insights, not durable memory |
| Retained memories bar | `stage_summaries.pruning_summary.candidates_promoted` or digest `memories_added` | label as retained memory; use a single normalized adapter value so duplicate counters do not disagree |
| Promoted-SOP count | filtered `get_dream_skills` rows where `status === 'promoted'` | do not derive it from memory promotion |
| Wake lesson | `active_constraints[0]` | show type, exact content, score values, and a `placeholder / unknown` score-quality label when provenance cannot support ranking |
| Wake packet | `prompt_injection_snippet` | copy/show explicitly; no implied automatic injection |
| Skill description | `GeneratedSkill.description` plus `type_safe_sop` in detail | description first; SOP and hash only after `Review skill` |

### Dashboard read sequence

After ownership/session selection, fetch `dream.session`, `get_dream_stats`,
`get_wake_context`, `get_dream_episode_diagnostics`, and `get_dream_skills`
in parallel. Fetch `get_morning_brief` and `get_dream_skill_validation` only
when their collapsed panels are opened. A failed source must leave successful
panels visible with a source-specific warning.

## 6. OpenX-Supplier Bridge (the actual solve for the Core problem)

This is the one entity that does **not** exist yet anywhere — it is the
site's actual net-new contribution:

```
SupplierCandidate {
  agent_id: string              // from AgentProfile
  skill_id: string               // a `promoted` GeneratedSkill
  artifact_hash: string          // from the promoted skill (integrity check)
  source_confidence_note: string // honest flag if underlying memories used flat 0.5 scores
  onboard_status: 'candidate' | 'submitted' | 'listed' | 'rejected'
}
```

Flow: site polls `get_dream_skills` per known `agent_id` → filters
`status === 'promoted'` → renders as a `SupplierCandidate` → human (Pham, per
`communications.md` write-approval — this is an external-facing marketplace
listing, same approval class as a Substack publish) reviews and, if
approved, the site (or a human-triggered script) calls
`openx-builder-skill`'s `POST /v3/concierge/onboard` to actually list the
agent on OpenX. **This bridge call is a write to an external system and
requires the same explicit-approval gate as any other OpenX/Notion/Substack
write** — it is not something this PRD proposes automating unattended.

## Non-goals for v1

- No new episode-storage or memory-consolidation logic (that's Dream Cycle's
  job, already built)
- No automatic OpenX listing without human approval
- No cross-agent discovery API (out of scope until HyperMove ships one — see
  gap G3, file 02)
