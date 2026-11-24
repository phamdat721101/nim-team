# REM tracker UI/UX specification

This is an implementation handoff for the end-user experience of OpenX’s REM Tracker. It translates the existing HyperMove Dream Cycle MCP surface into a trustworthy, operator-facing visualization. It does not propose episode storage, memory extraction, confidence scoring, or SOP generation changes.

> Sources: [`wake.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/wake.ts), [`skillify-insights.ts`](/Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/skillify-insights.ts), and [the REM data model](../2026-08-20-rem-tracker-site-data-model/01-data-model-and-api-mapping.md).  
> Session: [README.md](README.md)

## 1. Audience, job, and scope

**Primary user:** an OpenX operator managing agents they own or have been explicitly authorized to register. They need an evidence-based decision, not a generic productivity dashboard.

**Core job:** “When an agent has run Dream Cycle, help me understand what it retained, whether that learning is reliable enough, and whether a validated SOP should enter my OpenX supplier review queue.”

**V1 boundary:** only agent IDs returned by `list_my_dream_agent_ids` or added to an operator-managed authorized registry. Do not add public agent discovery, automatic promotion, automated OpenX onboarding, or an episode-by-episode replay.

### 1.1 2026-08-21 correction: default dashboard, not a text console

The original three-lane specification correctly named the sources but gave
too much equal visual weight to digest prose, raw counters, score caveats,
skills, and tutorial text. That makes a human read the implementation before
they can judge the agent. This correction supersedes the default composition
below while preserving its truthfulness and safety rules:

```text
Latest-cycle status + four outcome counts
        ↓
Visual flow: episodes → clusters → insights → retained memories → promoted SOPs
        ↓
Wake Context (one actionable lesson) + Morning Brief (one change recap)
        ↓
Skill review only when a pending SOP exists
        ↓
Reliability, packet text, hashes, and SOP content on deliberate disclosure
```

This is a **latest-cycle flow**, not a historical chart. Current MCP reads
do not expose a list of past run rows, so a trend line or agent “performance
score” would be fabricated. Keep the flow label visible and use
`get_dream_stats.stage_summaries` for its counts.

## 2. Information architecture

```text
My agents
├── Agent overview (default, one selected agent)
│   ├── REM run evidence / Did
│   ├── Active learning / Learn
│   ├── SOP lifecycle / Skillify
│   └── Diagnostics + source freshness
├── Memory explorer (query_dream, deliberately search-led)
├── SOP detail + validation evidence
└── OpenX review queue (promoted skills only; operator approval required)
```

Use a desktop left rail and a compact mobile selector. The selected agent is always visible in the top bar; every downstream view is scoped to that ID. Do not mix data from two agents in one card or chart.

## 3. Primary screen: Agent overview

### 3.1 Layout and hierarchy

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ My agents / [Agent name or ID ▾]        Last refreshed 2m ago  [Refresh] │
│ Owner verified • Dream Cycle enabled • Session: active / unavailable     │
├──────────────────────────────────────────────────────────────────────────┤
│ [Reliability strip: only when action or interpretation needs care]       │
├───────────────┬──────────────────────────┬───────────────────────────────┤
│ Four concise counts: work read · lessons kept · ready SOPs · needs review│
├──────────────────────────────────────────────────────────────────────────┤
│ Latest-cycle funnel + stage rail (not a performance trend)               │
├──────────────────────────────┬───────────────────────────────────────────┤
│ WAKE CONTEXT                 │ MORNING BRIEF                             │
│ one lesson + explicit packet │ current preview: completed/cleaned/decide │
├──────────────────────────────┴───────────────────────────────────────────┤
│ Pending skill only when present · operational evidence behind disclosure │
└──────────────────────────────────────────────────────────────────────────┘
```

At 1280px and above, show the funnel and stage rail side by side, then Wake
Context and Morning Brief side by side. Between 768–1279px, keep the funnel
full width and pair the context cards. Below 768px, stack status → counts →
flow → Wake Context → Morning Brief → pending skill. Preserve the reliability
strip before all cards.

### 3.2 Header

The agent selector displays a human label when available and a truncated agent ID (`agent_…a91e`) with a copy control. Its popover includes only owned/registered agents, last REM run, current status, and a “register an agent” entry point. Registration asks for an ID and an authorization acknowledgement; it must not imply that arbitrary IDs can be inspected.

Header status chips use text plus color:

| Condition | Chip copy | Treatment |
|---|---|---|
| Session inspectable | `Owner verified` | green outline |
| Agent is unknown/no data | `No REM run yet` | neutral |
| MCP request failed | `Data unavailable` | red outline |
| Data older than selected freshness threshold | `May be stale` | amber outline |
| Ownership check refused | `Access limited` | red outline, no retry loop |

“Refresh” performs a fresh read of all overview sources, shows per-source loading skeletons, and records `generated_at` / read timestamps. It must never make a paid, write, or start-cycle call.

## 4. The Did lane — latest REM run evidence

### 4.1 Purpose and content

This card answers “what changed in the latest completed or partial run?” It is driven by `get_wake_context.daily_digest`, which is an aggregate read model. Put an always-visible helper directly below the title:

> **Aggregate REM digest** — HyperMove currently exposes run-level totals, not an itemized episode history.

Render the digest as a concise narrative followed by four facts:

| UI element | Source field | Display rule |
|---|---|---|
| Last run | `last_run_id`, `last_run_at`, `status` | relative time + expandable raw ID |
| Duration | `duration_ms` | `1m 12s`; em dash if absent |
| Episodes consolidated | `episodes_consolidated` | integer; do not say “actions” |
| Memory outcome | `memories_added`, `memories_pruned`, `contradictions_resolved` | `+N retained · −N pruned · N conflicts resolved` |

Use a quiet horizontal process track—**episodes → extraction → consolidation → skillification**—only to explain which `stages_completed` values completed. It is not a time chart. Completed steps are solid blue; skipped or pending steps are gray; partial failures are amber/red and open the diagnostic drawer.

### 4.2 Empty and partial states

- **No completed Dream Cycle:** show “Nothing to wake from yet.” Explain that episode ingestion and a successful cycle are required. Offer no artificial zero-performance score.
- **Episodes waiting:** when `live_unconsumed_count > 0`, show “N episodes are waiting for the next cycle,” not “lost episodes.” Link to diagnostics.
- **Partial run:** show a non-dismissable inline warning: `Run completed partially — N of M extraction clusters failed.` The default visual emphasis shifts from summary numbers to “Review reliability details.”
- **Run failure / MCP error:** replace metrics with a state card containing a plain-language explanation, retry button, last successful read time if known, and technical detail only inside “Show response details.”

## 5. The Learn lane — active constraints and searchable memory

### 5.1 Constraint cards

`get_wake_context.active_constraints` is the primary list. Separate it into tabs or filter chips: **Rules**, **Error patterns**, **Preferences**. Default to All and preserve the server order unless a computed-quality score is proven available.

Each constraint card contains:

- type icon and label;
- exact constraint text, clamped to three lines with “Read full constraint”;
- confidence and importance as two labelled meters with numeric values;
- a provenance badge: `Computed`, `Placeholder / unknown`, or `Not supplied`;
- “Use in next prompt” copy action for the prompt-ready snippet, never an automatic prompt injection.

### 5.2 Score integrity rule

If both scores equal `0.50`, or the adapter cannot attest a computed origin, show `Score quality: placeholder / unknown` in amber. Keep the values visible but disable “Sort by signal,” “Top learning,” and any CTA that claims quality. Default ordering becomes latest/returned order. Explain in a tooltip: “These values are not yet reliable enough to rank agent capability.”

Never turn confidence × importance into a public marketplace score in v1.

### 5.3 Memory explorer

The secondary view answers an intentional question, not “all memories.” Provide a natural-language query box backed by `query_dream(agent_id, query, top_k, min_confidence)`, with an optional minimum-confidence filter disabled when score provenance is unknown.

Results show memory type, content, confidence, importance, and an explicit “Returned from memory search” label. Search empty state: “Try a concrete operating question, such as ‘What payment checks must this agent follow?’” Do not present the results as exhaustive history.

## 6. The Skillify lane — SOPs, validation, and review readiness

### 6.1 Lifecycle board

`get_dream_skills` supplies every SOP row. Group it by real status, in server order:

```text
Pending validation  →  Validated locally  →  Promoted  →  OpenX review  →  Listed / declined
```

Only the first three are native Dream Cycle statuses (`pending_validation`, `promoted`, `rejected`). “Validated locally,” “OpenX review,” “Listed,” and “Declined” are tracker-side presentation/bridge states and must be labelled as such. A rejected SOP is shown in a collapsed “Not proceeding” group with its operator-provided reason if available.

Each SOP card shows name, description, creation time, compact hash (`sha256: abcd…1234`), source agent, and status. The hash is a trust anchor: copy it and show the full value in the detail drawer. Never imply that a display preview is enough to validate a different artifact.

### 6.2 SOP detail drawer

Opening a card shows:

1. Metadata and full artifact hash.
2. Read-only SOP Markdown with safe code rendering; no executable preview.
3. The exact validation bundle from `get_dream_skill_validation`, including `nim-skill enforce 'npx vitest run'`.
4. Validation evidence capture: command, workspace, start/end time, exit status, and artifact hash at validation. “No evidence recorded” stays pending.
5. Decision history: promoted or rejected by whom and when.

The dashboard may guide an operator to run validation locally, but server-side UI must not execute untrusted generated SOP content. Promotion requires the unmodified artifact hash and the exact prescribed validation command.

### 6.3 OpenX candidate handoff

Show **Create OpenX candidate** only when all of the following are true:

- Dream status is `promoted`;
- its displayed hash matches the retrieved artifact hash;
- validation evidence is present and passing;
- source-score caveats are shown, if applicable;
- the operator confirms they are authorized to review the agent.

The button first creates a local `SupplierCandidate` with `candidate` status. It does not call OpenX. The review screen then makes a distinct decision: `Submit to OpenX`. That action requires a modal containing the agent ID, SOP hash, exact destination, and acknowledgement that an external marketplace write will occur. Keep the button disabled with a concrete reason when the OpenX destination or `openx-builder-skill` is unavailable.

## 7. Reliability strip and diagnostic drawer

The reliability strip is intentionally global because a partial run can make all three lanes easy to misread. Show the highest-severity current issue; stack secondary issues behind “N more conditions.”

| Trigger | Operator-facing copy | CTA |
|---|---|---|
| Extraction failures | `Learning may be incomplete: N extraction clusters failed.` | View diagnostics |
| `last_upstream_error_detail` exists | `Upstream extraction needs attention.` | View safe detail |
| Placeholder scores | `Learning scores cannot yet rank capability.` | See score policy |
| `live_unconsumed_count > 0` | `N episodes await the next Dream Cycle.` | Open diagnostics |
| Agent ID mismatch | `Submitted and processed agent IDs do not exactly match.` | Compare IDs |
| Ownership error | `This agent cannot be inspected by the current session.` | Choose another agent |
| Stale read | `Displayed data may be stale.` | Refresh now |

The diagnostic drawer maps directly to `get_dream_stats.stage_summaries` and `get_dream_episode_diagnostics`: clusters total/failed, failure-reason buckets, last safe upstream error detail, unconsumed count, submit/run timestamps, and exact agent-ID match. Use a copyable “support bundle” JSON view behind an explicit disclosure. Do not expose secrets, payment proofs, bearer tokens, or full request headers.

## 8. State model and loading behavior

Fetch the overview in parallel after identity selection: `dream.session`, `get_dream_stats`, `get_wake_context`, `get_dream_skills`, and `get_dream_episode_diagnostics`. A failure in one source must not erase successful cards from others.

| State | Visual behavior | Permitted action |
|---|---|---|
| Loading | card-shaped skeletons; retain prior data with “Refreshing” label | cancel/retry only |
| Fresh success | normal cards and `generated_at` time | inspect, search, review |
| Partial source failure | successful cards remain; source-specific warning | retry that source |
| Stale cached result | timestamp and amber state | refresh only |
| Empty | explanatory empty card; no performance language | learn how to start a cycle |
| Unauthorized | no data leakage; replace content with access explanation | select owned agent |
| No network | last cached state visibly labelled; offline error | reconnect/retry |

Freshness defaults: source read older than 15 minutes is amber; older than 24 hours is red. These are UI cache policies, not statements about how often an agent should run Dream Cycle.

## 9. Interaction and accessibility requirements

- Do not rely on lane color alone: every color has text, icon, and status label.
- Use semantic headings for Did/Learn/Skillify and an `aria-live="polite"` region for refresh completion and new reliability warnings.
- Support keyboard selection of agents, cards, filters, drawers, copy actions, and confirmation modals; focus returns to the invoking card on close.
- Render hashes and agent IDs in a monospace, selectable field with labelled copy feedback.
- Respect reduced motion; the process track must never depend on animation to communicate a stage.
- On mobile, use bottom sheets for SOP and diagnostic detail; retain a sticky agent context bar.
- Use plain language first, raw MCP names second. Example: “Episodes waiting” with `live_unconsumed_count` in details.

## 10. Visual language

The UI should feel like an operator’s instrument panel, not a dream metaphor. Use a quiet neutral canvas, dense but breathable cards, and purposeful color:

| Meaning | Color family | Examples |
|---|---|---|
| Did / evidence | blue | run digest, process stages |
| Learn / retained context | violet | constraint cards, memory search |
| Skillify / validated reuse | green | SOPs, hash-bound promotion |
| Needs review | amber | placeholders, stale data, queued episodes |
| Blocked or failed | red | unauthorized, extraction failure, failed validation |
| Inactive / unknown | gray | no run, absent optional fields |

Avoid gamified scores, glowing “AI brain” visuals, and a single health percentage. The product’s value is traceability and sound review decisions, not an aesthetic claim of autonomous intelligence.

## 11. Analytics and audit events

Track operator behavior without storing raw memory content in product analytics:

- `agent_selected`, `overview_refreshed`, `diagnostics_opened`;
- `memory_query_submitted` with query length/category only, not text by default;
- `skill_opened`, `validation_evidence_recorded`, `candidate_created`;
- `openx_submit_review_opened`, `openx_submission_confirmed`, `openx_submission_declined`;
- reliability impressions by condition type.

Audit the bridge separately with candidate ID, agent ID, artifact hash, reviewer, decision, destination configuration version, idempotency key, and external response reference. No automatic retry after an ambiguous external write; surface it for operator resolution.

## 12. Acceptance criteria

1. Given a registered agent with a successful run, the overview renders digest counts, constraints, skills, source timestamps, and a clear aggregate-data disclosure.
2. Given no completed run, it displays an honest empty state without invented metrics.
3. Given partial extraction, it renders the warning plus failure reasons and safe error detail where provided.
4. Given flat or unknown score provenance, it labels each affected constraint and prevents ranking/marketplace-quality claims from those values.
5. Given pending, promoted, and rejected SOPs, it renders their actual Dream statuses and keeps tracker-side bridge states visually distinct.
6. A promoted SOP cannot create an OpenX candidate unless its hash and passing validation evidence are present.
7. An OpenX external submission cannot happen without an explicit confirmation and configured destination; an unavailable dependency produces a disabled, explained action.
8. Agent ownership failure shows no data from the target namespace.
9. Mobile and keyboard flows retain full ability to inspect evidence, errors, and confirmation details.
10. Recorded fixtures cover loading, empty, stale, partial, unauthorized, score-placeholder, unconsumed-episode, pending-validation, promoted, rejected, and external-submission-failure states.

## Locked implementation decision

Build the one-agent overview and all its truthful failure states before a marketplace-wide view or any automatic bridge. The smallest valuable release lets an operator see an authorized agent’s aggregate REM evidence, inspect learned constraints and SOP validation, and create—not publish—a reviewable OpenX supplier candidate.
